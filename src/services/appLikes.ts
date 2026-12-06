import { db, doc, getDoc, loadFirebase } from './firebase';

export const LIKES_STORAGE_KEY = 'time_log_app_liked_v1';
export const PUBLIC_LIKES_PATH = ['artifacts', 'time-log-app', 'public', 'likes'] as const;

/** Whether this browser has already liked the app. */
export function hasLikedAppLocally(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(LIKES_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

/** Marks the app as liked on this browser so accidental repeat clicks are avoided. */
export function markAppLikedLocally(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LIKES_STORAGE_KEY, '1');
    }
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

/** Formats like counts concisely (integer up to 999, e.g. 1.2K above). */
export function formatLikeCount(count: number, lang: 'ar' | 'en' = 'ar'): string {
  const safe = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  if (safe >= 1000) {
    const compact = `${(safe / 1000).toFixed(1).replace(/\.0$/, '')}K`;
    return lang === 'ar' ? compact : compact;
  }
  return String(safe);
}

/** Reads the public like counter from Firestore (returns 0 if missing, or null on error). */
export async function fetchAppLikesCount(): Promise<number | null> {
  try {
    await loadFirebase();
    if (!db) return null;
    const likesRef = doc(db, ...PUBLIC_LIKES_PATH);
    const snap = await getDoc(likesRef);
    if (!snap.exists()) return 0;
    const raw = snap.data()?.count;
    return typeof raw === 'number' && Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 0;
  } catch {
    return null;
  }
}

/**
 * Increments the public like counter atomically by +1 via Firestore transaction
 * (`count: 1` on initial create, `current + 1` on update), protected by rules & App Check.
 */
export async function incrementAppLikesCount(): Promise<number | null> {
  try {
    await loadFirebase();
    if (!db) {
      markAppLikedLocally();
      return null;
    }
    const { runTransaction } = await import('firebase/firestore');
    const likesRef = doc(db, ...PUBLIC_LIKES_PATH);
    const newCount = await runTransaction(db, async (tx) => {
      const snap = await tx.get(likesRef);
      const updatedAt = new Date().toISOString();
      if (!snap.exists()) {
        tx.set(likesRef, { count: 1, updatedAt });
        return 1;
      }
      const raw = snap.data()?.count;
      const current = typeof raw === 'number' && Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 0;
      const next = current + 1;
      tx.update(likesRef, { count: next, updatedAt });
      return next;
    });
    markAppLikedLocally();
    return newCount;
  } catch {
    markAppLikedLocally();
    return null;
  }
}
