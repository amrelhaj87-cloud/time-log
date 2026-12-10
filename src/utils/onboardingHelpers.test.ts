import { describe, expect, it } from 'vitest';
import { HOURS_LIST } from '../constants/config';
import {
  resolveTargetHourAndPeriod,
  shouldShowCloudSyncNudge,
  shouldShowFirstVisitWelcome
} from './onboardingHelpers';

describe('onboardingHelpers', () => {
  const sleepHours = ['11pm', '12am', '1am', '2am', '3am', '4am', '5am', '6am'];
  const visibleHours = HOURS_LIST.filter((k) => !sleepHours.includes(k));

  describe('resolveTargetHourAndPeriod', () => {
    it('keeps daytime hour and returns its matching period', () => {
      expect(resolveTargetHourAndPeriod('2pm', visibleHours, sleepHours, true)).toEqual({
        hourKey: '2pm',
        periodId: 'noon'
      });
    });

    it('falls back to last visible evening hour during sleep window', () => {
      expect(resolveTargetHourAndPeriod('1am', visibleHours, sleepHours, true)).toEqual({
        hourKey: '10pm',
        periodId: 'evening'
      });
    });

    it('keeps night hour when sleep block is disabled', () => {
      expect(resolveTargetHourAndPeriod('1am', HOURS_LIST, [], false)).toEqual({
        hourKey: '1am',
        periodId: 'night'
      });
    });
  });

  describe('shouldShowFirstVisitWelcome', () => {
    it('shows only on today for a signed-out guest with zero logged history', () => {
      expect(
        shouldShowFirstVisitWelcome({
          isToday: true,
          isSignedIn: false,
          activeLoggedCount: 0,
          hasAnyPriorHistory: false,
          dismissed: false
        })
      ).toBe(true);

      expect(
        shouldShowFirstVisitWelcome({
          isToday: true,
          isSignedIn: false,
          activeLoggedCount: 1,
          hasAnyPriorHistory: false,
          dismissed: false
        })
      ).toBe(false);

      expect(
        shouldShowFirstVisitWelcome({
          isToday: true,
          isSignedIn: false,
          activeLoggedCount: 0,
          hasAnyPriorHistory: true,
          dismissed: false
        })
      ).toBe(false);

      expect(
        shouldShowFirstVisitWelcome({
          isToday: false,
          isSignedIn: false,
          activeLoggedCount: 0,
          hasAnyPriorHistory: false,
          dismissed: false
        })
      ).toBe(false);

      expect(
        shouldShowFirstVisitWelcome({
          isToday: true,
          isSignedIn: true,
          activeLoggedCount: 0,
          hasAnyPriorHistory: false,
          dismissed: false
        })
      ).toBe(false);
    });
  });

  describe('shouldShowCloudSyncNudge', () => {
    it('shows for unsigned guests once 3+ active hours are logged and not dismissed', () => {
      expect(shouldShowCloudSyncNudge({ isSignedIn: false, activeLoggedCount: 2, dismissed: false })).toBe(false);
      expect(shouldShowCloudSyncNudge({ isSignedIn: false, activeLoggedCount: 3, dismissed: false })).toBe(true);
      expect(shouldShowCloudSyncNudge({ isSignedIn: true, activeLoggedCount: 4, dismissed: false })).toBe(false);
      expect(shouldShowCloudSyncNudge({ isSignedIn: false, activeLoggedCount: 4, dismissed: true })).toBe(false);
    });
  });
});
