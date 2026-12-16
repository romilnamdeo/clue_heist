import type { Puzzle, RoundState } from '../../types/game';

export const CLUE_POINTS: Record<1 | 2 | 3 | 4, number> = {
  1: 100,
  2: 75,
  3: 50,
  4: 25,
};

export const CLUE_COST = 25;
export const STANDARD_SESSION_ROUNDS = 10;
export const SPEED_MODE_SECONDS = 30;
export const SURVIVAL_STARTING_LIVES = 3;

export function getPotentialPoints(cluesRevealed: 1 | 2 | 3 | 4): number {
  return CLUE_POINTS[cluesRevealed];
}

/**
 * Normalizes user input and aliases for:
 * - Unicode diacritics (e.g. Pelé -> pele, Beyoncé -> beyonce)
 * - Capitalization
 * - Apostrophes/backticks (e.g. McDonald's -> mcdonalds)
 * - Punctuation and extra whitespace
 */
export function normalizeAnswer(raw: string): string {
  return raw
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Validates an answer strictly against the canonical answer and explicit aliases.
 * Rejects empty strings and avoids overly permissive fuzzy matching.
 */
export function isAnswerCorrect(rawInput: string, puzzle: Puzzle): boolean {
  const normalizedInput = normalizeAnswer(rawInput);
  if (!normalizedInput) {
    return false;
  }

  const accepted = [puzzle.answer, ...puzzle.aliases]
    .map(normalizeAnswer)
    .filter((val) => val.length > 0);

  return accepted.includes(normalizedInput);
}

export function createInitialRoundState(puzzleId: string, now: number = Date.now()): RoundState {
  return {
    puzzleId,
    cluesRevealed: 1,
    outcome: 'pending',
    pointsEarned: 0,
    startedAt: now,
    durationMs: 0,
  };
}

/**
 * Irreversibly reveals the next clue (up to 4) while the round is still pending.
 */
export function unlockNextClue(round: RoundState): RoundState {
  if (round.outcome !== 'pending' || round.cluesRevealed >= 4) {
    return round;
  }
  const nextCount = (round.cluesRevealed + 1) as 1 | 2 | 3 | 4;
  return {
    ...round,
    cluesRevealed: nextCount,
  };
}

/**
 * Submits a final answer for a pending round.
 * Idempotent: if the round is already resolved, returns the existing round unchanged.
 */
export function submitRoundAnswer(
  round: RoundState,
  puzzle: Puzzle,
  rawAnswer: string,
  now: number = Date.now(),
): RoundState {
  if (round.outcome !== 'pending') {
    return round;
  }

  const trimmed = rawAnswer.trim();
  if (!trimmed) {
    return round;
  }

  const correct = isAnswerCorrect(trimmed, puzzle);
  const pointsEarned = correct ? getPotentialPoints(round.cluesRevealed) : 0;

  return {
    ...round,
    outcome: correct ? 'correct' : 'incorrect',
    submittedAnswer: trimmed,
    pointsEarned,
    completedAt: now,
    durationMs: Math.max(0, now - round.startedAt),
  };
}

/**
 * Skips a pending round for 0 points.
 */
export function skipRound(round: RoundState, now: number = Date.now()): RoundState {
  if (round.outcome !== 'pending') {
    return round;
  }
  return {
    ...round,
    outcome: 'skipped',
    pointsEarned: 0,
    completedAt: now,
    durationMs: Math.max(0, now - round.startedAt),
  };
}

/**
 * Marks a pending round as timed out (Speed Heist) for 0 points.
 */
export function timeoutRound(round: RoundState, now: number = Date.now()): RoundState {
  if (round.outcome !== 'pending') {
    return round;
  }
  return {
    ...round,
    outcome: 'timeout',
    pointsEarned: 0,
    completedAt: now,
    durationMs: Math.max(0, now - round.startedAt),
  };
}
