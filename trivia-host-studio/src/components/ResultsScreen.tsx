import React, { useEffect, useState } from 'react';
import { AIHost, GameResult, UserAnswer, TriviaQuestion } from '../types';
import { HostAvatar } from './HostAvatar';
import { Trophy, RotateCcw, Share2, Flame, Award, CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface ResultsScreenProps {
  host: AIHost;
  questions: TriviaQuestion[];
  userAnswers: UserAnswer[];
  score: number;
  highestStreak: number;
  onRestart: () => void;
  ttsEnabled: boolean;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  host,
  questions,
  userAnswers,
  score,
  highestStreak,
  onRestart,
  ttsEnabled,
}) => {
  const correctCount = userAnswers.filter((a) => a.isCorrect).length;
  const accuracyPercent = Math.round((correctCount / questions.length) * 100) || 0;

  const [finalVerdict, setFinalVerdict] = useState<string>('');
  const [verdictLoading, setVerdictLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchFinalHostVerdict();
  }, []);

  const fetchFinalHostVerdict = async () => {
    try {
      setVerdictLoading(true);
      const prompt = `Give a final end-of-game summary verdict as trivia host ${host.name}.
Score: ${correctCount}/${questions.length} (${accuracyPercent}% accuracy).
Highest Streak: ${highestStreak}.
Keep it witty, memorable, aligned with your persona, and under 3 sentences.`;

      const res = await fetch('/api/host/commentary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personalityInstruction: host.systemInstruction,
          hostName: host.name,
          question: 'Entire Game Match',
          userAnswer: `${accuracyPercent}% accuracy`,
          correctAnswer: '100%',
          isCorrect: accuracyPercent >= 70,
          currentScore: score,
          streak: highestStreak,
          totalQuestions: questions.length,
        }),
      });

      const data = await res.json();
      setFinalVerdict(data.commentary || 'An impressive game of trivia!');
      setVerdictLoading(false);
    } catch (e) {
      console.error('Failed to get final host verdict:', e);
      setVerdictLoading(false);
      setFinalVerdict(`Astounding effort! You achieved an accuracy of ${accuracyPercent}%.`);
    }
  };

  const copyResultsToClipboard = () => {
    const text = `🧠 Mind Clash AI Studio Trivia Results
Host: ${host.name}
Score: ${score} points (${correctCount}/${questions.length} correct, ${accuracyPercent}%)
Highest Streak: ${highestStreak} 🔥
Can you beat my score?`;

    navigator.clipboard.writeText(text);
    alert('Results copied to clipboard!');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Trophy Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-500 via-purple-600 to-indigo-600 p-1 shadow-2xl shadow-indigo-500/20">
          <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center">
            <Trophy className="w-10 h-10 text-amber-400 animate-pulse" />
          </div>
        </div>

        <h2 className="text-3xl font-black text-white tracking-tight">Match Complete!</h2>
        <p className="text-sm text-slate-400">Here is your final performance report from {host.name}</p>
      </div>

      {/* Host Avatar Final Speech */}
      <HostAvatar
        host={host}
        commentary={verdictLoading ? 'Calculating your final intellectual rating...' : finalVerdict}
        emotion={accuracyPercent >= 80 ? 'cheering' : accuracyPercent >= 50 ? 'happy' : 'disappointed'}
      />

      {/* Score Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Score Card */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-1">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Score</p>
          <p className="text-3xl font-black text-indigo-400">{score}</p>
          <p className="text-xs text-slate-500">Points Earned</p>
        </div>

        {/* Accuracy Card */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-1">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Accuracy</p>
          <p className="text-3xl font-black text-emerald-400">{accuracyPercent}%</p>
          <p className="text-xs text-slate-500">{correctCount} of {questions.length} Correct</p>
        </div>

        {/* Streak Card */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-1">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Best Streak</p>
          <p className="text-3xl font-black text-amber-400 flex items-center justify-center gap-1">
            <Flame className="w-6 h-6 fill-amber-400" /> {highestStreak}
          </p>
          <p className="text-xs text-slate-500">Consequences in a Row</p>
        </div>
      </div>

      {/* Question Review Breakdown */}
      <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
        <h3 className="font-bold text-white text-base flex items-center gap-2">
          <Award className="w-5 h-5 text-indigo-400" /> Question Breakdown Review
        </h3>

        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
          {questions.map((q, idx) => {
            const ans = userAnswers[idx];
            const isCorrect = ans?.isCorrect;

            return (
              <div
                key={q.id}
                className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <p className="font-bold text-slate-200">
                    {idx + 1}. {q.question}
                  </p>
                  <p className="text-slate-400">
                    Correct Answer: <span className="font-semibold text-emerald-400">{q.options[q.correctIndex]}</span>
                  </p>
                </div>
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* CTA Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={onRestart}
          className="flex-1 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-base shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all"
        >
          <RotateCcw className="w-5 h-5" />
          <span>Play Another Round</span>
        </button>

        <button
          onClick={copyResultsToClipboard}
          className="py-4 px-6 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-base flex items-center justify-center gap-2 transition-colors"
        >
          <Share2 className="w-5 h-5" />
          <span>Share Score</span>
        </button>
      </div>
    </div>
  );
};
