import type {
  AnalyticsEvent,
  AnalyticsEventName,
  CategorySelection,
  PlaytestFeedback,
} from '../../types/game';
import { STORAGE_KEYS, safeReadStorage, safeWriteStorage } from '../../lib/storage';

const MAX_STORED_EVENTS = 1500;

export function loadAnalyticsEvents(): AnalyticsEvent[] {
  return safeReadStorage<AnalyticsEvent[]>(
    STORAGE_KEYS.ANALYTICS,
    [],
    (val): val is AnalyticsEvent[] => Array.isArray(val),
  );
}

export function recordAnalyticsEvent(
  name: AnalyticsEventName,
  payload: Omit<AnalyticsEvent, 'id' | 'name' | 'timestamp'> = {},
): AnalyticsEvent {
  const event: AnalyticsEvent = {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    timestamp: Date.now(),
    ...payload,
  };
  const existing = loadAnalyticsEvents();
  const next = [...existing, event].slice(-MAX_STORED_EVENTS);
  safeWriteStorage(STORAGE_KEYS.ANALYTICS, next);
  return event;
}

export interface ComputedAnalyticsSummary {
  totalGamesStarted: number;
  totalGamesCompleted: number;
  sessionCompletionRate: number;
  totalRoundsCompleted: number;
  correctAnswerRate: number;
  averageCluesRevealed: number;
  firstClueSolveRate: number;
  averageRoundDurationSec: number;
  averageSessionDurationSec: number;
  replayRate: number;
  categoryBreakdown: Array<{ category: CategorySelection; count: number }>;
  hardestPuzzles: Array<{ puzzleId: string; attempts: number; missRate: number }>;
  roundDropOff: Array<{ roundNumber: number; started: number; completed: number }>;
}

export function computeAnalyticsSummary(events: AnalyticsEvent[]): ComputedAnalyticsSummary {
  const gamesStarted = events.filter((e) => e.name === 'game_started');
  const gamesCompleted = events.filter((e) => e.name === 'game_completed');
  const replays = events.filter((e) => e.name === 'replay_started');
  const roundsCompleted = events.filter((e) => e.name === 'round_completed');
  const correctEvents = events.filter((e) => e.name === 'answer_correct');
  const incorrectEvents = events.filter((e) => e.name === 'answer_incorrect');
  const skippedEvents = events.filter((e) => e.name === 'round_skipped');

  const totalAnswers = correctEvents.length + incorrectEvents.length + skippedEvents.length;
  const totalCluesSum = roundsCompleted.reduce((sum, e) => sum + (e.cluesUsed ?? 1), 0);
  const firstClueCount = correctEvents.filter((e) => e.cluesUsed === 1).length;
  const totalRoundDurationMs = roundsCompleted.reduce((sum, e) => sum + (e.durationMs ?? 0), 0);
  const totalSessionDurationMs = gamesCompleted.reduce((sum, e) => sum + (e.durationMs ?? 0), 0);

  const categoryMap = new Map<CategorySelection, number>();
  for (const evt of gamesStarted) {
    if (evt.category) {
      categoryMap.set(evt.category, (categoryMap.get(evt.category) ?? 0) + 1);
    }
  }
  const categoryBreakdown = Array.from(categoryMap.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  // Puzzle difficulty from actual recorded outcomes
  const puzzleStats = new Map<string, { attempts: number; misses: number }>();
  for (const evt of [...correctEvents, ...incorrectEvents, ...skippedEvents]) {
    if (!evt.puzzleId) continue;
    const entry = puzzleStats.get(evt.puzzleId) ?? { attempts: 0, misses: 0 };
    entry.attempts += 1;
    if (evt.name !== 'answer_correct') {
      entry.misses += 1;
    }
    puzzleStats.set(evt.puzzleId, entry);
  }
  const hardestPuzzles = Array.from(puzzleStats.entries())
    .map(([puzzleId, s]) => ({
      puzzleId,
      attempts: s.attempts,
      missRate: s.attempts > 0 ? Math.round((s.misses / s.attempts) * 100) : 0,
    }))
    .sort((a, b) => b.missRate - a.missRate || b.attempts - a.attempts)
    .slice(0, 5);

  // Round-wise drop-off (1..10)
  const roundDropOff = Array.from({ length: 10 }, (_, idx) => {
    const roundNumber = idx + 1;
    const started = events.filter((e) => e.name === 'round_started' && e.roundIndex === idx).length;
    const completed = roundsCompleted.filter((e) => e.roundIndex === idx).length;
    return { roundNumber, started, completed };
  });

  return {
    totalGamesStarted: gamesStarted.length,
    totalGamesCompleted: gamesCompleted.length,
    sessionCompletionRate:
      gamesStarted.length > 0 ? Math.round((gamesCompleted.length / gamesStarted.length) * 100) : 0,
    totalRoundsCompleted: roundsCompleted.length,
    correctAnswerRate:
      totalAnswers > 0 ? Math.round((correctEvents.length / totalAnswers) * 100) : 0,
    averageCluesRevealed:
      roundsCompleted.length > 0 ? Number((totalCluesSum / roundsCompleted.length).toFixed(2)) : 0,
    firstClueSolveRate:
      correctEvents.length > 0 ? Math.round((firstClueCount / correctEvents.length) * 100) : 0,
    averageRoundDurationSec:
      roundsCompleted.length > 0
        ? Number((totalRoundDurationMs / roundsCompleted.length / 1000).toFixed(1))
        : 0,
    averageSessionDurationSec:
      gamesCompleted.length > 0
        ? Number((totalSessionDurationMs / gamesCompleted.length / 1000).toFixed(1))
        : 0,
    replayRate:
      gamesCompleted.length > 0 ? Math.round((replays.length / gamesCompleted.length) * 100) : 0,
    categoryBreakdown,
    hardestPuzzles,
    roundDropOff,
  };
}

export function exportAnalyticsCsv(events: AnalyticsEvent[]): string {
  const headers = ['id', 'name', 'timestamp', 'mode', 'category', 'puzzleId', 'roundIndex', 'cluesUsed', 'pointsEarned', 'durationMs'];
  const rows = events.map((e) =>
    [
      e.id,
      e.name,
      new Date(e.timestamp).toISOString(),
      e.mode ?? '',
      e.category ?? '',
      e.puzzleId ?? '',
      e.roundIndex ?? '',
      e.cluesUsed ?? '',
      e.pointsEarned ?? '',
      e.durationMs ?? '',
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(','),
  );
  return [headers.join(','), ...rows].join('\n');
}

export function loadFeedback(): PlaytestFeedback[] {
  return safeReadStorage<PlaytestFeedback[]>(
    STORAGE_KEYS.FEEDBACK,
    [],
    (val): val is PlaytestFeedback[] => Array.isArray(val),
  );
}

export function saveFeedback(entry: Omit<PlaytestFeedback, 'id' | 'submittedAt'>): PlaytestFeedback {
  const full: PlaytestFeedback = {
    ...entry,
    id: `fb-${Date.now()}`,
    submittedAt: Date.now(),
  };
  const existing = loadFeedback();
  safeWriteStorage(STORAGE_KEYS.FEEDBACK, [full, ...existing]);
  return full;
}
