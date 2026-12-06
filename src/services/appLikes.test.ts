import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  LIKES_STORAGE_KEY,
  formatLikeCount,
  hasLikedAppLocally,
  incrementAppLikesCount,
  markAppLikedLocally
} from './appLikes';

vi.mock('./firebase', () => ({
  db: null,
  doc: vi.fn(),
  getDoc: vi.fn(),
  loadFirebase: vi.fn().mockResolvedValue(undefined)
}));

describe('appLikes helpers', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, String(v));
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
      clear: () => {
        store.clear();
      },
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      get length() {
        return store.size;
      }
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('tracks local liked state via localStorage', () => {
    expect(hasLikedAppLocally()).toBe(false);
    markAppLikedLocally();
    expect(localStorage.getItem(LIKES_STORAGE_KEY)).toBe('1');
    expect(hasLikedAppLocally()).toBe(true);
  });

  it('does not mark localStorage when Firestore is unavailable', async () => {
    expect(hasLikedAppLocally()).toBe(false);
    const res = await incrementAppLikesCount();
    expect(res).toBeNull();
    expect(hasLikedAppLocally()).toBe(false);
  });

  it('formats like counts concisely for ar and en', () => {
    expect(formatLikeCount(0, 'ar')).toBe('0');
    expect(formatLikeCount(42, 'en')).toBe('42');
    expect(formatLikeCount(999, 'ar')).toBe('999');
    expect(formatLikeCount(1000, 'ar')).toBe('1K');
    expect(formatLikeCount(1250, 'en')).toBe('1.3K');
    expect(formatLikeCount(-3, 'ar')).toBe('0');
    expect(formatLikeCount(Number.NaN, 'en')).toBe('0');
  });
});
