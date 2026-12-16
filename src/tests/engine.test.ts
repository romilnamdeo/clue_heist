import { describe, expect, it } from 'vitest';
import {
  createInitialRoundState,
  getPotentialPoints,
  isAnswerCorrect,
  normalizeAnswer,
  skipRound,
  submitRoundAnswer,
  timeoutRound,
  unlockNextClue,
} from '../features/game/engine';
import { selectDailyPuzzles } from '../features/daily/dailyUtils';
import { PUBLIC_PUZZLES } from '../data/puzzles';
import type { Puzzle } from '../types/game';

const dhoniPuzzle: Puzzle = {
  id: 'cricket-001',
  category: 'cricket',
  subcategory: 'players',
  answer: 'MS Dhoni',
  aliases: ['M S Dhoni', 'Mahendra Singh Dhoni', 'Dhoni', 'MSD'],
  clues: ['Clue 1', 'Clue 2', 'Clue 3', 'Clue 4'],
  difficulty: 'easy',
  fact: 'Test fact',
  tags: ['cricket'],
  sources: ['https://example.com'],
  verificationStatus: 'verified',
  publicationStatus: 'published',
  version: 1,
};

const pelePuzzle: Puzzle = {
  ...dhoniPuzzle,
  id: 'football-004',
  category: 'football',
  answer: 'Pele',
  aliases: ['Pelé', 'Edson Arantes do Nascimento'],
};

describe('CLUE HEIST Game Engine', () => {
  it('calculates potential points across all 4 clues', () => {
    expect(getPotentialPoints(1)).toBe(100);
    expect(getPotentialPoints(2)).toBe(75);
    expect(getPotentialPoints(3)).toBe(50);
    expect(getPotentialPoints(4)).toBe(25);
  });

  it('normalizes capitalization, punctuation, unicode and whitespace', () => {
    expect(normalizeAnswer('  M.S.   Dhoni! ')).toBe('m s dhoni');
    expect(normalizeAnswer('Pelé')).toBe('pele');
    expect(normalizeAnswer("McDonald's")).toBe('mcdonalds');
  });

  it('validates explicit aliases strictly without overly permissive fuzzy matching', () => {
    expect(isAnswerCorrect('ms dhoni', dhoniPuzzle)).toBe(true);
    expect(isAnswerCorrect('M.S. Dhoni', dhoniPuzzle)).toBe(true);
    expect(isAnswerCorrect('MSD', dhoniPuzzle)).toBe(true);
    expect(isAnswerCorrect('Pelé', pelePuzzle)).toBe(true);
    expect(isAnswerCorrect('pele', pelePuzzle)).toBe(true);
    expect(isAnswerCorrect('Virat Kohli', dhoniPuzzle)).toBe(false);
    expect(isAnswerCorrect('Dhon', dhoniPuzzle)).toBe(false);
    expect(isAnswerCorrect('   ', dhoniPuzzle)).toBe(false);
  });

  it('awards 75 points when answered correctly after clue 2', () => {
    let round = createInitialRoundState(dhoniPuzzle.id, 1000);
    expect(round.cluesRevealed).toBe(1);
    round = unlockNextClue(round);
    expect(round.cluesRevealed).toBe(2);
    round = submitRoundAnswer(round, dhoniPuzzle, 'MSD', 3500);
    expect(round.outcome).toBe('correct');
    expect(round.pointsEarned).toBe(75);
    expect(round.durationMs).toBe(2500);
  });

  it('prevents duplicate submissions and clue unlocks after resolution', () => {
    let round = createInitialRoundState(dhoniPuzzle.id, 1000);
    round = submitRoundAnswer(round, dhoniPuzzle, 'Wrong Answer', 2000);
    expect(round.outcome).toBe('incorrect');
    expect(round.pointsEarned).toBe(0);

    const retry = submitRoundAnswer(round, dhoniPuzzle, 'MS Dhoni', 3000);
    expect(retry).toEqual(round);

    const unlockAfter = unlockNextClue(round);
    expect(unlockAfter.cluesRevealed).toBe(1);
  });

  it('handles skip and timeout with 0 points', () => {
    const r1 = skipRound(createInitialRoundState(dhoniPuzzle.id, 1000), 2000);
    expect(r1.outcome).toBe('skipped');
    expect(r1.pointsEarned).toBe(0);

    const r2 = timeoutRound(createInitialRoundState(dhoniPuzzle.id, 1000), 31000);
    expect(r2.outcome).toBe('timeout');
    expect(r2.pointsEarned).toBe(0);
  });

  it('selects daily puzzles deterministically for a given UTC date', () => {
    const day1RunA = selectDailyPuzzles(PUBLIC_PUZZLES, '2026-12-16', 10);
    const day1RunB = selectDailyPuzzles([...PUBLIC_PUZZLES].reverse(), '2026-12-16', 10);
    const day2 = selectDailyPuzzles(PUBLIC_PUZZLES, '2026-12-17', 10);

    expect(day1RunA).toHaveLength(10);
    expect(day1RunA.map((p) => p.id)).toEqual(day1RunB.map((p) => p.id));
    expect(day1RunA.map((p) => p.id)).not.toEqual(day2.map((p) => p.id));
  });
});
