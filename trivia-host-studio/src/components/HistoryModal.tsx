import React from 'react';
import { GameResult } from '../types';
import { History, Trash2, X, Trophy, Flame } from 'lucide-react';
import { motion } from 'motion/react';

interface HistoryModalProps {
  history: GameResult[];
  onClearHistory: () => void;
  onClose: () => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  history,
  onClearHistory,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-5 relative"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-white text-base">Match History & Leaderboard</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* History Records List */}
        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
          {history.length === 0 ? (
            <div className="text-center py-8 space-y-2 text-slate-500 text-xs">
              <p>No past trivia matches recorded yet.</p>
              <p>Play a match to see your score logged here!</p>
            </div>
          ) : (
            history.map((record) => (
              <div
                key={record.id}
                className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={record.hostAvatar}
                    alt={record.hostName}
                    className="w-10 h-10 rounded-lg object-cover border border-slate-800"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h4 className="font-bold text-white">{record.category}</h4>
                    <p className="text-slate-400">Host: {record.hostName}</p>
                    <p className="text-[10px] text-slate-500">{record.date}</p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-extrabold text-indigo-400 text-sm">{record.score} pts</p>
                  <p className="text-[11px] text-emerald-400 font-semibold">
                    {record.correctAnswersCount}/{record.totalQuestions} Correct
                  </p>
                  <p className="text-[10px] text-amber-400 font-medium flex items-center justify-end gap-0.5">
                    <Flame className="w-3 h-3" /> {record.highestStreak} Streak
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        {history.length > 0 && (
          <div className="flex justify-end pt-2 border-t border-slate-800">
            <button
              onClick={onClearHistory}
              className="px-3 py-1.5 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-300 hover:bg-rose-900/60 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear History
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
