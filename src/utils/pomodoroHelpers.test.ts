import { describe, it, expect } from 'vitest';
import {
  formatCountdown,
  formatLinkedTaskProgressLine,
  getNextSessionCount,
  getSuggestedBreakMinutes,
  parseCustomDurationMinutes,
  softenResumeVolume
} from './pomodoroHelpers';

describe('pomodoroHelpers', () => {
  it('suggests 5m break for sessions 1-3 and 15m on every 4th session', () => {
    expect(getSuggestedBreakMinutes(1)).toBe(5);
    expect(getSuggestedBreakMinutes(2)).toBe(5);
    expect(getSuggestedBreakMinutes(3)).toBe(5);
    expect(getSuggestedBreakMinutes(4)).toBe(15);
  });

  it('cycles session count from 1..4 and wraps back to 1', () => {
    expect(getNextSessionCount(1)).toBe(2);
    expect(getNextSessionCount(3)).toBe(4);
    expect(getNextSessionCount(4)).toBe(1);
  });

  it('validates custom duration minutes within 1..240', () => {
    expect(parseCustomDurationMinutes('30')).toBe(30);
    expect(parseCustomDurationMinutes(' 240 ')).toBe(240);
    expect(parseCustomDurationMinutes('0')).toBeNull();
    expect(parseCustomDurationMinutes('241')).toBeNull();
    expect(parseCustomDurationMinutes('abc')).toBeNull();
  });

  it('formats countdown seconds as MM:SS', () => {
    expect(formatCountdown(1500)).toBe('25:00');
    expect(formatCountdown(65)).toBe('01:05');
    expect(formatCountdown(-5)).toBe('00:00');
  });

  it('softens loud ambient volume on resume and clamps between 0.15 and 0.4', () => {
    expect(softenResumeVolume(0.8)).toBe(0.4);
    expect(softenResumeVolume(0.5)).toBeCloseTo(0.35);
    expect(softenResumeVolume(0.3)).toBe(0.3);
    expect(softenResumeVolume(0.05)).toBe(0.15);
  });

  it('formats linked task progress line in Arabic and English', () => {
    const arLine = formatLinkedTaskProgressLine({ spentMins: 15, estimateMins: 60 }, 30, 'ar');
    expect(arLine).toContain('45');
    expect(arLine).toContain('(75%)');

    const enNoEst = formatLinkedTaskProgressLine({ spentMins: 10 }, 20, 'en');
    expect(enNoEst).toContain('total 30m');
    expect(enNoEst).not.toContain('%');
  });
});
