import React from 'react';
import { Volume2, VolumeX, Mic, History, Sparkles, UserCheck, HelpCircle, Download } from 'lucide-react';
import { AIHost } from '../types';

interface NavbarProps {
  currentHost: AIHost;
  ttsEnabled: boolean;
  onToggleTts: () => void;
  onOpenPersonalitySelector: () => void;
  onOpenLiveVoice: () => void;
  onOpenHistory: () => void;
  onOpenHowToPlay: () => void;
  activeTab: 'setup' | 'game' | 'results';
  onGoHome: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentHost,
  ttsEnabled,
  onToggleTts,
  onOpenPersonalitySelector,
  onOpenLiveVoice,
  onOpenHistory,
  onOpenHowToPlay,
  activeTab,
  onGoHome,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 lg:px-8 py-3 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo & Name */}
        <button
          onClick={onGoHome}
          className="flex items-center gap-3 group text-left focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-lg p-1"
        >
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-indigo-400 group-hover:rotate-12 transition-transform" />
            </div>
          </div>
          <div>
            <h1 className="font-bold text-lg text-white tracking-tight flex items-center gap-2">
              Mind Clash <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-medium">AI Studio</span>
            </h1>
            <p className="text-xs text-slate-400 font-medium hidden sm:block">AI Trivia Host with Dynamic Personalities</p>
          </div>
        </button>

        {/* Current Host Badge */}
        <div className="hidden md:flex items-center gap-2 bg-slate-800/80 border border-slate-700/60 rounded-full px-3 py-1.5 text-xs text-slate-200">
          <img
            src={currentHost.avatarUrl}
            alt={currentHost.name}
            className="w-6 h-6 rounded-full object-cover border border-indigo-400"
            referrerPolicy="no-referrer"
          />
          <span className="font-medium text-slate-300">Host:</span>
          <span className="font-semibold text-indigo-300">{currentHost.name}</span>
          <button
            onClick={onOpenPersonalitySelector}
            className="ml-1 text-slate-400 hover:text-white underline underline-offset-2 transition-colors"
          >
            Change
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Change Personality (Mobile) */}
          <button
            onClick={onOpenPersonalitySelector}
            className="md:hidden flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-indigo-300 hover:bg-slate-700 transition-colors"
            title="Change Host Personality"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span className="font-medium truncate max-w-[80px]">{currentHost.name.split(' ')[0]}</span>
          </button>

          {/* Live Voice Chat Button */}
          <button
            onClick={onOpenLiveVoice}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-medium text-xs shadow-md shadow-pink-600/20 hover:scale-105 transition-all"
            title="Start Live Voice Conversation with AI Host"
          >
            <Mic className="w-3.5 h-3.5 animate-pulse" />
            <span className="hidden sm:inline">Live Voice Host</span>
            <span className="sm:hidden">Voice</span>
          </button>

          {/* TTS Audio Mute Toggle */}
          <button
            onClick={onToggleTts}
            className={`p-2 rounded-lg border text-xs transition-colors flex items-center gap-1.5 ${
              ttsEnabled
                ? 'bg-indigo-950/60 border-indigo-500/50 text-indigo-300 hover:bg-indigo-900/60'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
            }`}
            title={ttsEnabled ? 'Host Voice (TTS) Enabled' : 'Host Voice Muted'}
          >
            {ttsEnabled ? <Volume2 className="w-4 h-4 text-indigo-400" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden lg:inline text-xs font-medium">{ttsEnabled ? 'Voice On' : 'Muted'}</span>
          </button>

          {/* Game History */}
          <button
            onClick={onOpenHistory}
            className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
            title="Past Game Records & High Scores"
          >
            <History className="w-4 h-4" />
          </button>

          {/* How to play */}
          <button
            onClick={onOpenHowToPlay}
            className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
            title="How to Play"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* Download Project ZIP */}
          <button
            onClick={async () => {
              try {
                const res = await fetch('/api/download-zip');
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.style.display = 'none';
                a.href = url;
                a.download = 'ai-trivia-host-studio.zip';
                document.body.appendChild(a);
                a.click();
                setTimeout(() => {
                  document.body.removeChild(a);
                  window.URL.revokeObjectURL(url);
                }, 1000);
              } catch (e) {
                console.error('Download failed:', e);
                window.open('/api/download-zip', '_blank');
              }
            }}
            className="p-2 rounded-lg bg-indigo-600/80 hover:bg-indigo-500 border border-indigo-500 text-white transition-all flex items-center gap-1 text-xs font-semibold"
            title="Download Full Project Source Code (.zip)"
          >
            <Download className="w-4 h-4" />
            <span className="hidden xl:inline">Export ZIP</span>
          </button>
        </div>
      </div>
    </header>
  );
};
