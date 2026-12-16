import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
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
import { getPuzzleById } from '../../data/puzzles';
import {
  clearAllClueHeistStorage,
  STORAGE_KEYS,
  safeReadStorage,
  safeWriteStorage,
} from '../../lib/storage';
import {
  createInitialRoundState,
  skipRound,
  submitRoundAnswer,
  timeoutRound,
  unlockNextClue,
} from './engine';
import { createGameSession, createInitialPlayerStats } from './sessionManager';
import { computeDailyStreak, getUtcDateKey } from '../daily/dailyUtils';
import { evaluateNewAchievements } from '../achievements/achievementsEngine';
import { recordAnalyticsEvent } from '../analytics/analyticsEngine';
import { useSound } from '../../hooks/useSound';

interface ToastMessage {
  id: string;
  title: string;
  subtitle?: string;
  variant?: 'gold' | 'success' | 'info' | 'error';
}

interface GameContextValue {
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

const DEFAULT_PREFERENCES: PlayerPreferences = {
  soundEnabled: true,
  reducedMotion: false,
  hasSeenQuickTip: false,
};

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [preferences, setPreferences] = useState<PlayerPreferences>(() =>
    safeReadStorage<PlayerPreferences>(
      STORAGE_KEYS.PREFERENCES,
      DEFAULT_PREFERENCES,
      (v): v is PlayerPreferences => typeof v === 'object' && v !== null && 'soundEnabled' in v,
    ),
  );

  const [activeSession, setActiveSession] = useState<GameSession | null>(() =>
    safeReadStorage<GameSession | null>(
      STORAGE_KEYS.ACTIVE_SESSION,
      null,
      (v): v is GameSession =>
        typeof v === 'object' && v !== null && 'sessionId' in v && 'rounds' in v,
    ),
  );

  const [lastCompletedSession, setLastCompletedSession] = useState<GameSession | null>(null);

  const [dailyHistory, setDailyHistory] = useState<Record<string, DailyCompletionRecord>>(() =>
    safeReadStorage<Record<string, DailyCompletionRecord>>(
      STORAGE_KEYS.DAILY_HISTORY,
      {},
      (v): v is Record<string, DailyCompletionRecord> => typeof v === 'object' && v !== null,
    ),
  );

  const [stats, setStats] = useState<PlayerStats>(() =>
    safeReadStorage<PlayerStats>(
      STORAGE_KEYS.STATS,
      createInitialPlayerStats(),
      (v): v is PlayerStats => typeof v === 'object' && v !== null && 'totalGamesCompleted' in v,
    ),
  );

  const [unlockedAchievements, setUnlockedAchievements] = useState<UnlockedAchievement[]>(() =>
    safeReadStorage<UnlockedAchievement[]>(
      STORAGE_KEYS.ACHIEVEMENTS,
      [],
      (v): v is UnlockedAchievement[] => Array.isArray(v),
    ),
  );

  const [previewPuzzle, setPreviewPuzzle] = useState<Puzzle | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const { play } = useSound(preferences.soundEnabled);
  const todayDateKey = getUtcDateKey();
  const hasCompletedTodayDaily = Boolean(dailyHistory[todayDateKey]);

