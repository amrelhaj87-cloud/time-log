import { SleepSettings } from '../types';

export const HOUR_SELECT_OPTIONS: ReadonlyArray<{ value: number; label: string }> = Array.from(
  { length: 24 },
  (_, i) => ({
    value: i,
    label: `${String(i).padStart(2, '0')}:00`
  })
);

/** Computes sleep hours and remaining active wake hours from sleep settings. */
export function computeSleepAndActiveHours(sleepSettings: SleepSettings): {
  sleepHours: number;
  activeHours: number;
} {
  const sleepHours = sleepSettings.enabled
    ? (sleepSettings.end - sleepSettings.start + 24) % 24 || 0
    : 0;
  return {
    sleepHours,
    activeHours: 24 - sleepHours
  };
}

/** Clamps a user-entered daily target quota for a tag to 0..16 hours. */
export function clampTagTargetHours(rawValue: string): number {
  return Math.max(0, Math.min(16, parseInt(rawValue, 10) || 0));
}
