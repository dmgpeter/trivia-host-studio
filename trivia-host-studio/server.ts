import express from 'express';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import fs from 'fs';
import AdmZip from 'adm-zip';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Modality, Type, LiveServerMessage } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const server = createServer(app);
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// -------------------------------------------------------------
// Endpoint: Download Project ZIP (Native AdmZip for macOS/Windows)
// -------------------------------------------------------------
app.get('/api/download-zip', (req, res) => {
  try {
    const zip = new AdmZip();
    const rootDir = process.cwd();
    const exclude = ['node_modules', 'dist', '.git', '.cache', '.npm', '.aistudio', '.env'];

    const addFolderToZip = (dirPath: string, zipFolder: string) => {
      const items = fs.readdirSync(dirPath);
      for (const item of items) {
        if (exclude.includes(item) || item.endsWith('.zip')) continue;
        const fullPath = path.join(dirPath, item);
        const relativeZipPath = zipFolder ? `${zipFolder}/${item}` : item;
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
          addFolderToZip(fullPath, relativeZipPath);
        } else if (stat.isFile()) {
          const fileData = fs.readFileSync(fullPath);
          zip.addFile(relativeZipPath, fileData);
        }
      }
    };

    addFolderToZip(rootDir, '');

    const zipBuffer = zip.toBuffer();
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="ai-trivia-host-studio.zip"');
    res.setHeader('Content-Length', zipBuffer.length.toString());
    res.send(zipBuffer);
  } catch (err: any) {
    console.error('ZIP generation error:', err);
    res.status(500).json({ error: 'Failed to create project ZIP.' });
  }
});

// Lazy initializer for Gemini Client
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment variables.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// -------------------------------------------------------------
// API 1: Generate Trivia Questions (with Google Search Grounding option)
// -------------------------------------------------------------
app.post('/api/trivia/generate', async (req, res) => {
  try {
    const { topic, difficulty = 'medium', count = 5, useGrounding = false, personality = 'Professor Reginald Quantum' } = req.body;
    const ai = getGeminiClient();

    const prompt = `Generate ${count} engaging, highly accurate trivia questions about the topic: "${topic}".
Difficulty level: ${difficulty}.
The trivia host personality setting the mood is: ${personality}.

Requirements:
1. Ensure each question has 4 distinct options.
2. Clearly mark the 0-indexed correct answer (0, 1, 2, or 3).
3. Provide a brief 1-2 sentence explanation.
4. Include an intriguing 'funFact' relevant to the question.
${useGrounding ? '5. Use recent, up-to-date real world facts from search where applicable.' : ''}`;

    // Select model according to skill specifications
    // Model for Search Grounding: gemini-3.5-flash
    const modelName = 'gemini-3.5-flash';

    const config: any = {
      systemInstruction: 'You are an expert trivia game question generator. You must return clean JSON matching the specified schema.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING },
                funFact: { type: Type.STRING },
              },
              required: ['question', 'options', 'correctIndex', 'explanation'],
            },
          },
        },
        required: ['questions'],
      },
    };

    if (useGrounding) {
      config.tools = [{ googleSearch: {} }];
    }

    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config,
    });

    const text = response.text || '';
    let parsedData: any = {};
    try {
      parsedData = JSON.parse(text);
    } catch (e) {
      console.error('Failed to parse Gemini JSON output:', text);
      return res.status(500).json({ error: 'Failed to parse trivia response structure.' });
    }

    // Extract grounding sources if search was enabled
    const groundingSources: Array<{ title: string; uri: string }> = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks && Array.isArray(chunks)) {
      chunks.forEach((chunk: any) => {
        if (chunk.web?.uri && chunk.web?.title) {
          groundingSources.push({
            title: chunk.web.title,
            uri: chunk.web.uri,
          });
        }
      });
    }

    const questions = (parsedData.questions || []).map((q: any, idx: number) => ({
      id: `q-${Date.now()}-${idx}`,
      question: q.question,
      options: q.options,
      correctIndex: typeof q.correctIndex === 'number' ? q.correctIndex : 0,
      explanation: q.explanation || '',
      funFact: q.funFact || '',
      topic: topic,
      groundingSources: groundingSources.length > 0 ? groundingSources : undefined,
    }));

    return res.json({ questions, groundingSources });
  } catch (err: any) {
    console.error('Error generating trivia:', err);
    return res.status(500).json({ error: err.message || 'Failed to generate trivia questions.' });
  }
});

