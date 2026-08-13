import React, { useEffect, useState, useRef } from 'react';
import { TriviaQuestion, AIHost, UserAnswer, HostEmotion } from '../types';
import { HostAvatar } from './HostAvatar';
import { GroundingSourcesModal } from './GroundingSourcesModal';
import { playPcmAudio } from '../utils/audio';
import { Check, X, Flame, ShieldCheck, ArrowRight, Volume2, Clock, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GameScreenProps {
  host: AIHost;
  questions: TriviaQuestion[];
  currentQuestionIndex: number;
  score: number;
  streak: number;
  userAnswers: UserAnswer[];
  onSelectAnswer: (selectedOptionIndex: number) => void;
  onNextQuestion: () => void;
  ttsEnabled: boolean;
  timePerQuestion?: number;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  host,
  questions,
  currentQuestionIndex,
  score,
  streak,
  userAnswers,
  onSelectAnswer,
  onNextQuestion,
  ttsEnabled,
  timePerQuestion = 20,
}) => {
  const currentQ = questions[currentQuestionIndex];
  const currentAnswer = userAnswers[currentQuestionIndex];
  const isAnswered = !!currentAnswer;

  const [timeLeft, setTimeLeft] = useState(timePerQuestion);
  const [showSourcesModal, setShowSourcesModal] = useState(false);
  const [hostCommentary, setHostCommentary] = useState<string | undefined>(undefined);
  const [hostEmotion, setHostEmotion] = useState<HostEmotion>('neutral');
  const [commentaryLoading, setCommentaryLoading] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const timerRef = useRef<any>(null);

  // Timer Countdown Effect
  useEffect(() => {
    setTimeLeft(timePerQuestion);
    setHostCommentary(undefined);
    setHostEmotion('neutral');

    if (!isAnswered) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            // Time out auto-select wrong answer (-1)
            onSelectAnswer(-1);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentQuestionIndex, isAnswered]);

  // Handle Host Commentary & TTS Audio when answered
  useEffect(() => {
    if (isAnswered && currentAnswer) {
      if (timerRef.current) clearInterval(timerRef.current);
      fetchHostReaction(currentAnswer);
    }
  }, [isAnswered]);

  const fetchHostReaction = async (ans: UserAnswer) => {
    try {
      setCommentaryLoading(true);
      const res = await fetch('/api/host/commentary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personalityInstruction: host.systemInstruction,
          hostName: host.name,
          question: currentQ.question,
          userAnswer: ans.selectedOptionIndex >= 0 ? currentQ.options[ans.selectedOptionIndex] : 'Timed Out',
          correctAnswer: currentQ.options[currentQ.correctIndex],
          isCorrect: ans.isCorrect,
          currentScore: score,
          streak,
          totalQuestions: questions.length,
        }),
      });

      const data = await res.json();
      const textCommentary = data.commentary || (ans.isCorrect ? 'Splendid answer!' : 'Not quite!');
      const emotion = (data.emotion as HostEmotion) || (ans.isCorrect ? 'cheering' : 'disappointed');

      setHostCommentary(textCommentary);
      setHostEmotion(emotion);
      setCommentaryLoading(false);

      // Auto-play TTS if enabled
      if (ttsEnabled) {
        speakText(textCommentary);
      }
    } catch (e) {
      console.error('Failed to get host commentary:', e);
      setCommentaryLoading(false);
    }
  };

  const speakText = async (text: string) => {
    try {
      setAudioLoading(true);
      setIsSpeaking(true);

      const res = await fetch('/api/host/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voiceName: host.voiceName }),
      });

      const data = await res.json();
      setAudioLoading(false);

      if (data.audioBase64) {
        const source = await playPcmAudio(data.audioBase64, 24000);
        if (source) {
          source.onended = () => setIsSpeaking(false);
        } else {
          setIsSpeaking(false);
        }
      } else {
        setIsSpeaking(false);
      }
    } catch (e) {
      console.error('TTS execution error:', e);
      setAudioLoading(false);
      setIsSpeaking(false);
    }
  };

  if (!currentQ) return null;

  const timerPercent = (timeLeft / timePerQuestion) * 100;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Header Stats Bar */}
      <div className="flex items-center justify-between bg-slate-900/80 border border-slate-800 rounded-2xl px-5 py-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-400">Question</span>
          <span className="font-extrabold text-white text-base">
            {currentQuestionIndex + 1} <span className="text-slate-500 text-xs font-normal">/ {questions.length}</span>
          </span>
          <span className="hidden sm:inline text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-indigo-300 border border-slate-700">
            {currentQ.topic}
          </span>
        </div>

        {/* Score & Streak */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 bg-amber-950/60 border border-amber-800/60 px-3 py-1 rounded-full">
            <Flame className="w-4 h-4 fill-amber-400 animate-bounce" />
            <span>{streak} Streak</span>
          </div>

          <div className="text-xs font-extrabold text-white bg-indigo-950/80 border border-indigo-800/60 px-3 py-1 rounded-full">
            Score: <span className="text-indigo-400">{score}</span>
          </div>
        </div>
      </div>

      {/* Timer Progress Bar */}
      <div className="relative w-full h-2 bg-slate-800 rounded-full overflow-hidden shadow-inner">
        <motion.div
          className={`h-full transition-all duration-1000 ${
            timeLeft <= 5 ? 'bg-rose-500' : timeLeft <= 10 ? 'bg-amber-500' : 'bg-indigo-500'
          }`}
          style={{ width: `${timerPercent}%` }}
        />
      </div>

      {/* Host Reaction & Avatar */}
      <HostAvatar
        host={host}
        commentary={hostCommentary}
        emotion={hostEmotion}
        isSpeaking={isSpeaking}
        audioLoading={audioLoading || commentaryLoading}
        onReplayAudio={hostCommentary ? () => speakText(hostCommentary) : undefined}
      />

      {/* Question Card */}
      <motion.div
        key={currentQ.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl backdrop-blur-md relative"
      >
        {/* Question Header & Timer ring */}
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-lg sm:text-xl font-bold text-white leading-snug flex-1">
            {currentQ.question}
          </h3>

          {!isAnswered && (
            <div className="shrink-0 flex items-center gap-1 text-xs font-extrabold text-indigo-300 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700">
              <Clock className="w-4 h-4 text-indigo-400" />
              <span>{timeLeft}s</span>
            </div>
          )}
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentQ.options.map((option, optionIdx) => {
            let buttonStyle = 'bg-slate-800/80 border-slate-700/80 text-slate-100 hover:bg-slate-700/90 hover:border-slate-600';
            let icon = null;

            if (isAnswered) {
              const isCorrectOption = optionIdx === currentQ.correctIndex;
              const isSelectedOption = currentAnswer.selectedOptionIndex === optionIdx;

              if (isCorrectOption) {
                buttonStyle = 'bg-emerald-950/90 border-emerald-500 text-emerald-200 font-bold shadow-lg shadow-emerald-950/50';
                icon = <Check className="w-5 h-5 text-emerald-400 shrink-0" />;
              } else if (isSelectedOption) {
                buttonStyle = 'bg-rose-950/90 border-rose-500 text-rose-200 font-bold';
                icon = <X className="w-5 h-5 text-rose-400 shrink-0" />;
              } else {
                buttonStyle = 'bg-slate-900/40 border-slate-800/40 text-slate-500 opacity-60';
              }
            }

            return (
              <button
                key={optionIdx}
                disabled={isAnswered}
                onClick={() => onSelectAnswer(optionIdx)}
                className={`p-4 rounded-2xl border text-left font-medium text-sm transition-all flex items-center justify-between gap-3 shadow-sm ${buttonStyle}`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-slate-950/60 border border-slate-700/60 flex items-center justify-center text-xs font-bold shrink-0">
                    {String.fromCharCode(65 + optionIdx)}
                  </span>
                  <span className="leading-snug">{option}</span>
                </div>
                {icon}
              </button>
            );
          })}
        </div>

        {/* Explanation & Grounding Sources Reveal Box */}
        {isAnswered && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Answer Explanation
              </span>

              {/* Grounding Sources Link */}
              {currentQ.groundingSources && currentQ.groundingSources.length > 0 && (
                <button
                  onClick={() => setShowSourcesModal(true)}
                  className="flex items-center gap-1 text-xs text-emerald-400 font-medium hover:underline bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-emerald-800/60"
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> Grounded Search Sources
                </button>
              )}
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {currentQ.explanation}
            </p>

            {currentQ.funFact && (
              <p className="text-xs text-amber-300/90 font-medium italic pt-1 border-t border-slate-800/80">
                💡 Fun Fact: {currentQ.funFact}
              </p>
            )}
          </motion.div>
        )}

        {/* Next Question CTA Button */}
        {isAnswered && (
          <div className="flex justify-end pt-2">
            <button
              onClick={onNextQuestion}
              className="py-3 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold text-sm shadow-xl shadow-indigo-600/20 flex items-center gap-2 transition-all hover:scale-105"
            >
              <span>{currentQuestionIndex + 1 < questions.length ? 'Next Question' : 'See Final Results'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </motion.div>

      {/* Grounding Sources Modal */}
      {showSourcesModal && currentQ.groundingSources && (
        <GroundingSourcesModal
          sources={currentQ.groundingSources}
          topic={currentQ.topic}
          onClose={() => setShowSourcesModal(false)}
        />
      )}
    </div>
  );
};
