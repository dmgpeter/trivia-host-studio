// Audio Utility for Gemini TTS (24kHz PCM) and Live API (16kHz in / 24kHz out)

let sharedAudioCtx: AudioContext | null = null;

export function getAudioContext(sampleRate = 24000): AudioContext {
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    sharedAudioCtx = new AudioCtx({ sampleRate });
  } else if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

/**
 * Play raw PCM base64 audio returned by Gemini TTS (24kHz 16-bit mono PCM or standard WAV)
 */
export async function playPcmAudio(base64Audio: string, sampleRate = 24000): Promise<AudioBufferSourceNode | null> {
  try {
    const ctx = getAudioContext(sampleRate);
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    // Convert base64 to ArrayBuffer
    const binaryStr = atob(base64Audio);
    const len = binaryStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }

    // Check if it has a RIFF WAV header (starts with 'RIFF')
    if (binaryStr.startsWith('RIFF')) {
      const audioBuffer = await ctx.decodeAudioData(bytes.buffer.slice(0));
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      source.start(0);
      return source;
    }

    // Otherwise treat as 16-bit PCM Signed Int Little Endian
    const pcm16 = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / Int16Array.BYTES_PER_ELEMENT);
    const float32 = new Float32Array(pcm16.length);
    for (let i = 0; i < pcm16.length; i++) {
      float32[i] = pcm16[i] / 32768.0;
    }

    const audioBuffer = ctx.createBuffer(1, float32.length, sampleRate);
    audioBuffer.getChannelData(0).set(float32);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);
    source.start(0);
    return source;
  } catch (e) {
    console.error('Error playing PCM audio:', e);
    return null;
  }
}

/**
 * Convert Float32 mic channel data to Int16 Base64 PCM for Gemini Live API (16kHz)
 */
export function convertFloat32ToInt16Base64(float32Array: Float32Array): string {
  const int16Array = new Int16Array(float32Array.length);
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  
  let binary = '';
  const bytes = new Uint8Array(int16Array.buffer);
  const chunk = 0x8000; // process in 32k chunks to avoid stack overflow
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunk)));
  }
  return btoa(binary);
}
