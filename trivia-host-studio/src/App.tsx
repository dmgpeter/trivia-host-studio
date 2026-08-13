import React, { useState, useEffect } from 'react';
import { AIHost, GameSettings, TriviaQuestion, UserAnswer, GameResult } from './types';
import { PRESET_HOSTS } from './data/hosts';
import { Navbar } from './components/Navbar';
import { GameSetup } from './components/GameSetup';
import { GameScreen } from './components/GameScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { PersonalitySelector } from './components/PersonalitySelector';
import { LiveVoiceModal } from './components/LiveVoiceModal';
import { HistoryModal } from './components/HistoryModal';
import { HowToPlayModal } from './components/HowToPlayModal';

export default function App() {
  const [currentHost, setCurrentHost] = useState<AIHost>(PRESET_HOSTS[0]);
  const [activeTab, setActiveTab] = useState<'setup' | 'game' | 'results'>('setup');
  const [gameSettings, setGameSettings] = useState<GameSettings | null>(null);

  // Game active state
  const [questions, setQuestions] = useState<TriviaQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [highestStreak, setHighestStreak] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);

  // Settings & Storage
  const [ttsEnabled, setTtsEnabled] = useState<boolean>(true);
  const [history, setHistory] = useState<GameResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Modals
  const [showPersonalityModal, setShowPersonalityModal] = useState<boolean>(false);
  const [showLiveVoiceModal, setShowLiveVoiceModal] = useState<boolean>(false);
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);
  const [showHowToPlayModal, setShowHowToPlayModal] = useState<boolean>(false);

  // Load history & preferences from localStorage on mount
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('mind_clash_history');
      if (savedHistory) setHistory(JSON.parse(savedHistory));

      const savedTts = localStorage.getItem('mind_clash_tts');
      if (savedTts !== null) setTtsEnabled(JSON.parse(savedTts));
    } catch (e) {
      console.error('Failed to load local storage state:', e);
    }
  }, []);

  const toggleTts = () => {
    const next = !ttsEnabled;
    setTtsEnabled(next);
    localStorage.setItem('mind_clash_tts', JSON.stringify(next));
  };

  const handleStartGame = async (settings: GameSettings) => {
    try {
      setIsLoading(true);
      setError(null);
      setGameSettings(settings);

      const topicName = settings.customTopic || settings.category;

      const res = await fetch('/api/trivia/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topicName,
          difficulty: settings.difficulty,
          count: settings.questionCount,
          useGrounding: settings.useGrounding,
          personality: currentHost.name,
        }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to generate trivia questions.');
      }

      if (!data.questions || data.questions.length === 0) {
        throw new Error('No trivia questions returned for this topic.');
      }

      setQuestions(data.questions);
      setCurrentQuestionIndex(0);
      setScore(0);
      setStreak(0);
      setHighestStreak(0);
      setUserAnswers([]);
      setActiveTab('game');
      setIsLoading(false);
    } catch (err: any) {
      console.error('Failed to start game:', err);
      setError(err.message || 'Error generating questions. Please try again.');
      setIsLoading(false);
    }
  };

  const handleSelectAnswer = (selectedOptionIndex: number) => {
    const currentQ = questions[currentQuestionIndex];
    if (!currentQ) return;

    const isCorrect = selectedOptionIndex === currentQ.correctIndex;
    const pointsAwarded = isCorrect ? 100 + streak * 25 : 0;

    const newScore = score + pointsAwarded;
    const newStreak = isCorrect ? streak + 1 : 0;
    const newHighestStreak = Math.max(highestStreak, newStreak);

    setScore(newScore);
    setStreak(newStreak);
    setHighestStreak(newHighestStreak);

    const answerRecord: UserAnswer = {
      questionId: currentQ.id,
      selectedOptionIndex,
      isCorrect,
      timeSpentSeconds: 0,
    };

    const newAnswers = [...userAnswers];
    newAnswers[currentQuestionIndex] = answerRecord;
    setUserAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      // Game ended
      saveGameToHistory();
      setActiveTab('results');
    }
  };

  const saveGameToHistory = () => {
    const correctAnswersCount = userAnswers.filter((a) => a.isCorrect).length;

    const record: GameResult = {
      id: `game-${Date.now()}`,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      hostName: currentHost.name,
      hostAvatar: currentHost.avatarUrl,
      category: gameSettings?.customTopic || gameSettings?.category || 'Trivia',
      score,
      totalQuestions: questions.length,
      correctAnswersCount,
      highestStreak,
      timeSpentTotal: 0,
    };

    const updated = [record, ...history].slice(0, 20); // Keep last 20
    setHistory(updated);
    localStorage.setItem('mind_clash_history', JSON.stringify(updated));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('mind_clash_history');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        currentHost={currentHost}
        ttsEnabled={ttsEnabled}
        onToggleTts={toggleTts}
        onOpenPersonalitySelector={() => setShowPersonalityModal(true)}
        onOpenLiveVoice={() => setShowLiveVoiceModal(true)}
        onOpenHistory={() => setShowHistoryModal(true)}
        onOpenHowToPlay={() => setShowHowToPlayModal(true)}
        activeTab={activeTab}
        onGoHome={() => setActiveTab('setup')}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-8">
        {activeTab === 'setup' && (
          <GameSetup
            currentHost={currentHost}
            onStartGame={handleStartGame}
            isLoading={isLoading}
            error={error}
          />
        )}

        {activeTab === 'game' && (
          <GameScreen
            host={currentHost}
            questions={questions}
            currentQuestionIndex={currentQuestionIndex}
            score={score}
            streak={streak}
            userAnswers={userAnswers}
            onSelectAnswer={handleSelectAnswer}
            onNextQuestion={handleNextQuestion}
            ttsEnabled={ttsEnabled}
          />
        )}

        {activeTab === 'results' && (
          <ResultsScreen
            host={currentHost}
            questions={questions}
            userAnswers={userAnswers}
            score={score}
            highestStreak={highestStreak}
            onRestart={() => setActiveTab('setup')}
            ttsEnabled={ttsEnabled}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>
            Powered by Google Gemini 3.5 Flash (Search Grounded), Gemini 3.1 Flash TTS, & Gemini Live API.
          </p>
          <div className="flex items-center gap-4 text-slate-400">
            <button onClick={() => setShowHowToPlayModal(true)} className="hover:text-white transition-colors">
              How To Play
            </button>
            <span>•</span>
            <button onClick={() => setShowPersonalityModal(true)} className="hover:text-white transition-colors">
              Host Personalities
            </button>
            <span>•</span>
            <a href="/api/download-zip" download="ai-trivia-host-studio.zip" className="text-indigo-400 hover:text-indigo-300 font-semibold underline underline-offset-2 transition-colors">
              Download ZIP
            </a>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {showPersonalityModal && (
        <PersonalitySelector
          currentHost={currentHost}
          onSelectHost={(host) => {
            setCurrentHost(host);
            setShowPersonalityModal(false);
          }}
          onClose={() => setShowPersonalityModal(false)}
        />
      )}

      {showLiveVoiceModal && (
        <LiveVoiceModal host={currentHost} onClose={() => setShowLiveVoiceModal(false)} />
      )}

      {showHistoryModal && (
        <HistoryModal
          history={history}
          onClearHistory={clearHistory}
          onClose={() => setShowHistoryModal(false)}
        />
      )}

      {showHowToPlayModal && (
        <HowToPlayModal onClose={() => setShowHowToPlayModal(false)} />
      )}
    </div>
  );
}