// -------------------------------------------------------------
// API 2: Generate AI Host Commentary & Reaction
// -------------------------------------------------------------
app.post('/api/host/commentary', async (req, res) => {
  try {
    const {
      personalityInstruction,
      hostName,
      question,
      userAnswer,
      correctAnswer,
      isCorrect,
      currentScore,
      streak,
      totalQuestions,
    } = req.body;

    const ai = getGeminiClient();

    const prompt = `Question asked: "${question}"
Player answered: "${userAnswer}"
Correct answer: "${correctAnswer}"
Player was: ${isCorrect ? 'CORRECT' : 'INCORRECT'}
Current score: ${currentScore}/${totalQuestions}
Current streak: ${streak}

Give a 1 to 2 sentence live reaction as host ${hostName}.
Also assign an emotion tag that best fits your facial reaction from: 'happy', 'shocked', 'thinking', 'smug', 'cheering', 'disappointed', 'neutral'.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        systemInstruction: personalityInstruction || `You are ${hostName}, a charismatic trivia host.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            commentary: { type: Type.STRING },
            emotion: { type: Type.STRING },
          },
          required: ['commentary', 'emotion'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({
      commentary: parsed.commentary || (isCorrect ? 'Brilliant answer!' : 'Not quite right!'),
      emotion: parsed.emotion || (isCorrect ? 'cheering' : 'disappointed'),
    });
  } catch (err: any) {
    console.error('Error generating commentary:', err);
    return res.status(500).json({ error: err.message || 'Failed to generate commentary.' });
  }
});

// -------------------------------------------------------------
// API 3: Text-To-Speech (gemini-3.1-flash-tts-preview)
// -------------------------------------------------------------
app.post('/api/host/tts', async (req, res) => {
  try {
    const { text, voiceName = 'Charon' } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Text parameter is required.' });
    }

    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-tts-preview',
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return res.status(500).json({ error: 'No audio returned from Gemini TTS.' });
    }

    return res.json({ audioBase64: base64Audio, sampleRate: 24000 });
  } catch (err: any) {
    console.error('Error rendering TTS:', err);
    return res.status(500).json({ error: err.message || 'Failed to convert text to speech.' });
  }
});

// -------------------------------------------------------------
// WebSocket 4: Real-time Live Voice Session (gemini-3.1-flash-live-preview)
// -------------------------------------------------------------
const wss = new WebSocketServer({ noServer: true });

server.on('upgrade', (request, socket, head) => {
  const { pathname } = new URL(request.url || '', `http://${request.headers.host}`);
  if (pathname === '/api/live-ws') {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request);
    });
  } else {
    socket.destroy();
  }
});

wss.on('connection', async (clientWs: WebSocket, request) => {
  let liveSession: any = null;

  try {
    const ai = getGeminiClient();
    const urlParams = new URLSearchParams(request.url?.split('?')[1] || '');
    const voiceName = urlParams.get('voice') || 'Charon';
    const hostName = urlParams.get('host') || 'Prof. Reginald Quantum';
    const systemPrompt = urlParams.get('instruction') || `You are ${hostName}, a lively trivia host having a direct real-time voice discussion with the player. Ask them trivia questions, react to their answers, and banter playfully. Keep responses snappy.`;

    liveSession = await ai.live.connect({
      model: 'gemini-3.1-flash-live-preview',
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName } },
        },
        systemInstruction: systemPrompt,
      },
      callbacks: {
        onmessage: (message: LiveServerMessage) => {
          const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
          if (audioData && clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ type: 'audio', data: audioData }));
          }

          if (message.serverContent?.interrupted && clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ type: 'interrupted' }));
          }
        },
        onerror: (err) => {
          console.error('Live API Session Error:', err);
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ type: 'error', message: 'Voice connection error' }));
          }
        },
        onclose: () => {
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ type: 'closed' }));
          }
        },
      },
    });

    clientWs.send(JSON.stringify({ type: 'connected' }));

    clientWs.on('message', (data: Buffer) => {
      try {
        const payload = JSON.parse(data.toString());
        if (payload.type === 'audio' && payload.data && liveSession) {
          liveSession.sendRealtimeInput({
            audio: {
              data: payload.data,
              mimeType: 'audio/pcm;rate=16000',
            },
          });
        } else if (payload.type === 'text' && payload.text && liveSession) {
          liveSession.sendRealtimeInput({
            text: payload.text,
          });
        }
      } catch (e) {
        console.error('Error handling WebSocket message from client:', e);
      }
    });

    clientWs.on('close', () => {
      if (liveSession) {
        try {
          liveSession.close();
        } catch (e) {
          // ignore cleanup
        }
      }
    });
  } catch (err: any) {
    console.error('Failed to initiate Gemini Live Session:', err);
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ type: 'error', message: err.message || 'Could not connect to Gemini Live.' }));
      clientWs.close();
    }
  }
});

// -------------------------------------------------------------
// Vite Middleware / Static Serving
// -------------------------------------------------------------
async function initServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Trivia Host Studio running on http://localhost:${PORT}`);
  });
}

initServer();
