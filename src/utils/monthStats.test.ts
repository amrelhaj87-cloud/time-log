import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { collectUserMergedDays, shiftYearMonth } from './monthStats';
import { emptyDay } from './dateUtils';

describe('monthStats', () => {
  beforeEach(() => {
    const map = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      get length() {
        return map.size;
      },
      key: (i: number) => Array.from(map.keys())[i] ?? null,
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
      removeItem: (k: string) => void map.delete(k),
      clear: () => map.clear()
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shifts year and month cleanly across year boundaries', () => {
    expect(shiftYearMonth(2026, 0, -1)).toEqual({ year: 2025, month: 11, daysInMonth: 31 });
    expect(shiftYearMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0, daysInMonth: 31 });
    expect(shiftYearMonth(2024, 1, 0)).toEqual({ year: 2024, month: 1, daysInMonth: 29 });
  });

  it('isolates current user weeks from guest or other user weeks in localStorage', () => {
    const userDay = emptyDay();
    userDay.hours['9am'] = { text: 'عمل المستخدم', tag: 'E' };

    const guestDay = emptyDay();
    guestDay.hours['9am'] = { text: 'نشاط ضيف', tag: 'R' };

    localStorage.setItem(
      'time_log_week_userA_2026-11-30',
      JSON.stringify({ days: { '2026-12-01': userDay } })
    );
    localStorage.setItem(
      'time_log_week_guest_2026-11-30',
      JSON.stringify({ days: { '2026-12-02': guestDay } })
    );

    const userMerged = collectUserMergedDays('userA', { days: {} });
    expect(userMerged['2026-12-01']?.hours['9am']?.text).toBe('عمل المستخدم');
    expect(userMerged['2026-12-02']).toBeUndefined();

    const guestMerged = collectUserMergedDays(null, { days: {} });
    expect(guestMerged['2026-12-02']?.hours['9am']?.text).toBe('نشاط ضيف');
    expect(guestMerged['2026-12-01']).toBeUndefined();
  });
});
