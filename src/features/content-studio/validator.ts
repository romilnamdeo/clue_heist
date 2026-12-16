import type {
  Difficulty,
  PrimaryCategory,
  PublicationStatus,
  Puzzle,
  VerificationStatus,
} from '../../types/game';
import { normalizeAnswer } from '../game/engine';

export const VALID_CATEGORIES: PrimaryCategory[] = [
  'cricket',
  'football',
  'bollywood',
  'general-knowledge',
  'brands-pop-culture',
];

export const VALID_DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];
export const VALID_VERIFICATION_STATUSES: VerificationStatus[] = ['verified', 'pending', 'flagged'];
export const VALID_PUBLICATION_STATUSES: PublicationStatus[] = ['published', 'draft', 'archived'];

export interface PuzzleValidationIssue {
  puzzleId: string;
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface DatasetValidationResult {
  valid: boolean;
  errors: PuzzleValidationIssue[];
  warnings: PuzzleValidationIssue[];
}

export function validateSinglePuzzle(raw: unknown): PuzzleValidationIssue[] {
  const issues: PuzzleValidationIssue[] = [];
  if (!raw || typeof raw !== 'object') {
    return [{ puzzleId: 'unknown', field: 'root', message: 'Puzzle must be an object.', severity: 'error' }];
  }

  const p = raw as Partial<Puzzle>;
  const id = typeof p.id === 'string' && p.id.trim() ? p.id.trim() : 'missing-id';

  if (typeof p.id !== 'string' || !p.id.trim()) {
    issues.push({ puzzleId: id, field: 'id', message: 'Unique puzzle ID is required.', severity: 'error' });
  }

  if (!p.category || !VALID_CATEGORIES.includes(p.category as PrimaryCategory)) {
    issues.push({
      puzzleId: id,
      field: 'category',
      message: `Invalid category "${String(p.category)}".`,
      severity: 'error',
    });
  }

  if (typeof p.subcategory !== 'string' || !p.subcategory.trim()) {
    issues.push({ puzzleId: id, field: 'subcategory', message: 'Subcategory is required.', severity: 'error' });
  }

  if (typeof p.answer !== 'string' || !p.answer.trim()) {
    issues.push({ puzzleId: id, field: 'answer', message: 'Answer cannot be empty.', severity: 'error' });
  }

  if (!Array.isArray(p.aliases) || p.aliases.length === 0 || p.aliases.some((a) => typeof a !== 'string' || !a.trim())) {
    issues.push({
      puzzleId: id,
      field: 'aliases',
      message: 'At least one non-empty accepted alias is required.',
      severity: 'error',
    });
  }

  if (!Array.isArray(p.clues) || p.clues.length !== 4) {
    issues.push({
      puzzleId: id,
      field: 'clues',
      message: 'Exactly 4 clues are required.',
      severity: 'error',
    });
  } else {
    const emptyIdx = p.clues.findIndex((c) => typeof c !== 'string' || !c.trim());
    if (emptyIdx !== -1) {
      issues.push({
        puzzleId: id,
        field: 'clues',
        message: `Clue ${emptyIdx + 1} is empty.`,
        severity: 'error',
      });
    }
    const normalizedClues = p.clues.map((c) => (typeof c === 'string' ? c.trim().toLowerCase() : ''));
    if (new Set(normalizedClues.filter(Boolean)).size !== normalizedClues.filter(Boolean).length) {
      issues.push({
        puzzleId: id,
        field: 'clues',
        message: 'Repeated or duplicate clues detected within the puzzle.',
        severity: 'error',
      });
    }
  }

  if (!p.difficulty || !VALID_DIFFICULTIES.includes(p.difficulty as Difficulty)) {
    issues.push({
      puzzleId: id,
      field: 'difficulty',
      message: `Invalid difficulty "${String(p.difficulty)}".`,
      severity: 'error',
    });
  }

  if (typeof p.fact !== 'string' || !p.fact.trim()) {
    issues.push({ puzzleId: id, field: 'fact', message: 'Interesting fact is required.', severity: 'error' });
  }

  if (!p.verificationStatus || !VALID_VERIFICATION_STATUSES.includes(p.verificationStatus as VerificationStatus)) {
    issues.push({
      puzzleId: id,
      field: 'verificationStatus',
      message: `Invalid verification status "${String(p.verificationStatus)}".`,
      severity: 'error',
    });
  }

  if (!p.publicationStatus || !VALID_PUBLICATION_STATUSES.includes(p.publicationStatus as PublicationStatus)) {
    issues.push({
      puzzleId: id,
      field: 'publicationStatus',
      message: `Invalid publication status "${String(p.publicationStatus)}".`,
      severity: 'error',
    });
  }

  if (p.publicationStatus === 'published' && p.verificationStatus !== 'verified') {
    issues.push({
      puzzleId: id,
      field: 'publicationStatus',
      message: 'Published puzzles must have verificationStatus set to "verified".',
      severity: 'error',
    });
  }

  if (p.publicationStatus === 'published' && (!Array.isArray(p.sources) || p.sources.length === 0)) {
    issues.push({
      puzzleId: id,
      field: 'sources',
      message: 'Published puzzles should include at least one verification source URL.',
      severity: 'warning',
    });
  }

  return issues;
}

export function validatePuzzleDataset(puzzles: unknown[]): DatasetValidationResult {
  const errors: PuzzleValidationIssue[] = [];
  const warnings: PuzzleValidationIssue[] = [];

  const seenIds = new Set<string>();
  const seenCategoryAnswers = new Map<string, string>();

  puzzles.forEach((raw) => {
    const singleIssues = validateSinglePuzzle(raw);
    singleIssues.forEach((issue) => {
      if (issue.severity === 'error') errors.push(issue);
      else warnings.push(issue);
    });

    if (raw && typeof raw === 'object') {
      const p = raw as Partial<Puzzle>;
      if (typeof p.id === 'string' && p.id.trim()) {
        const cleanId = p.id.trim();
        if (seenIds.has(cleanId)) {
          errors.push({
            puzzleId: cleanId,
            field: 'id',
            message: `Duplicate puzzle ID "${cleanId}".`,
            severity: 'error',
          });
        }
        seenIds.add(cleanId);
      }

      if (typeof p.category === 'string' && typeof p.answer === 'string' && p.answer.trim()) {
        const key = `${p.category}::${normalizeAnswer(p.answer)}`;
        const existingId = seenCategoryAnswers.get(key);
        const currentId = typeof p.id === 'string' ? p.id : 'unknown';
        if (existingId) {
          errors.push({
            puzzleId: currentId,
            field: 'answer',
            message: `Duplicate answer "${p.answer}" in category "${p.category}" (conflicts with ${existingId}).`,
            severity: 'error',
          });
        } else {
          seenCategoryAnswers.set(key, currentId);
        }
      }
    }
  });

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function isPlayablePublicPuzzle(puzzle: Puzzle): boolean {
  return puzzle.publicationStatus === 'published' && puzzle.verificationStatus === 'verified';
}

export function parseImportedPuzzlesJson(jsonText: string): {
  puzzles: Puzzle[];
  validation: DatasetValidationResult;
  parseError?: string;
} {
  try {
    const parsed: unknown = JSON.parse(jsonText);
    const list = Array.isArray(parsed) ? parsed : [parsed];
    const validation = validatePuzzleDataset(list);
    return {
      puzzles: validation.valid ? (list as Puzzle[]) : [],
      validation,
    };
  } catch (err) {
    return {
      puzzles: [],
      validation: { valid: false, errors: [], warnings: [] },
      parseError: err instanceof Error ? err.message : 'Invalid JSON format.',
    };
  }
}
