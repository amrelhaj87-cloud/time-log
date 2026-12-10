import { HOUR_PERIODS } from '../constants/config';

export interface ResolvedHourTarget {
  hourKey: string;
  periodId: string;
}

/**
 * Resolves the target hour key and its owning period ID.
 * When the current hour falls inside an active sleep block (so it is folded
 * away on the page), falls back to the last visible hour in `visibleHoursList`
 * (typically `10pm` in `'evening'`) so guests always see ready inputs.
 */
export function resolveTargetHourAndPeriod(
  requestedKey: string,
  visibleHoursList: string[],
  sleepHourKeys: string[],
  showSleepBlock: boolean
): ResolvedHourTarget {
  const isSleepingHour = showSleepBlock && sleepHourKeys.includes(requestedKey);
  const hourKey =
    isSleepingHour && visibleHoursList.length > 0
      ? visibleHoursList[visibleHoursList.length - 1]
      : requestedKey;

  const matchedPeriod = HOUR_PERIODS.find((p) => p.keys.includes(hourKey));
  const periodId = matchedPeriod?.id || (visibleHoursList.length > 0 ? 'evening' : 'morning');

  return { hourKey, periodId };
}

export interface WelcomeVisibilityInput {
  isToday: boolean;
  isSignedIn: boolean;
  activeLoggedCount: number;
  hasAnyPriorHistory: boolean;
  dismissed: boolean;
}

/** Shows the 1-visit welcome card only for brand-new guests on an empty day. */
export function shouldShowFirstVisitWelcome(opts: WelcomeVisibilityInput): boolean {
  return (
    opts.isToday &&
    !opts.isSignedIn &&
    opts.activeLoggedCount === 0 &&
    !opts.hasAnyPriorHistory &&
    !opts.dismissed
  );
}

export interface CloudNudgeVisibilityInput {
  isSignedIn: boolean;
  activeLoggedCount: number;
  dismissed: boolean;
}

/** Gently nudges guest users to sign in once they have logged at least 3 hours. */
export function shouldShowCloudSyncNudge(opts: CloudNudgeVisibilityInput): boolean {
  return !opts.isSignedIn && opts.activeLoggedCount >= 3 && !opts.dismissed;
}
