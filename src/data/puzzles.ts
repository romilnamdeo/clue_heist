import rawPuzzles from './puzzles.json';
import type { CategorySelection, DifficultyFilter, Puzzle } from '../types/game';
import { isPlayablePublicPuzzle } from '../features/content-studio/validator';

export const ALL_PUZZLES: Puzzle[] = rawPuzzles as Puzzle[];

export const PUBLIC_PUZZLES: Puzzle[] = ALL_PUZZLES.filter(isPlayablePublicPuzzle);

export const PENDING_OR_DRAFT_PUZZLES: Puzzle[] = ALL_PUZZLES.filter(
  (p) => !isPlayablePublicPuzzle(p),
);

export function getPuzzleById(id: string, customPool?: Puzzle[]): Puzzle | undefined {
  const pool = customPool ?? ALL_PUZZLES;
  return pool.find((p) => p.id === id);
}

export function getPublicPuzzlesByFilter(
  category: CategorySelection,
  difficulty: DifficultyFilter = 'mixed',
): Puzzle[] {
  return PUBLIC_PUZZLES.filter((p) => {
    const catMatch = category === 'mixed' || p.category === category;
    const diffMatch = difficulty === 'mixed' || p.difficulty === difficulty;
    return catMatch && diffMatch;
  });
}
