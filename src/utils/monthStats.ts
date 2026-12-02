import { DayData, WeekData } from '../types';

/** Shifts a (year, month) pair by `offsetMonths` (negative = past, positive = future). */
export function shiftYearMonth(
  baseYear: number,
  baseMonth: number,
  offsetMonths: number
): { year: number; month: number; daysInMonth: number } {
  const shifted = new Date(baseYear, baseMonth + offsetMonths, 1);
  const year = shifted.getFullYear();
  const month = shifted.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  return { year, month, daysInMonth };
}

/**
 * Collects all logged days belonging ONLY to the active user (`uid` or `'guest'`),
 * giving precedence to in-memory `currentWeekData` over cached localStorage weeks.
 */
export function collectUserMergedDays(
  uid: string | null,
  currentWeekData: WeekData
): Record<string, DayData> {
  const mergedDays: Record<string, DayData> = {};

  if (currentWeekData?.days) {
    for (const [ds, dData] of Object.entries(currentWeekData.days)) {
      if (dData) mergedDays[ds] = dData;
    }
  }

  if (typeof localStorage === 'undefined') return mergedDays;

  const prefix = `time_log_week_${uid ?? 'guest'}_`;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key || !key.startsWith(prefix)) continue;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed: WeekData = JSON.parse(raw);
      if (parsed?.days && typeof parsed.days === 'object') {
        for (const [ds, dData] of Object.entries(parsed.days)) {
          if (dData && !mergedDays[ds]) {
            mergedDays[ds] = dData;
          }
        }
      }
    } catch {
      // Ignore malformed cached entries
    }
  }

  return mergedDays;
}
