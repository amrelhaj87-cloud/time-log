import { TagCode } from '../types';
import { formatMins, progressPct } from './focusTasks';

export type PomodoroMode = 'focus' | 'break';

export const PRESET_DURATIONS: Record<PomodoroMode, number[]> = {
  focus: [25, 45, 60],
  break: [5, 15, 25]
};

export const POMO_TAG_KEYS: TagCode[] = ['E', 'V', 'R', 'S', 'SC'];

/** Suggested break minutes after a focus block (15m every 4th session, otherwise 5m). */
export function getSuggestedBreakMinutes(sessionCount: number): number {
  return sessionCount % 4 === 0 ? 15 : 5;
}

/** Next session number in the 1..4 Pomodoro cycle. */
export function getNextSessionCount(sessionCount: number): number {
  return sessionCount >= 4 ? 1 : sessionCount + 1;
}

/** Parses custom duration input (1..240 minutes) or returns null when invalid. */
export function parseCustomDurationMinutes(raw: string): number | null {
  const parsed = parseInt(raw.trim(), 10);
  if (Number.isNaN(parsed) || parsed < 1 || parsed > 240) return null;
  return parsed;
}

/** Formats remaining seconds as zero-padded MM:SS. */
export function formatCountdown(timeLeftSeconds: number): string {
  const clamped = Math.max(0, Math.floor(timeLeftSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/** Gently softens ambient audio volume on resume so sound doesn't start abruptly. */
export function softenResumeVolume(currentVol: number): number {
  return Math.max(0.15, Math.min(0.4, currentVol > 0.4 ? currentVol - 0.15 : currentVol));
}

/** Builds the localized summary line showing added/total time on a linked task (#48). */
export function formatLinkedTaskProgressLine(
  linkedTask: { spentMins?: number; estimateMins?: number },
  addedMins: number,
  lang: 'ar' | 'en'
): string {
  const after = (linkedTask.spentMins ?? 0) + addedMins;
  const pct = progressPct(after, linkedTask.estimateMins);
  const add = formatMins(addedMins, lang);
  const total = formatMins(after, lang);
  if (lang === 'ar') {
    const est = linkedTask.estimateMins ? ` من ${formatMins(linkedTask.estimateMins, 'ar')}` : '';
    return `⏱ +${add} — المجموع ${total}${est}${pct !== null ? ` (${pct}%)` : ''}`;
  }
  const est = linkedTask.estimateMins ? ` of ${formatMins(linkedTask.estimateMins, 'en')}` : '';
  return `⏱ +${add} — total ${total}${est}${pct !== null ? ` (${pct}%)` : ''}`;
}
