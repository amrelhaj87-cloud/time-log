import { describe, it, expect } from 'vitest';
import {
  HOUR_SELECT_OPTIONS,
  clampTagTargetHours,
  computeSleepAndActiveHours
} from './settingsHelpers';

describe('settingsHelpers', () => {
  it('provides 24 zero-padded hour select options from 00:00 to 23:00', () => {
    expect(HOUR_SELECT_OPTIONS).toHaveLength(24);
    expect(HOUR_SELECT_OPTIONS[0]).toEqual({ value: 0, label: '00:00' });
    expect(HOUR_SELECT_OPTIONS[23]).toEqual({ value: 23, label: '23:00' });
  });

  it('computes overnight and same-day sleep/active hours accurately', () => {
    expect(
      computeSleepAndActiveHours({ enabled: true, start: 23, end: 7, onboarded: true })
    ).toEqual({ sleepHours: 8, activeHours: 16 });

    expect(
      computeSleepAndActiveHours({ enabled: false, start: 23, end: 7, onboarded: true })
    ).toEqual({ sleepHours: 0, activeHours: 24 });
  });

  it('clamps tag target hours between 0 and 16', () => {
    expect(clampTagTargetHours('6')).toBe(6);
    expect(clampTagTargetHours('-3')).toBe(0);
    expect(clampTagTargetHours('25')).toBe(16);
    expect(clampTagTargetHours('')).toBe(0);
  });
});
