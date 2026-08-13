import React, { useState } from 'react';
import { GameSettings, AIHost } from '../types';
import { TRIVIA_CATEGORIES, TriviaCategory } from '../data/categories';
import { Search, Globe, Cpu, Sparkles, Landmark, Gamepad2, Play, Sliders, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

interface GameSetupProps {
  currentHost: AIHost;
  onStartGame: (settings: GameSettings) => void;
  isLoading: boolean;
  error?: string | null;
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Cpu: <Cpu className="w-5 h-5 text-cyan-400" />,
  Sparkles: <Sparkles className="w-5 h-5 text-pink-400" />,
  Globe: <Globe className="w-5 h-5 text-emerald-400" />,
  Landmark: <Landmark className="w-5 h-5 text-amber-400" />,
  Gamepad2: <Gamepad2 className="w-5 h-5 text-purple-400" />,
  Search: <Search className="w-5 h-5 text-indigo-400" />,
};

export const GameSetup: React.FC<GameSetupProps> = ({
  currentHost,
  onStartGame,
  isLoading,
  error,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<TriviaCategory>(TRIVIA_CATEGORIES[0]);
  const [customTopicInput, setCustomTopicInput] = useState('');
  const [useGrounding, setUseGrounding] = useState<boolean>(true);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [questionCount, setQuestionCount] = useState<number>(5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const topic = selectedCategory.id === 'custom'
      ? customTopicInput.trim() || '2025-2026 World Breakthroughs'
      : selectedCategory.name;

    onStartGame({
      category: selectedCategory.name,
      customTopic: topic,
      difficulty,
      questionCount,
      useGrounding: selectedCategory.requiresGrounding || useGrounding,
      timePerQuestion: 20,
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Hero Welcome Banner */}
      <div className="relative rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 overflow-hidden shadow-2xl backdrop-blur-md">
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ backgroundColor: currentHost.accentColor }}
        />

        <div className="relative flex flex-col md:flex-row items-center gap-6">
          {/* Host Preview */}
          <div className="shrink-0 text-center">
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl p-1 bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 shadow-xl">
              <img
                src={currentHost.avatarUrl}
                alt={currentHost.name}
                className="w-full h-full rounded-xl object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <p className="mt-2 text-xs font-bold text-indigo-300">{currentHost.name}</p>
          </div>

          <div className="space-y-2 text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-950/80 border border-indigo-800/60 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> AI Trivia Host Studio
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Ready for the Ultimate Trivia Challenge?
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              "{currentHost.catchphrase}" Choose a topic below or enter a custom search topic. Our AI Host will generate real-time questions, speak live commentary, and verify facts!
            </p>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-200 text-sm font-medium flex items-center justify-between">
          <span>⚠️ {error}</span>
        </div>
      )}

      {/* Setup Form */}
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Category Grid */}
        <div className="space-y-3">
          <label className="block text-sm font-bold text-slate-200 uppercase tracking-wider">
            1. Select Trivia Topic & Mode
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {TRIVIA_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory.id === cat.id;
              return (
                <div
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 relative ${
                    isSelected
                      ? 'bg-slate-800/90 border-indigo-500 ring-2 ring-indigo-500/30 shadow-lg'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                      {CATEGORY_ICONS[cat.icon] || <Sparkles className="w-5 h-5 text-indigo-400" />}
                    </div>
                    {cat.requiresGrounding && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800/60 flex items-center gap-1">
                        <Globe className="w-3 h-3" /> Search Grounded
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-white text-sm">{cat.name}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{cat.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Custom Grounded Topic Input */}
        {selectedCategory.id === 'custom' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="p-5 rounded-2xl bg-slate-900 border border-indigo-500/50 space-y-3 shadow-inner"
          >
            <label className="block text-xs font-bold text-indigo-300 uppercase tracking-wider">
              Enter Custom Topic for Google Search Grounding
            </label>
            <div className="relative">
              <input
                type="text"
                value={customTopicInput}
                onChange={(e) => setCustomTopicInput(e.target.value)}
                placeholder="e.g. Formula 1 2025 Season, James Webb Space Telescope, 90s Anime, Cyberpunk Lore..."
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              <Search className="absolute right-3.5 top-3.5 w-4 h-4 text-slate-500" />
            </div>

            {/* Popular Pill Shortcuts */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-xs text-slate-400 font-medium mr-1">Try:</span>
              {selectedCategory.popularTopics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setCustomTopicInput(topic)}
                  className="px-2.5 py-1 rounded-full bg-slate-800 text-xs text-indigo-300 hover:bg-indigo-900/50 transition-colors border border-slate-700"
                >
                  {topic}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Game Parameters */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-6">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-200 uppercase tracking-wider">
            <Sliders className="w-4 h-4 text-indigo-400" />
            2. Match Settings
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {/* Question Count */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Number of Questions
              </label>
              <div className="flex rounded-xl bg-slate-950 p-1 border border-slate-800">
                {[5, 10, 15].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setQuestionCount(num)}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${
                      questionCount === num
                        ? 'bg-indigo-600 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {num} Qs
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Difficulty Level
              </label>
              <div className="flex rounded-xl bg-slate-950 p-1 border border-slate-800">
                {(['easy', 'medium', 'hard'] as const).map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficulty(diff)}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold capitalize transition-colors ${
                      difficulty === diff
                        ? 'bg-indigo-600 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Grounding Toggle */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Google Search Grounding
              </label>
              <button
                type="button"
                onClick={() => setUseGrounding(!useGrounding)}
                className={`w-full py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-between transition-colors ${
                  useGrounding
                    ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  {useGrounding ? 'Search Active' : 'Off'}
                </span>
                <span className="text-[10px] font-normal text-slate-400">
                  {useGrounding ? 'Verified Facts' : 'Standard AI'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Start Game CTA Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-extrabold text-lg shadow-xl shadow-indigo-600/25 flex items-center justify-center gap-3 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Generating Questions with Gemini & Search...</span>
            </>
          ) : (
            <>
              <Play className="w-6 h-6 fill-white" />
              <span>Start Trivia Match with {currentHost.name}</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
