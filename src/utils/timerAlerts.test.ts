import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  POMO_NOTIFICATION_ICON,
  POMO_NOTIFICATION_IMAGES,
  buildTimerNotificationPayload,
  showTimerNotification
} from './timerAlerts';

describe('buildTimerNotificationPayload', () => {
  it('builds localized focus payloads with duration and task name', () => {
    const ar = buildTimerNotificationPayload({
      mode: 'focus',
      minutes: 25,
      taskText: 'مراجعة تقرير المشروع',
      lang: 'ar'
    });
    expect(ar.title).toBe('🎯 انتهت جلسة التركيز (25د)');
    expect(ar.body).toBe('«مراجعة تقرير المشروع» — اضغط للعودة وتسجيل الجلسة.');
    expect(ar.image).toBe(POMO_NOTIFICATION_IMAGES.focus);
    expect(ar.icon).toBe(POMO_NOTIFICATION_ICON);
    expect(ar.tag).toBe('pomodoro-finished');

    const en = buildTimerNotificationPayload({
      mode: 'focus',
      minutes: 90,
      taskText: 'Deep architecture review',
      lang: 'en'
    });
    expect(en.title).toBe('🎯 Focus session finished (1h 30m)');
    expect(en.body).toBe('"Deep architecture review" — Click to return and log your session.');
    expect(en.image).toBe('/notif-focus-done.png');
    expect(en.icon).toBe('/icon-192.png');
  });

  it('builds fallback copy when taskText is empty and handles break mode', () => {
    const focusNoTask = buildTimerNotificationPayload({
      mode: 'focus',
      minutes: 1,
      taskText: '   ',
      lang: 'ar'
    });
    expect(focusNoTask.title).toBe('🎯 انتهت جلسة التركيز (1د)');
    expect(focusNoTask.body).toBe('أحسنت! اضغط للعودة لتصنيف الجلسة وأخذ استراحة.');

    const breakWithTask = buildTimerNotificationPayload({
      mode: 'break',
      minutes: 5,
      taskText: 'Write unit tests',
      lang: 'en'
    });
    expect(breakWithTask.title).toBe('☕ Break is over (5m)');
    expect(breakWithTask.body).toBe('Ready to return to "Write unit tests"? Click to open the app.');
    expect(breakWithTask.image).toBe('/notif-break-done.png');

    const breakNoTask = buildTimerNotificationPayload({
      mode: 'break',
      minutes: 15,
      lang: 'ar'
    });
    expect(breakNoTask.title).toBe('☕ انتهت الاستراحة (15د)');
    expect(breakNoTask.body).toBe('اضغط للعودة للتطبيق وبدء جلسة تركيز جديدة.');
    expect(breakNoTask.image).toBe('/notif-break-done.png');
  });

  it('truncates very long task labels gracefully', () => {
    const longTask = 'أ'.repeat(100);
    const payload = buildTimerNotificationPayload({
      mode: 'focus',
      minutes: 25,
      taskText: longTask,
      lang: 'ar'
    });
    expect(payload.body).toContain('…»');
    expect(payload.body.length).toBeLessThan(120);
  });
});

describe('showTimerNotification', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('passes rich notification options via active service worker registration', async () => {
    const showNotification = vi.fn().mockResolvedValue(undefined);
    const getRegistration = vi.fn().mockResolvedValue({ showNotification });

    const NotificationMock = vi.fn() as unknown as typeof Notification;
    Object.defineProperty(NotificationMock, 'permission', { value: 'granted', configurable: true });

    vi.stubGlobal('window', { Notification: NotificationMock, focus: vi.fn() });
    vi.stubGlobal('Notification', NotificationMock);
    vi.stubGlobal('navigator', {
      vibrate: vi.fn(),
      serviceWorker: { getRegistration }
    });

    await showTimerNotification('🎯 انتهت جلسة التركيز (25د)', '«مهمة» — اضغط للعودة وتسجيل الجلسة.', {
      image: '/notif-focus-done.png',
      icon: '/icon-192.png',
      tag: 'pomodoro-finished'
    });

    expect(showNotification).toHaveBeenCalledTimes(1);
    expect(showNotification).toHaveBeenCalledWith('🎯 انتهت جلسة التركيز (25د)', {
      body: '«مهمة» — اضغط للعودة وتسجيل الجلسة.',
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: 'pomodoro-finished',
      requireInteraction: true,
      renotify: true,
      image: '/notif-focus-done.png'
    });
  });

  it('falls back to Notification API with click focus when service worker is unavailable', async () => {
    const focusMock = vi.fn();
    const closeMock = vi.fn();
    const createdInstance: { onclick?: () => void; close: () => void } = { close: closeMock };

    const NotificationCtor = vi.fn(function MockNotification() {
      return createdInstance;
    }) as unknown as typeof Notification;
    Object.defineProperty(NotificationCtor, 'permission', { value: 'granted', configurable: true });

    vi.stubGlobal('window', { Notification: NotificationCtor, focus: focusMock });
    vi.stubGlobal('Notification', NotificationCtor);
    vi.stubGlobal('navigator', {});

    await showTimerNotification('☕ Break is over (5m)', 'Click to return to the app for a new focus session.', {
      image: '/notif-break-done.png'
    });

    expect(NotificationCtor).toHaveBeenCalledWith('☕ Break is over (5m)', {
      body: 'Click to return to the app for a new focus session.',
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: 'pomodoro-finished',
      requireInteraction: true,
      renotify: true,
      image: '/notif-break-done.png'
    });

    createdInstance.onclick?.();
    expect(focusMock).toHaveBeenCalledTimes(1);
    expect(closeMock).toHaveBeenCalledTimes(1);
  });
});
