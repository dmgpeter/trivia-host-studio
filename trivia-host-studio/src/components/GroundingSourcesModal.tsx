import React from 'react';
import { GroundingSource } from '../types';
import { ExternalLink, Globe, X, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

interface GroundingSourcesModalProps {
  sources: GroundingSource[];
  topic: string;
  onClose: () => void;
}

export const GroundingSourcesModal: React.FC<GroundingSourcesModalProps> = ({
  sources,
  topic,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 relative"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Google Search Grounding</h3>
              <p className="text-xs text-slate-400">Verified sources for topic: "{topic}"</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sources List */}
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {sources.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No external web citations were returned for this question.</p>
          ) : (
            sources.map((source, i) => (
              <a
                key={i}
                href={source.uri}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800/60 transition-all text-xs group"
              >
                <div className="flex items-center gap-2 overflow-hidden mr-2">
                  <Globe className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-medium text-slate-200 truncate group-hover:text-indigo-300">
                    {source.title || source.uri}
                  </span>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-white shrink-0" />
              </a>
            ))
          )}
        </div>

        <p className="text-[11px] text-slate-500 text-center">
          Questions and answers are grounded using Google Search real-time results via Gemini.
        </p>
      </motion.div>
    </div>
  );
};
