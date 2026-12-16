export type PrimaryCategory =
  | 'cricket'
  | 'football'
  | 'bollywood'
  | 'general-knowledge'
  | 'brands-pop-culture';

export type CategorySelection = PrimaryCategory | 'mixed';

export type Difficulty = 'easy' | 'medium' | 'hard';
export type DifficultyFilter = Difficulty | 'mixed';

export type VerificationStatus = 'verified' | 'pending' | 'flagged';
export type PublicationStatus = 'published' | 'draft' | 'archived';

export type GameMode = 'daily' | 'practice' | 'speed' | 'survival';

export interface Puzzle {
  id: string;
  category: PrimaryCategory;
  subcategory: string;
  answer: string;
  aliases: string[];
  clues: [string, string, string, string];
  difficulty: Difficulty;
  fact: string;
  tags: string[];
  sources: string[];
  verificationStatus: VerificationStatus;
  publicationStatus: PublicationStatus;
  version: number;
}

export interface CategoryMeta {
  id: CategorySelection;
  name: string;
  shortName: string;
  description: string;
  accentColor: string;
  badgeBg: string;
  borderColor: string;
  iconName: 'Trophy' | 'Goal' | 'Film' | 'Globe' | 'Sparkles' | 'Shuffle';
}

export type RoundOutcome = 'pending' | 'correct' | 'incorrect' | 'skipped' | 'timeout';

export interface RoundState {
  puzzleId: string;
  cluesRevealed: 1 | 2 | 3 | 4;
  outcome: RoundOutcome;
  submittedAnswer?: string;
  pointsEarned: number;
  startedAt: number;
  completedAt?: number;
  durationMs: number;
}

export interface GameSession {
  sessionId: string;
  mode: GameMode;
  category: CategorySelection;
  difficulty: DifficultyFilter;
  dailyDateKey?: string;
  puzzleIds: string[];
  currentIndex: number;
  rounds: RoundState[];
  totalScore: number;
  maxPossibleScore: number;
  currentStreak: number;
  bestStreakInSession: number;
  livesRemaining?: number;
  startedAt: number;
  completedAt?: number;
  status: 'active' | 'completed' | 'abandoned';
  newlyUnlockedAchievements?: string[];
}

export interface DailyCompletionRecord {
  dateKey: string;
  sessionId: string;
  score: number;
  maxScore: number;
  correctCount: number;
  totalRounds: number;
  firstClueSolves: number;
  accuracy: number;
  completedAt: number;
  roundsSummary: Array<{
    cluesUsed: number;
    outcome: RoundOutcome;
    pointsEarned: number;
  }>;
}

export interface CategoryStats {
  roundsPlayed: number;
  correctCount: number;
  totalPoints: number;
  firstClueSolves: number;
  totalCluesUsed: number;
}

export interface PlayerStats {
  totalGamesCompleted: number;
  totalRoundsPlayed: number;
  totalCorrect: number;
  totalPointsEarned: number;
  totalCluesUsed: number;
  firstClueSolves: number;
  totalDurationMs: number;
  currentCorrectStreak: number;
  bestCorrectStreak: number;
  dailyStreak: number;
  bestDailyStreak: number;
  lastDailyDateKey: string | null;
  bestScoresByMode: Record<GameMode, number>;
  categoryStats: Record<PrimaryCategory, CategoryStats>;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  iconName: 'Flag' | 'Zap' | 'Crown' | 'Trophy' | 'Film' | 'Flame' | 'CalendarCheck';
  target: number;
}

export interface UnlockedAchievement {
  id: string;
  unlockedAt: number;
}

export interface PlayerPreferences {
  soundEnabled: boolean;
  reducedMotion: boolean;
  hasSeenQuickTip: boolean;
}

export type AnalyticsEventName =
  | 'game_started'
  | 'round_started'
  | 'clue_unlocked'
  | 'answer_submitted'
  | 'answer_correct'
  | 'answer_incorrect'
  | 'round_skipped'
  | 'round_completed'
  | 'game_completed'
  | 'game_abandoned'
  | 'replay_started'
  | 'achievement_unlocked'
  | 'share_requested';

export interface AnalyticsEvent {
  id: string;
  name: AnalyticsEventName;
  timestamp: number;
  mode?: GameMode;
  category?: CategorySelection;
  puzzleId?: string;
  roundIndex?: number;
  cluesUsed?: number;
  pointsEarned?: number;
  durationMs?: number;
  metadata?: Record<string, string | number | boolean>;
}

export interface PlaytestFeedback {
  id: string;
  submittedAt: number;
  funRating: number;
  difficultyRating: number;
  clarityRating: number;
  wouldPlayAgain: boolean;
  suggestions: string;
}

export type AppRoute =
  | 'home'
  | 'categories'
  | 'play'
  | 'results'
  | 'stats'
  | 'achievements'
  | 'settings'
  | 'about'
  | 'studio';
