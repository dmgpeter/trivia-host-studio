export type HostEmotion = 'happy' | 'shocked' | 'thinking' | 'smug' | 'cheering' | 'disappointed' | 'neutral';

export interface AIHost {
  id: string;
  name: string;
  title: string;
  description: string;
  voiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  avatarUrl: string;
  systemInstruction: string;
  catchphrase: string;
  accentColor: string; // Tailwind color hex or class
  bgGradient: string;
  isCustom?: boolean;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface TriviaQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  funFact?: string;
  groundingSources?: GroundingSource[];
  topic: string;
}

export interface GameSettings {
  category: string;
  customTopic?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questionCount: number;
  useGrounding: boolean;
  timePerQuestion: number; // in seconds
}

export interface UserAnswer {
  questionId: string;
  selectedOptionIndex: number;
  isCorrect: boolean;
  timeSpentSeconds: number;
  hostCommentary?: string;
  hostEmotion?: HostEmotion;
  audioBase64?: string;
}

export interface GameResult {
  id: string;
  date: string;
  hostName: string;
  hostAvatar: string;
  category: string;
  score: number;
  totalQuestions: number;
  correctAnswersCount: number;
  highestStreak: number;
  timeSpentTotal: number;
}

export interface LiveVoiceStatus {
  connected: boolean;
  connecting: boolean;
  speaking: boolean;
  listening: boolean;
  lastTranscript?: string;
  error?: string;
}
