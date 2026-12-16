/**
 * Versioned LocalStorage persistence with graceful recovery for corrupted data.
 */
export const STORAGE_VERSION = 'v1';

export const STORAGE_KEYS = {
  PREFERENCES: `clue_heist_${STORAGE_VERSION}_preferences`,
  ACTIVE_SESSION: `clue_heist_${STORAGE_VERSION}_active_session`,
  DAILY_HISTORY: `clue_heist_${STORAGE_VERSION}_daily_history`,
  STATS: `clue_heist_${STORAGE_VERSION}_stats`,
  ACHIEVEMENTS: `clue_heist_${STORAGE_VERSION}_achievements`,
  ANALYTICS: `clue_heist_${STORAGE_VERSION}_analytics`,
  FEEDBACK: `clue_heist_${STORAGE_VERSION}_feedback`,
  STUDIO_DRAFTS: `clue_heist_${STORAGE_VERSION}_studio_drafts`,
  PRACTICE_SEEN: `clue_heist_${STORAGE_VERSION}_practice_seen`,
} as const;

export function safeReadStorage<T>(
  key: string,
  fallback: T,
  validator?: (value: unknown) => value is T,
): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }
    const parsed: unknown = JSON.parse(raw);
    if (validator && !validator(parsed)) {
      window.localStorage.removeItem(key);
      return fallback;
    }
    return parsed as T;
  } catch {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage access errors
    }
    return fallback;
  }
}

export function safeWriteStorage<T>(key: string, value: T): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function clearAllClueHeistStorage(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    Object.values(STORAGE_KEYS).forEach((key) => {
      window.localStorage.removeItem(key);
    });
  } catch {
    // Ignore storage access errors
  }
}
