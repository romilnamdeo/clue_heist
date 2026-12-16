import type {
  CategorySelection,
  DifficultyFilter,
  GameMode,
  GameSession,
  PlayerStats,
  PrimaryCategory,
  Puzzle,
} from '../../types/game';
import { getPublicPuzzlesByFilter, PUBLIC_PUZZLES } from '../../data/puzzles';
import { getUtcDateKey, selectDailyPuzzles } from '../daily/dailyUtils';
import {
  createInitialRoundState,
  STANDARD_SESSION_ROUNDS,
  SURVIVAL_STARTING_LIVES,
} from './engine';
import { STORAGE_KEYS, safeReadStorage, safeWriteStorage } from '../../lib/storage';

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Selects non-repeating puzzles from the available pool, cycling only once exhausted.
 */
export function selectPracticePuzzles(
  category: CategorySelection,
  difficulty: DifficultyFilter,
  count: number,
): Puzzle[] {
  let pool = getPublicPuzzlesByFilter(category, difficulty);
  if (pool.length === 0 && difficulty !== 'mixed') {
    pool = getPublicPuzzlesByFilter(category, 'mixed');
  }
  if (pool.length === 0) {
    pool = PUBLIC_PUZZLES;
  }

  const seenIds = safeReadStorage<string[]>(
    STORAGE_KEYS.PRACTICE_SEEN,
    [],
    (v): v is string[] => Array.isArray(v),
  );
  const seenSet = new Set(seenIds);

  let unseen = pool.filter((p) => !seenSet.has(p.id));
  let selected: Puzzle[] = [];

  if (unseen.length >= count) {
    selected = shuffleArray(unseen).slice(0, count);
  } else {
    selected = [...shuffleArray(unseen)];
    // Pool exhausted for this slice — reset seen for this pool and fill remainder without duplicates in same session
    const selectedIds = new Set(selected.map((p) => p.id));
    const remainderPool = pool.filter((p) => !selectedIds.has(p.id));
    const needed = Math.min(count - selected.length, remainderPool.length);
    selected = [...selected, ...shuffleArray(remainderPool).slice(0, needed)];
    unseen = [];
  }

  // Update seen list (reset if pool was exhausted)
  const nextSeen =
    unseen.length === 0
      ? selected.map((p) => p.id)
      : Array.from(new Set([...seenIds, ...selected.map((p) => p.id)]));
  safeWriteStorage(STORAGE_KEYS.PRACTICE_SEEN, nextSeen);

  return selected;
}

export function createGameSession(options: {
  mode: GameMode;
  category?: CategorySelection;
  difficulty?: DifficultyFilter;
  now?: number;
}): GameSession {
  const now = options.now ?? Date.now();
  const mode = options.mode;
  const category: CategorySelection = mode === 'daily' ? 'mixed' : (options.category ?? 'mixed');
  const difficulty: DifficultyFilter = mode === 'daily' ? 'mixed' : (options.difficulty ?? 'mixed');

  let puzzles: Puzzle[] = [];
  let dailyDateKey: string | undefined;

  if (mode === 'daily') {
    dailyDateKey = getUtcDateKey(new Date(now));
    puzzles = selectDailyPuzzles(PUBLIC_PUZZLES, dailyDateKey, STANDARD_SESSION_ROUNDS);
  } else if (mode === 'survival') {
    puzzles = selectPracticePuzzles(category, difficulty, PUBLIC_PUZZLES.length);
  } else {
    puzzles = selectPracticePuzzles(category, difficulty, STANDARD_SESSION_ROUNDS);
  }

  const puzzleIds = puzzles.map((p) => p.id);
  const firstRound = puzzleIds.length > 0 ? [createInitialRoundState(puzzleIds[0], now)] : [];

  return {
    sessionId: `sess-${now}-${Math.random().toString(36).slice(2, 7)}`,
    mode,
    category,
    difficulty,
    dailyDateKey,
    puzzleIds,
    currentIndex: 0,
    rounds: firstRound,
    totalScore: 0,
    maxPossibleScore: mode === 'survival' ? puzzleIds.length * 100 : puzzleIds.length * 100,
    currentStreak: 0,
    bestStreakInSession: 0,
    livesRemaining: mode === 'survival' ? SURVIVAL_STARTING_LIVES : undefined,
    startedAt: now,
    status: 'active',
  };
}

export function createInitialPlayerStats(): PlayerStats {
  const emptyCategory = () => ({
    roundsPlayed: 0,
    correctCount: 0,
    totalPoints: 0,
    firstClueSolves: 0,
    totalCluesUsed: 0,
  });

  const categoryStats: Record<PrimaryCategory, ReturnType<typeof emptyCategory>> = {
    cricket: emptyCategory(),
    football: emptyCategory(),
    bollywood: emptyCategory(),
    'general-knowledge': emptyCategory(),
    'brands-pop-culture': emptyCategory(),
  };

  return {
    totalGamesCompleted: 0,
    totalRoundsPlayed: 0,
    totalCorrect: 0,
    totalPointsEarned: 0,
    totalCluesUsed: 0,
    firstClueSolves: 0,
    totalDurationMs: 0,
    currentCorrectStreak: 0,
    bestCorrectStreak: 0,
    dailyStreak: 0,
    bestDailyStreak: 0,
    lastDailyDateKey: null,
    bestScoresByMode: {
      daily: 0,
      practice: 0,
      speed: 0,
      survival: 0,
    },
    categoryStats,
  };
}
