import React from 'react';
import { HelpCircle, Sparkles, Mic, Globe, Volume2, X } from 'lucide-react';
import { motion } from 'motion/react';

interface HowToPlayModalProps {
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 relative max-h-[85vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-white text-base">How To Play</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs text-slate-300">
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <h4 className="font-bold text-indigo-300 flex items-center gap-1.5 text-sm">
              <Sparkles className="w-4 h-4" /> 1. Dynamic AI Hosts
            </h4>
            <p className="leading-relaxed">
              Choose from Professor Quantum, Sassy Nova, Captain Max Hype, or Zen Master Bodhi — or build your own custom personality! Each host has unique commentary, facial emotion reactions, and prebuilt TTS accents.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <h4 className="font-bold text-emerald-300 flex items-center gap-1.5 text-sm">
              <Globe className="w-4 h-4" /> 2. Real-Time Google Search Grounding
            </h4>
            <p className="leading-relaxed">
              When search grounding is active, Gemini fetches real-time web facts for up-to-date topics (2025/2026 AI news, movies, sports, tech releases). You can inspect citations by clicking "Grounded Search Sources".
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <h4 className="font-bold text-pink-300 flex items-center gap-1.5 text-sm">
              <Mic className="w-4 h-4" /> 3. Live Voice Host Conversation
            </h4>
            <p className="leading-relaxed">
              Click the "Live Voice Host" button in the top bar to start a real-time voice chat with your AI Host powered by Gemini Live API (`gemini-3.1-flash-live-preview`). Speak into your mic and get instant audio responses!
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <h4 className="font-bold text-amber-300 flex items-center gap-1.5 text-sm">
              <Volume2 className="w-4 h-4" /> 4. Text-To-Speech Commentary
            </h4>
            <p className="leading-relaxed">
              Enable the "Voice On" toggle to hear your host speak reactions aloud using `gemini-3.1-flash-tts-preview` after every trivia question.
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow transition-colors"
        >
          Got It, Let's Play!
        </button>
      </motion.div>
    </div>
  );
};
