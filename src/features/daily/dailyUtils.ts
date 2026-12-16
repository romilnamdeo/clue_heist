import type { DailyCompletionRecord, Puzzle } from '../../types/game';

/**
 * Daily Heist uses UTC (Coordinated Universal Time) for all players worldwide
 * so every player receives the exact same 10-puzzle challenge on any given UTC date.
 */
export const DAILY_TIMEZONE_LABEL = 'UTC';

export function getUtcDateKey(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getPreviousUtcDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() - 1);
  return getUtcDateKey(dt);
}

/**
 * Deterministic string hash (FNV-1a 32-bit)
 */
export function hashString(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Mulberry32 deterministic PRNG
 */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministically selects `count` puzzles for a given UTC dateKey.
 * Sorting by puzzle.id first ensures dataset order independence.
 */
export function selectDailyPuzzles(
  publishedPuzzles: Puzzle[],
  dateKey: string,
  count = 10,
): Puzzle[] {
  if (publishedPuzzles.length === 0) return [];
  const sorted = [...publishedPuzzles].sort((a, b) => a.id.localeCompare(b.id));
  const seed = hashString(`clue-heist-daily-${dateKey}`);
  const rng = createSeededRng(seed);

  // Fisher-Yates shuffle with deterministic PRNG
  for (let i = sorted.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const temp = sorted[i];
    sorted[i] = sorted[j];
    sorted[j] = temp;
  }

  return sorted.slice(0, Math.min(count, sorted.length));
}

export function computeDailyStreak(
  history: Record<string, DailyCompletionRecord>,
  referenceDateKey: string = getUtcDateKey(),
): number {
  let streak = 0;
  let cursor = history[referenceDateKey]
    ? referenceDateKey
    : getPreviousUtcDateKey(referenceDateKey);

  while (history[cursor]) {
    streak += 1;
    cursor = getPreviousUtcDateKey(cursor);
  }
  return streak;
}
