import React, { useEffect, useState } from 'react';
import { AIHost, HostEmotion } from '../types';
import { Volume2, Sparkles, MessageSquare, Flame, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HostAvatarProps {
  host: AIHost;
  commentary?: string;
  emotion?: HostEmotion;
  isSpeaking?: boolean;
  onReplayAudio?: () => void;
  audioLoading?: boolean;
}

const EMOTION_BADGES: Record<HostEmotion, { label: string; bg: string; icon: string }> = {
  happy: { label: 'Delighted', bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40', icon: '😄' },
  cheering: { label: 'Cheering!', bg: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40', icon: '🎉' },
  shocked: { label: 'Astounded!', bg: 'bg-amber-500/20 text-amber-300 border-amber-500/40', icon: '😲' },
  smug: { label: 'Smug', bg: 'bg-purple-500/20 text-purple-300 border-purple-500/40', icon: '😏' },
  thinking: { label: 'Analyzing...', bg: 'bg-blue-500/20 text-blue-300 border-blue-500/40', icon: '🤔' },
  disappointed: { label: 'Roasting', bg: 'bg-rose-500/20 text-rose-300 border-rose-500/40', icon: '🤦' },
  neutral: { label: 'Ready', bg: 'bg-slate-700/50 text-slate-300 border-slate-600', icon: '✨' },
};

export const HostAvatar: React.FC<HostAvatarProps> = ({
  host,
  commentary,
  emotion = 'neutral',
  isSpeaking = false,
  onReplayAudio,
  audioLoading = false,
}) => {
  const badge = EMOTION_BADGES[emotion] || EMOTION_BADGES.neutral;
  const activeCommentary = commentary || host.catchphrase;

  return (
    <div className="relative flex flex-col md:flex-row items-center gap-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-4 md:p-5 shadow-xl overflow-hidden backdrop-blur-md">
      {/* Background Accent Aura */}
      <div
        className="absolute -top-12 -left-12 w-48 h-48 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ backgroundColor: host.accentColor }}
      />

      {/* Host Avatar Frame */}
      <div className="relative shrink-0 group">
        <div className={`relative w-24 h-24 md:w-28 md:h-28 rounded-2xl p-1 bg-gradient-to-tr ${host.bgGradient} border-2 shadow-lg transition-transform duration-300 group-hover:scale-105`}
             style={{ borderColor: host.accentColor }}>
          <img
            src={host.avatarUrl}
            alt={host.name}
            className="w-full h-full rounded-xl object-cover"
            referrerPolicy="no-referrer"
          />

          {/* Speaking Wave Overlay */}
          {isSpeaking && (
            <div className="absolute inset-0 rounded-xl bg-black/40 backdrop-blur-[1px] flex items-center justify-center">
              <div className="flex items-end gap-1 h-6">
                <motion.span animate={{ height: ['20%', '100%', '30%'] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-1.5 bg-indigo-400 rounded-full" />
                <motion.span animate={{ height: ['60%', '20%', '90%'] }} transition={{ repeat: Infinity, duration: 0.5, delay: 0.1 }} className="w-1.5 bg-pink-400 rounded-full" />
                <motion.span animate={{ height: ['30%', '90%', '40%'] }} transition={{ repeat: Infinity, duration: 0.7, delay: 0.2 }} className="w-1.5 bg-indigo-300 rounded-full" />
              </div>
            </div>
          )}
        </div>

        {/* Emotion Badge Floating Tag */}
        <div className={`absolute -bottom-2 -right-2 px-2 py-0.5 rounded-full border text-[11px] font-semibold shadow-md flex items-center gap-1 ${badge.bg}`}>
          <span>{badge.icon}</span>
          <span className="hidden sm:inline">{badge.label}</span>
        </div>
      </div>

      {/* Host Speech Bubble & Commentary */}
      <div className="flex-1 w-full text-center md:text-left space-y-2">
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
          <h3 className="font-bold text-white text-base md:text-lg tracking-tight flex items-center gap-1.5">
            {host.name}
          </h3>
          <span className="text-xs text-slate-400 font-medium px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
            {host.title}
          </span>
          <span className="text-xs text-indigo-400 font-medium bg-indigo-950/80 px-2 py-0.5 rounded border border-indigo-800/50">
            Voice: {host.voiceName}
          </span>
        </div>

        {/* Speech Bubble Card */}
        <div className="relative bg-slate-800/90 border border-slate-700/80 rounded-xl p-3 text-slate-200 text-sm shadow-inner min-h-[60px] flex items-center justify-between gap-3">
          <div className="flex items-start gap-2 text-left w-full">
            <MessageSquare className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <AnimatePresence mode="wait">
              <motion.p
                key={activeCommentary}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="text-slate-100 font-medium text-xs sm:text-sm leading-relaxed"
              >
                "{activeCommentary}"
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Replay TTS Audio Button */}
          {onReplayAudio && (
            <button
              onClick={onReplayAudio}
              disabled={audioLoading}
              className="p-2 rounded-lg bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 hover:bg-indigo-600 hover:text-white transition-all shrink-0 focus:ring-2 focus:ring-indigo-400"
              title="Speak commentary again with TTS"
            >
              {audioLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin text-indigo-300" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
