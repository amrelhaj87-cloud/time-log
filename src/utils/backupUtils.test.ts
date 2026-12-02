import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  validateBackupSchema,
  isLegacyWeekBackup,
  migrateBackupIfNeeded,
  recordLastBackupTimestamp,
  getLastBackupTimestamp,
  formatLastBackupStatus,
  CURRENT_SCHEMA_VERSION,
  type FullBackup
} from './backupUtils';

const validBackup: FullBackup = {
  appVersion: 'v5.0',
  exportedAt: new Date().toISOString(),
  schemaVersion: CURRENT_SCHEMA_VERSION,
  weeks: {},
  todoInbox: [],
  preferences: {
    tagTargets: { E: 6, V: 2, R: 3, S: 2, SC: 2 },
    sleepSettings: null,
    sleepExceptionDays: {},
    weekStartDay: 'saturday',
    themeMode: 'light',
    lang: 'ar',
    birthDate: '',
    ageDisplayOpt: 'none',
    isDetailedView: false,
    showStreakBadge: true,
    showAgeBadge: false,
    showFocusModeButton: false,
    showGoldenGoal: true,
    showPriorityMatrix: true,
    showTodoInbox: true,
    morningNudgeEnabled: false
  }
};

describe('backupUtils', () => {
  it('validates a well-formed full backup', () => {
    expect(validateBackupSchema(validBackup)).toBe(true);
  });

  it('rejects malformed or legacy payloads as full backups', () => {
    expect(validateBackupSchema({ days: {} })).toBe(false);
    expect(validateBackupSchema(null)).toBe(false);
    expect(validateBackupSchema({ ...validBackup, todoInbox: 'nope' })).toBe(false);
  });

  it('detects legacy single-week backups', () => {
    expect(isLegacyWeekBackup({ days: {} })).toBe(true);
    expect(isLegacyWeekBackup(validBackup)).toBe(false);
    expect(isLegacyWeekBackup(null)).toBe(false);
  });

  it('migrateBackupIfNeeded preserves the schema version', () => {
    expect(migrateBackupIfNeeded(validBackup).schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
  });

  describe('last backup timestamp status', () => {
    beforeEach(() => {
      const map = new Map<string, string>();
      vi.stubGlobal('localStorage', {
        getItem: (k: string) => map.get(k) ?? null,
        setItem: (k: string, v: string) => void map.set(k, v),
        removeItem: (k: string) => void map.delete(k)
      });
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it('records and reads per-user backup timestamps independently', () => {
      expect(getLastBackupTimestamp(null)).toBeNull();
      recordLastBackupTimestamp(null, 1_700_000_000_000);
      expect(getLastBackupTimestamp(null)).toBe(1_700_000_000_000);
      expect(getLastBackupTimestamp('user_1')).toBeNull();
    });

    it('formats today, recent, and stale backup statuses cleanly', () => {
      const now = 1_700_000_000_000;
      expect(formatLastBackupStatus(null, 'ar', now)).toEqual({
        text: 'لم تحفظ نسخة احتياطية على جهازك بعد',
        isStale: true
      });
      expect(formatLastBackupStatus(now - 3600_000, 'ar', now)).toEqual({
        text: 'آخر نسخة احتياطية على جهازك: اليوم ✓',
        isStale: false
      });
      expect(formatLastBackupStatus(now - 5 * 86_400_000, 'ar', now)).toEqual({
        text: 'آخر نسخة احتياطية على جهازك: قبل 5 أيام',
        isStale: false
      });
      expect(formatLastBackupStatus(now - 20 * 86_400_000, 'en', now)).toEqual({
        text: 'Last local backup on this device: 20 days ago',
        isStale: true
      });
    });
  });
});