  // Sync reduced-motion class on documentElement
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('reduce-motion', preferences.reducedMotion);
    }
  }, [preferences.reducedMotion]);

  const showToast = useCallback(
    (title: string, subtitle?: string, variant: ToastMessage['variant'] = 'info') => {
      const id = `toast-${Date.now()}`;
      setToast({ id, title, subtitle, variant });
      window.setTimeout(() => {
        setToast((curr) => (curr?.id === id ? null : curr));
      }, 3600);
    },
    [],
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const updatePreferences = useCallback((patch: Partial<PlayerPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...patch };
      safeWriteStorage(STORAGE_KEYS.PREFERENCES, next);
      return next;
    });
  }, []);

  const persistActiveSession = useCallback((session: GameSession | null) => {
    setActiveSession(session);
    safeWriteStorage(STORAGE_KEYS.ACTIVE_SESSION, session);
  }, []);

  const startGame = useCallback(
    (options: {
      mode: GameMode;
      category?: CategorySelection;
      difficulty?: DifficultyFilter;
      isReplay?: boolean;
    }) => {
      setPreviewPuzzle(null);

      // Resume existing active daily challenge if already started today
      if (
        options.mode === 'daily' &&
        activeSession &&
        activeSession.mode === 'daily' &&
        activeSession.dailyDateKey === todayDateKey &&
        activeSession.status === 'active'
      ) {
        return { started: true };
      }

      // Prevent repeated scoring on already completed daily challenge
      if (options.mode === 'daily' && dailyHistory[todayDateKey]) {
        return { started: false, reason: 'daily_already_completed' };
      }

      const session = createGameSession(options);
      if (session.puzzleIds.length === 0) {
        return { started: false, reason: 'no_puzzles_available' };
      }

      persistActiveSession(session);
      setLastCompletedSession(null);

      if (options.isReplay) {
        recordAnalyticsEvent('replay_started', {
          mode: session.mode,
          category: session.category,
        });
      }
      recordAnalyticsEvent('game_started', {
        mode: session.mode,
        category: session.category,
      });
      recordAnalyticsEvent('round_started', {
        mode: session.mode,
        category: session.category,
        puzzleId: session.puzzleIds[0],
        roundIndex: 0,
      });

      return { started: true };
    },
    [activeSession, dailyHistory, persistActiveSession, todayDateKey],
  );

  const unlockClue = useCallback(() => {
    if (!activeSession || activeSession.status !== 'active') return;
    const currentRound = activeSession.rounds[activeSession.currentIndex];
    if (!currentRound || currentRound.outcome !== 'pending' || currentRound.cluesRevealed >= 4) {
      return;
    }

    const updatedRound = unlockNextClue(currentRound);
    const updatedRounds = [...activeSession.rounds];
    updatedRounds[activeSession.currentIndex] = updatedRound;

    const nextSession: GameSession = {
      ...activeSession,
      rounds: updatedRounds,
    };
    persistActiveSession(nextSession);
    play('clue');
    recordAnalyticsEvent('clue_unlocked', {
      mode: activeSession.mode,
      category: activeSession.category,
      puzzleId: currentRound.puzzleId,
      roundIndex: activeSession.currentIndex,
      cluesUsed: updatedRound.cluesRevealed,
    });
  }, [activeSession, persistActiveSession, play]);

  const resolveCurrentRound = useCallback(
    (resolver: (round: GameSession['rounds'][number], puzzle: Puzzle) => GameSession['rounds'][number]) => {
      if (!activeSession || activeSession.status !== 'active') return;
      const currentRound = activeSession.rounds[activeSession.currentIndex];
      if (!currentRound || currentRound.outcome !== 'pending') return;

      const puzzle =
        previewPuzzle && previewPuzzle.id === currentRound.puzzleId
          ? previewPuzzle
          : getPuzzleById(currentRound.puzzleId);
      if (!puzzle) return;

      const resolved = resolver(currentRound, puzzle);
      if (resolved === currentRound || resolved.outcome === 'pending') return;

      const updatedRounds = [...activeSession.rounds];
      updatedRounds[activeSession.currentIndex] = resolved;

      const isCorrect = resolved.outcome === 'correct';
      const nextStreak = isCorrect ? activeSession.currentStreak + 1 : 0;
      const nextBestStreak = Math.max(activeSession.bestStreakInSession, nextStreak);
      const nextLives =
        activeSession.mode === 'survival' && activeSession.livesRemaining !== undefined
          ? isCorrect
            ? activeSession.livesRemaining
            : Math.max(0, activeSession.livesRemaining - 1)
          : activeSession.livesRemaining;

      const nextSession: GameSession = {
        ...activeSession,
        rounds: updatedRounds,
        totalScore: activeSession.totalScore + resolved.pointsEarned,
        currentStreak: nextStreak,
        bestStreakInSession: nextBestStreak,
        livesRemaining: nextLives,
      };

      persistActiveSession(nextSession);

      if (isCorrect) {
        play('correct');
        recordAnalyticsEvent('answer_correct', {
          mode: activeSession.mode,
          category: activeSession.category,
          puzzleId: puzzle.id,
          roundIndex: activeSession.currentIndex,
          cluesUsed: resolved.cluesRevealed,
          pointsEarned: resolved.pointsEarned,
          durationMs: resolved.durationMs,
        });
      } else {
        play('incorrect');
        if (resolved.outcome === 'skipped') {
          recordAnalyticsEvent('round_skipped', {
            mode: activeSession.mode,
            category: activeSession.category,
            puzzleId: puzzle.id,
            roundIndex: activeSession.currentIndex,
            cluesUsed: resolved.cluesRevealed,
            durationMs: resolved.durationMs,
          });
        } else {
          recordAnalyticsEvent('answer_incorrect', {
            mode: activeSession.mode,
            category: activeSession.category,
            puzzleId: puzzle.id,
            roundIndex: activeSession.currentIndex,
            cluesUsed: resolved.cluesRevealed,
            durationMs: resolved.durationMs,
          });
        }
      }

      recordAnalyticsEvent('round_completed', {
        mode: activeSession.mode,
        category: activeSession.category,
        puzzleId: puzzle.id,
        roundIndex: activeSession.currentIndex,
        cluesUsed: resolved.cluesRevealed,
        pointsEarned: resolved.pointsEarned,
        durationMs: resolved.durationMs,
      });
    },
    [activeSession, persistActiveSession, play, previewPuzzle],
  );

  const submitAnswer = useCallback(
    (rawAnswer: string) => {
      if (!rawAnswer.trim()) return;
      recordAnalyticsEvent('answer_submitted', {
        mode: activeSession?.mode,
        category: activeSession?.category,
        roundIndex: activeSession?.currentIndex,
      });
      resolveCurrentRound((round, puzzle) => submitRoundAnswer(round, puzzle, rawAnswer));
    },
    [activeSession?.category, activeSession?.currentIndex, activeSession?.mode, resolveCurrentRound],
  );

  const skipCurrentRound = useCallback(() => {
    resolveCurrentRound((round) => skipRound(round));
  }, [resolveCurrentRound]);

  const handleRoundTimeout = useCallback(() => {
    resolveCurrentRound((round) => timeoutRound(round));
  }, [resolveCurrentRound]);

  const finalizeSession = useCallback(
    (session: GameSession) => {
      const completedAt = Date.now();
      const completed: GameSession = {
        ...session,
        status: 'completed',
        completedAt,
      };

      // Preview mode does not affect player stats or daily history
      if (previewPuzzle) {
        setLastCompletedSession(completed);
        persistActiveSession(null);
        return;
      }

      // Idempotent daily check
      if (completed.mode === 'daily' && completed.dailyDateKey && dailyHistory[completed.dailyDateKey]) {
        setLastCompletedSession(completed);
        persistActiveSession(null);
        return;
      }

      // Update stats
      let nextStats: PlayerStats = {
        ...stats,
        categoryStats: { ...stats.categoryStats },
        bestScoresByMode: { ...stats.bestScoresByMode },
      };

      nextStats.totalGamesCompleted += 1;
      nextStats.totalPointsEarned += completed.totalScore;
      nextStats.totalDurationMs += Math.max(0, completedAt - completed.startedAt);
      nextStats.bestScoresByMode[completed.mode] = Math.max(
        nextStats.bestScoresByMode[completed.mode] ?? 0,
        completed.totalScore,
      );

      let runningStreak = nextStats.currentCorrectStreak;
      for (const r of completed.rounds) {
        nextStats.totalRoundsPlayed += 1;
        nextStats.totalCluesUsed += r.cluesRevealed;
        const p = getPuzzleById(r.puzzleId);
        if (r.outcome === 'correct') {
          nextStats.totalCorrect += 1;
          runningStreak += 1;
          nextStats.bestCorrectStreak = Math.max(nextStats.bestCorrectStreak, runningStreak);
          if (r.cluesRevealed === 1) {
            nextStats.firstClueSolves += 1;
          }
        } else {
          runningStreak = 0;
        }

        if (p) {
          const prevCat = nextStats.categoryStats[p.category];
          nextStats.categoryStats[p.category] = {
            roundsPlayed: prevCat.roundsPlayed + 1,
            correctCount: prevCat.correctCount + (r.outcome === 'correct' ? 1 : 0),
            totalPoints: prevCat.totalPoints + r.pointsEarned,
            firstClueSolves:
              prevCat.firstClueSolves + (r.outcome === 'correct' && r.cluesRevealed === 1 ? 1 : 0),
            totalCluesUsed: prevCat.totalCluesUsed + r.cluesRevealed,
          };
        }
      }
      nextStats.currentCorrectStreak = runningStreak;

      // Update daily history if daily mode
      let nextDailyHistory = dailyHistory;
      if (completed.mode === 'daily' && completed.dailyDateKey) {
        const correctCount = completed.rounds.filter((r) => r.outcome === 'correct').length;
        const firstClueSolves = completed.rounds.filter(
          (r) => r.outcome === 'correct' && r.cluesRevealed === 1,
        ).length;
        const totalRounds = completed.rounds.length;
        const record: DailyCompletionRecord = {
          dateKey: completed.dailyDateKey,
          sessionId: completed.sessionId,
          score: completed.totalScore,
          maxScore: completed.maxPossibleScore,
          correctCount,
          totalRounds,
          firstClueSolves,
          accuracy: totalRounds > 0 ? Math.round((correctCount / totalRounds) * 100) : 0,
          completedAt,
          roundsSummary: completed.rounds.map((r) => ({
            cluesUsed: r.cluesRevealed,
            outcome: r.outcome,
            pointsEarned: r.pointsEarned,
          })),
        };
        nextDailyHistory = {
          ...dailyHistory,
          [completed.dailyDateKey]: record,
        };
        setDailyHistory(nextDailyHistory);
        safeWriteStorage(STORAGE_KEYS.DAILY_HISTORY, nextDailyHistory);

        const streak = computeDailyStreak(nextDailyHistory, completed.dailyDateKey);
        nextStats = {
          ...nextStats,
          dailyStreak: streak,
          bestDailyStreak: Math.max(nextStats.bestDailyStreak, streak),
          lastDailyDateKey: completed.dailyDateKey,
        };
      }

      setStats(nextStats);
      safeWriteStorage(STORAGE_KEYS.STATS, nextStats);

      // Evaluate achievements
      const newUnlocks = evaluateNewAchievements(
        nextStats,
        unlockedAchievements,
        completed,
        completedAt,
      );
      if (newUnlocks.length > 0) {
        const updatedAch = [...unlockedAchievements, ...newUnlocks];
        setUnlockedAchievements(updatedAch);
        safeWriteStorage(STORAGE_KEYS.ACHIEVEMENTS, updatedAch);
        completed.newlyUnlockedAchievements = newUnlocks.map((a) => a.id);
        play('achievement');
        showToast(
          `Achievement Unlocked!`,
          `${newUnlocks.length} new badge${newUnlocks.length > 1 ? 's' : ''} earned`,
          'gold',
        );
        newUnlocks.forEach((u) => {
          recordAnalyticsEvent('achievement_unlocked', {
            mode: completed.mode,
            metadata: { achievementId: u.id },
          });
        });
      } else {
        play('complete');
      }

      recordAnalyticsEvent('game_completed', {
        mode: completed.mode,
        category: completed.category,
        pointsEarned: completed.totalScore,
        durationMs: Math.max(0, completedAt - completed.startedAt),
      });

      setLastCompletedSession(completed);
      persistActiveSession(null);
    },
    [
      dailyHistory,
      persistActiveSession,
      play,
      previewPuzzle,
      showToast,
      stats,
      unlockedAchievements,
    ],
  );

  const advanceToNextRound = useCallback(() => {
    if (!activeSession || activeSession.status !== 'active') {
      return { sessionCompleted: false };
    }

    const outOfLives =
      activeSession.mode === 'survival' && (activeSession.livesRemaining ?? 0) <= 0;
    const isLastPuzzle = activeSession.currentIndex >= activeSession.puzzleIds.length - 1;

    if (outOfLives || isLastPuzzle) {
      finalizeSession(activeSession);
      return { sessionCompleted: true };
    }

    const nextIndex = activeSession.currentIndex + 1;
    const nextPuzzleId = activeSession.puzzleIds[nextIndex];
    const nextRound = createInitialRoundState(nextPuzzleId);

    const nextSession: GameSession = {
      ...activeSession,
      currentIndex: nextIndex,
      rounds: [...activeSession.rounds, nextRound],
    };

    persistActiveSession(nextSession);
    recordAnalyticsEvent('round_started', {
      mode: activeSession.mode,
      category: activeSession.category,
      puzzleId: nextPuzzleId,
      roundIndex: nextIndex,
    });
    return { sessionCompleted: false };
  }, [activeSession, finalizeSession, persistActiveSession]);

  const abandonSession = useCallback(() => {
    if (activeSession) {
      recordAnalyticsEvent('game_abandoned', {
        mode: activeSession.mode,
        category: activeSession.category,
        roundIndex: activeSession.currentIndex,
      });
    }
    setPreviewPuzzle(null);
    persistActiveSession(null);
  }, [activeSession, persistActiveSession]);

  const startPreviewPuzzle = useCallback(
    (puzzle: Puzzle) => {
      setPreviewPuzzle(puzzle);
      const now = Date.now();
      const previewSession: GameSession = {
        sessionId: `preview-${now}`,
        mode: 'practice',
        category: puzzle.category,
        difficulty: puzzle.difficulty,
        puzzleIds: [puzzle.id],
        currentIndex: 0,
        rounds: [createInitialRoundState(puzzle.id, now)],
        totalScore: 0,
        maxPossibleScore: 100,
        currentStreak: 0,
        bestStreakInSession: 0,
        startedAt: now,
        status: 'active',
      };
      setActiveSession(previewSession);
      setLastCompletedSession(null);
    },
    [],
  );

  const clearPreviewPuzzle = useCallback(() => {
    setPreviewPuzzle(null);
    setActiveSession(null);
  }, []);

  const resetAllProgress = useCallback(() => {
    clearAllClueHeistStorage();
    setPreferences(DEFAULT_PREFERENCES);
    setActiveSession(null);
    setLastCompletedSession(null);
    setDailyHistory({});
    setStats(createInitialPlayerStats());
    setUnlockedAchievements([]);
    setPreviewPuzzle(null);
    showToast('Progress Reset', 'All local game data has been cleared.', 'info');
  }, [showToast]);

  return (
    <GameContext.Provider
      value={{
        preferences,
        updatePreferences,
        activeSession,
        lastCompletedSession,
        dailyHistory,
        stats,
        unlockedAchievements,
        todayDateKey,
        hasCompletedTodayDaily,
        previewPuzzle,
        startPreviewPuzzle,
        clearPreviewPuzzle,
        startGame,
        unlockClue,
        submitAnswer,
        skipCurrentRound,
        handleRoundTimeout,
        advanceToNextRound,
        abandonSession,
        resetAllProgress,
        toast,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return ctx;
}
