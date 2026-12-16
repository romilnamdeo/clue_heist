import { describe, expect, it } from 'vitest';
import {
  ALL_PUZZLES,
  PENDING_OR_DRAFT_PUZZLES,
  PUBLIC_PUZZLES,
} from '../data/puzzles';
import {
  parseImportedPuzzlesJson,
  validatePuzzleDataset,
} from '../features/content-studio/validator';

describe('CLUE HEIST Content Engine', () => {
  it('ships with at least 50 verified published puzzles and excludes drafts from public pool', () => {
    expect(PUBLIC_PUZZLES.length).toBeGreaterThanOrEqual(50);
    expect(PENDING_OR_DRAFT_PUZZLES.length).toBeGreaterThan(0);
    expect(
      PUBLIC_PUZZLES.every(
        (p) => p.publicationStatus === 'published' && p.verificationStatus === 'verified',
      ),
    ).toBe(true);
    expect(ALL_PUZZLES.length).toBe(PUBLIC_PUZZLES.length + PENDING_OR_DRAFT_PUZZLES.length);
  });

  it('passes full dataset validation with zero errors', () => {
    const result = validatePuzzleDataset(ALL_PUZZLES);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('detects duplicate IDs, duplicate category answers, invalid clue counts, and bad states', () => {
    const invalidDataset = [
      {
        id: 'dup-1',
        category: 'cricket',
        subcategory: 'players',
        answer: 'Test Player',
        aliases: ['TP'],
        clues: ['C1', 'C2', 'C3'], // invalid clue count (3 instead of 4)
        difficulty: 'easy',
        fact: 'Fact',
        tags: [],
        sources: [],
        verificationStatus: 'pending',
        publicationStatus: 'published', // invalid: published while pending
        version: 1,
      },
      {
        id: 'dup-1', // duplicate ID
        category: 'invalid-cat', // invalid category
        subcategory: 'players',
        answer: 'Another',
        aliases: [], // missing aliases
        clues: ['Same', 'Same', 'C3', 'C4'], // repeated clue
        difficulty: 'extreme', // invalid difficulty
        fact: '',
        tags: [],
        sources: [],
        verificationStatus: 'verified',
        publicationStatus: 'draft',
        version: 1,
      },
    ];

    const res = validatePuzzleDataset(invalidDataset);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.field === 'clues')).toBe(true);
    expect(res.errors.some((e) => e.field === 'id' && e.message.includes('Duplicate'))).toBe(true);
    expect(res.errors.some((e) => e.field === 'category')).toBe(true);
    expect(res.errors.some((e) => e.field === 'difficulty')).toBe(true);
    expect(res.errors.some((e) => e.field === 'publicationStatus')).toBe(true);
  });

  it('validates imported JSON safely', () => {
    const bad = parseImportedPuzzlesJson('{ not valid json');
    expect(bad.parseError).toBeDefined();
    expect(bad.puzzles).toHaveLength(0);
  });
});
