import { createContext, useContext } from 'react';
import type {
  CategorySelection,
  DailyCompletionRecord,
  DifficultyFilter,
  GameMode,
  GameSession,
  PlayerPreferences,
  PlayerStats,
  Puzzle,
  UnlockedAchievement,
} from '../../types/game';

export interface ToastMessage {
  id: string;
  title: string;
  subtitle?: string;
  variant?: 'gold' | 'success' | 'info' | 'error';
}

export interface GameContextValue {
  preferences: PlayerPreferences;
  updatePreferences: (patch: Partial<PlayerPreferences>) => void;
  activeSession: GameSession | null;
  lastCompletedSession: GameSession | null;
  dailyHistory: Record<string, DailyCompletionRecord>;
  stats: PlayerStats;
  unlockedAchievements: UnlockedAchievement[];
  todayDateKey: string;
  hasCompletedTodayDaily: boolean;
  previewPuzzle: Puzzle | null;
  startPreviewPuzzle: (puzzle: Puzzle) => void;
  clearPreviewPuzzle: () => void;
  startGame: (options: {
    mode: GameMode;
    category?: CategorySelection;
    difficulty?: DifficultyFilter;
    isReplay?: boolean;
  }) => { started: boolean; reason?: string };
  unlockClue: () => void;
  submitAnswer: (rawAnswer: string) => void;
  skipCurrentRound: () => void;
  handleRoundTimeout: () => void;
  advanceToNextRound: () => { sessionCompleted: boolean };
  abandonSession: () => void;
  resetAllProgress: () => void;
  toast: ToastMessage | null;
  showToast: (title: string, subtitle?: string, variant?: ToastMessage['variant']) => void;
  dismissToast: () => void;
}

export const GameContext = createContext<GameContextValue | null>(null);

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return ctx;
}
