import React, { useEffect, useRef, useState } from 'react';
import { AIHost } from '../types';
import { convertFloat32ToInt16Base64, getAudioContext } from '../utils/audio';
import { Mic, MicOff, PhoneOff, Volume2, Sparkles, X, Activity } from 'lucide-react';
import { motion } from 'motion/react';

interface LiveVoiceModalProps {
  host: AIHost;
  onClose: () => void;
}

export const LiveVoiceModal: React.FC<LiveVoiceModalProps> = ({ host, onClose }) => {
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hostSpeaking, setHostSpeaking] = useState(false);
  const [userSpeaking, setUserSpeaking] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const micAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);

  useEffect(() => {
    startVoiceSession();

    return () => {
      cleanupVoiceSession();
    };
  }, [host]);

  const startVoiceSession = async () => {
    try {
      setConnecting(true);
      setErrorMsg(null);

      // Create WebSocket URL
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/api/live-ws?voice=${encodeURIComponent(
        host.voiceName
      )}&host=${encodeURIComponent(host.name)}&instruction=${encodeURIComponent(host.systemInstruction)}`;

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      // Audio contexts
      outputAudioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 24000,
      });

      ws.onopen = async () => {
        setConnected(true);
        setConnecting(false);
        await initMicrophone(ws);
      };

      ws.onmessage = async (event) => {
        try {
          const message = JSON.parse(event.data);

          if (message.type === 'connected') {
            setConnected(true);
            setConnecting(false);
          } else if (message.type === 'audio' && message.data) {
            setHostSpeaking(true);
            await playIncomingAudioChunk(message.data);
          } else if (message.type === 'interrupted') {
            setHostSpeaking(false);
          } else if (message.type === 'error') {
            setErrorMsg(message.message || 'Live Voice error occurred.');
            setConnecting(false);
          }
        } catch (e) {
          console.error('Error handling WebSocket frame:', e);
        }
      };

      ws.onerror = (e) => {
        console.error('WebSocket connection error:', e);
        setErrorMsg('Could not establish WebSocket connection to Gemini Live.');
        setConnecting(false);
      };

      ws.onclose = () => {
        setConnected(false);
        setConnecting(false);
      };
    } catch (err: any) {
      console.error('Failed to init Live Voice:', err);
      setErrorMsg(err.message || 'Microphone or Voice permission denied.');
      setConnecting(false);
    }
  };

  const initMicrophone = async (ws: WebSocket) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      const micCtx = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 16000,
      });
      micAudioCtxRef.current = micCtx;

      const source = micCtx.createMediaStreamSource(stream);
      const processor = micCtx.createScriptProcessor(2048, 1, 1);
      processorRef.current = processor;

      source.connect(processor);
      processor.connect(micCtx.destination);

      processor.onaudioprocess = (e) => {
        if (isMuted) return;

        const inputBuffer = e.inputBuffer.getChannelData(0);
        let sum = 0;
        for (let i = 0; i < inputBuffer.length; i++) {
          sum += Math.abs(inputBuffer[i]);
        }
        const rms = Math.sqrt(sum / inputBuffer.length);
        setUserSpeaking(rms > 0.05);

        const base64Audio = convertFloat32ToInt16Base64(inputBuffer);
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'audio', data: base64Audio }));
        }
      };
    } catch (err: any) {
      console.error('Microphone access failed:', err);
      setErrorMsg('Microphone access required for Live Voice conversation.');
    }
  };

  const playIncomingAudioChunk = async (base64Data: string) => {
    try {
      const ctx = outputAudioCtxRef.current;
      if (!ctx) return;

      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const binaryStr = atob(base64Data);
      const bytes = new Uint8Array(binaryStr.length);
      for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }

      const pcm16 = new Int16Array(bytes.buffer);
      const float32 = new Float32Array(pcm16.length);
      for (let i = 0; i < pcm16.length; i++) {
        float32[i] = pcm16[i] / 32768.0;
      }

      const audioBuffer = ctx.createBuffer(1, float32.length, 24000);
      audioBuffer.getChannelData(0).set(float32);

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      source.onended = () => {
        setHostSpeaking(false);
      };
      source.start(0);
    } catch (e) {
      console.error('Error playing live audio chunk:', e);
      setHostSpeaking(false);
    }
  };

  const cleanupVoiceSession = () => {
    if (processorRef.current) {
      processorRef.current.disconnect();
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
    }
    if (micAudioCtxRef.current) {
      micAudioCtxRef.current.close();
    }
    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close();
    }
    if (wsRef.current) {
      wsRef.current.close();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-6 text-center relative overflow-hidden"
      >
        {/* Host Aura Background */}
        <div
          className="absolute -top-20 -left-20 w-60 h-60 rounded-full blur-3xl opacity-30 pointer-events-none"
          style={{ backgroundColor: host.accentColor }}
        />

        {/* Modal Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800/80 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-950/80 border border-pink-800/60 text-pink-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Gemini Live API (3.1 Flash)
          </span>
          <h2 className="text-xl font-bold text-white">Live Voice Conversation</h2>
          <p className="text-xs text-slate-400">Speak directly to {host.name} in real-time</p>
        </div>

        {/* Avatar Visualizer */}
        <div className="relative py-4 flex flex-col items-center justify-center">
          <div className="relative">
            {/* Animated Audio Equalizer Rings */}
            {hostSpeaking && (
              <div className="absolute -inset-4 rounded-full border-2 border-pink-500/50 animate-ping opacity-75" />
            )}
            {userSpeaking && (
              <div className="absolute -inset-4 rounded-full border-2 border-emerald-500/50 animate-pulse opacity-75" />
            )}

            <div
              className="w-32 h-32 rounded-full p-1 border-4 shadow-2xl overflow-hidden relative"
              style={{ borderColor: host.accentColor }}
            >
              <img
                src={host.avatarUrl}
                alt={host.name}
                className="w-full h-full object-cover rounded-full"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          {/* Status Label */}
          <div className="mt-4 flex items-center justify-center gap-2">
            {connecting ? (
              <span className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                <Activity className="w-4 h-4 animate-spin" /> Connecting to Gemini Live...
              </span>
            ) : connected ? (
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                {hostSpeaking ? `${host.name} is speaking...` : userSpeaking ? 'Listening to you...' : 'Live Connected'}
              </span>
            ) : (
              <span className="text-xs font-semibold text-rose-400">Disconnected</span>
            )}
          </div>
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-300 text-xs font-medium">
            ⚠️ {errorMsg}
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 pt-2">
          {/* Mute Mic Button */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`p-4 rounded-full border transition-all ${
              isMuted
                ? 'bg-rose-900/60 border-rose-600 text-rose-300'
                : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
            }`}
            title={isMuted ? 'Unmute Mic' : 'Mute Mic'}
          >
            {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </button>

          {/* End Call Button */}
          <button
            onClick={onClose}
            className="p-4 rounded-full bg-rose-600 text-white hover:bg-rose-500 shadow-lg shadow-rose-600/30 transition-all hover:scale-105"
            title="End Live Voice Session"
          >
            <PhoneOff className="w-6 h-6" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
