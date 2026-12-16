import { describe, expect, it } from 'vitest';
import {
  STORAGE_KEYS,
  clearAllClueHeistStorage,
  safeReadStorage,
  safeWriteStorage,
} from '../lib/storage';

describe('CLUE HEIST Persistence', () => {
  it('recovers gracefully from corrupted LocalStorage JSON', () => {
    window.localStorage.setItem(STORAGE_KEYS.STATS, '{corrupted_json');
    const fallback = { totalGamesCompleted: 0 };
    const result = safeReadStorage(STORAGE_KEYS.STATS, fallback);
    expect(result).toEqual(fallback);
    expect(window.localStorage.getItem(STORAGE_KEYS.STATS)).toBeNull();
  });

  it('persists and clears versioned storage keys cleanly', () => {
    safeWriteStorage(STORAGE_KEYS.PREFERENCES, {
      soundEnabled: false,
      reducedMotion: true,
      hasSeenQuickTip: true,
    });
    const loaded = safeReadStorage(STORAGE_KEYS.PREFERENCES, {
      soundEnabled: true,
      reducedMotion: false,
      hasSeenQuickTip: false,
    });
    expect(loaded.soundEnabled).toBe(false);
    expect(loaded.reducedMotion).toBe(true);

    clearAllClueHeistStorage();
    expect(window.localStorage.getItem(STORAGE_KEYS.PREFERENCES)).toBeNull();
  });
});
