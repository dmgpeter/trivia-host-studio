import React, { useState } from 'react';
import { AIHost } from '../types';
import { PRESET_HOSTS } from '../data/hosts';
import { Sparkles, Check, Plus, UserPlus, X, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';

interface PersonalitySelectorProps {
  currentHost: AIHost;
  onSelectHost: (host: AIHost) => void;
  onClose: () => void;
}

export const PersonalitySelector: React.FC<PersonalitySelectorProps> = ({
  currentHost,
  onSelectHost,
  onClose,
}) => {
  const [customName, setCustomName] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [customInstruction, setCustomInstruction] = useState('');
  const [customVoice, setCustomVoice] = useState<'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr'>('Charon');
  const [showCustomForm, setShowCustomForm] = useState(false);

  const handleCreateCustomHost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim() || !customInstruction.trim()) return;

    const newHost: AIHost = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      title: customTitle.trim() || 'Custom AI Host',
      description: 'Custom created AI host personality with specific instructions.',
      voiceName: customVoice,
      avatarUrl: 'https://picsum.photos/seed/' + encodeURIComponent(customName) + '/300/300',
      systemInstruction: `You are ${customName}, ${customTitle}. ${customInstruction}. Keep your commentary punchy, engaging, and under 3 sentences.`,
      catchphrase: `Greetings! I am ${customName}. Let the trivia battle commence!`,
      accentColor: '#ec4899',
      bgGradient: 'from-pink-900/40 via-purple-900/30 to-slate-900',
      isCustom: true,
    };

    onSelectHost(newHost);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full p-6 shadow-2xl space-y-6 relative max-h-[90vh] overflow-y-auto"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              Choose Your AI Host Personality
            </h2>
            <p className="text-xs text-slate-400">
              Select a pre-built host or create a custom personality with unique commentary style & voice.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preset Hosts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PRESET_HOSTS.map((host) => {
            const isSelected = currentHost.id === host.id;
            return (
              <div
                key={host.id}
                onClick={() => {
                  onSelectHost(host);
                  onClose();
                }}
                className={`relative rounded-xl p-4 border cursor-pointer transition-all flex gap-4 items-start ${
                  isSelected
                    ? 'bg-slate-800/90 border-indigo-500 shadow-lg shadow-indigo-500/10 ring-2 ring-indigo-500/30'
                    : 'bg-slate-800/40 border-slate-800 hover:border-slate-700 hover:bg-slate-800/70'
                }`}
              >
                <img
                  src={host.avatarUrl}
                  alt={host.name}
                  className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-700"
                  referrerPolicy="no-referrer"
                />
                <div className="space-y-1 flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white text-sm">{host.name}</h3>
                    {isSelected && (
                      <span className="p-1 rounded-full bg-indigo-500 text-white">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-indigo-400">{host.title}</p>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{host.description}</p>
                  <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-400">
                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700/80 font-mono text-indigo-300 flex items-center gap-1">
                      <Volume2 className="w-3 h-3" /> Voice: {host.voiceName}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Custom Host Creation Toggle */}
        <div className="border-t border-slate-800 pt-4">
          {!showCustomForm ? (
            <button
              onClick={() => setShowCustomForm(true)}
              className="w-full py-3 px-4 rounded-xl border border-dashed border-indigo-500/40 bg-indigo-950/20 text-indigo-300 font-semibold text-sm hover:bg-indigo-900/30 transition-colors flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              Create Custom Host Personality
            </button>
          ) : (
            <form onSubmit={handleCreateCustomHost} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-white text-sm flex items-center gap-2">
                  <Plus className="w-4 h-4 text-indigo-400" /> Custom Personality Config
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCustomForm(false)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Host Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Captain Blackbeard, Gordon Ramsay Chef"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Title / Archetype</label>
                  <input
                    type="text"
                    placeholder="e.g. Grumpy Pirate, Dramatic Chef"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Voice Accent (Gemini Prebuilt Voice)</label>
                <select
                  value={customVoice}
                  onChange={(e) => setCustomVoice(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Charon">Charon (Deep British Scholarly Academic)</option>
                  <option value="Kore">Kore (Trendy Vibrant Female)</option>
                  <option value="Fenrir">Fenrir (High Energy Announcer Male)</option>
                  <option value="Zephyr">Zephyr (Calm Serene Soothing)</option>
                  <option value="Puck">Puck (Playful Energetic)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Personality Prompt & Behavioral Rules</label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. You are a pirate captain. You call the player 'scallywag', talk about treasure, and use pirate slang when commenting on trivia answers."
                  value={customInstruction}
                  onChange={(e) => setCustomInstruction(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-md transition-colors"
              >
                Save & Select Custom Host
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
};
