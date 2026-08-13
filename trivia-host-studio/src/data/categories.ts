export interface TriviaCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  popularTopics: string[];
  requiresGrounding?: boolean;
}

export const TRIVIA_CATEGORIES: TriviaCategory[] = [
  {
    id: 'tech_ai_2026',
    name: 'AI & Future Tech (2025-2026)',
    description: 'Groundbreaking news in AI, robotics, quantum computing, and tech developments.',
    icon: 'Cpu',
    popularTopics: ['Generative AI Milestones', 'Space Exploration 2025', 'Quantum Computing Breakthroughs', 'Robotics & Autonomous Tech'],
    requiresGrounding: true
  },
  {
    id: 'pop_culture_recent',
    name: 'Pop Culture & Trending News',
    description: 'Recent movie blockbusters, viral trends, music charts, and award ceremonies.',
    icon: 'Sparkles',
    popularTopics: ['Box Office Records', 'Grammy & Oscar Winners', 'Viral Internet Lore', 'Gaming Milestones'],
    requiresGrounding: true
  },
  {
    id: 'general_science',
    name: 'Science & Cosmos',
    description: 'Astronomy, physics, biology, natural wonders, and scientific mysteries.',
    icon: 'Globe',
    popularTopics: ['Deep Space Discoveries', 'Human Brain & Neuroscience', 'Bizarre Creature Biology', 'Elements & Chemistry Secrets']
  },
  {
    id: 'world_history',
    name: 'World History & Empires',
    description: 'Ancient civilizations, revolution eras, legendary leaders, and historic events.',
    icon: 'Landmark',
    popularTopics: ['Ancient Egypt & Rome', 'World Wars & Turning Points', 'Feudal Japan & Samurai', 'Inventions That Changed History']
  },
  {
    id: 'gaming_esports',
    name: 'Video Games & Esports',
    description: 'Classic gaming retro trivia, iconic franchises, esports history, and gaming secrets.',
    icon: 'Gamepad2',
    popularTopics: ['90s Arcade Classics', 'Nintendo & Mario Lore', 'Esports Champions', 'Indie Game Gems']
  },
  {
    id: 'custom',
    name: 'Custom Grounded Topic',
    description: 'Enter ANY topic you want! Google Search grounding fetches latest facts for your custom theme.',
    icon: 'Search',
    popularTopics: ['Taylor Swift Eras Tour', 'Formula 1 Racing 2025', 'Anime Masterpieces', 'World Street Food'],
    requiresGrounding: true
  }
];
