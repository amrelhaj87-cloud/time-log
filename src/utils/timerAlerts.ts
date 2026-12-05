// Timer completion alerts: system notification + vibration (used when the user is on another tab/app)

import { formatMins } from './focusTasks';
import type { PomodoroMode } from './pomodoroHelpers';

const STORAGE_KEY = 'pomoNotifyEnabled';
const MAX_TASK_PREVIEW_LEN = 80;

/** Chrome/Windows Toast supports large landscape banners (`image`) and `renotify` beyond base TS lib.dom. */
export interface RichNotificationOptions extends NotificationOptions {
  image?: string;
  renotify?: boolean;
}

export const POMO_NOTIFICATION_ICON = '/icon-192.png';

export const POMO_NOTIFICATION_IMAGES: Record<PomodoroMode, string> = {
  focus: '/notif-focus-done.png',
  break: '/notif-break-done.png'
};

export interface TimerNotificationPayload {
  title: string;
  body: string;
  image: string;
  icon: string;
  tag: string;
}

function truncateTaskLabel(raw?: string): string {
  const cleaned = (raw ?? '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  if (cleaned.length <= MAX_TASK_PREVIEW_LEN) return cleaned;
  return `${cleaned.slice(0, MAX_TASK_PREVIEW_LEN - 1).trimEnd()}…`;
}

/** Builds a localized rich notification payload including duration, optional task name, and calm banner image. */
export function buildTimerNotificationPayload(params: {
  mode: PomodoroMode;
  minutes: number;
  taskText?: string;
  lang: 'ar' | 'en';
}): TimerNotificationPayload {
  const { mode, minutes, taskText, lang } = params;
  const safeMins = Math.max(1, Math.round(Number.isFinite(minutes) ? minutes : 1));
  const dur = formatMins(safeMins, lang);
  const cleanTask = truncateTaskLabel(taskText);

  let title: string;
  let body: string;

  if (mode === 'focus') {
    if (lang === 'ar') {
      title = `🎯 انتهت جلسة التركيز (${dur})`;
      body = cleanTask
        ? `«${cleanTask}» — اضغط للعودة وتسجيل الجلسة.`
        : 'أحسنت! اضغط للعودة لتصنيف الجلسة وأخذ استراحة.';
    } else {
      title = `🎯 Focus session finished (${dur})`;
      body = cleanTask
        ? `"${cleanTask}" — Click to return and log your session.`
        : 'Great work! Click to return, tag the session, and take a break.';
    }
  } else if (lang === 'ar') {
    title = `☕ انتهت الاستراحة (${dur})`;
    body = cleanTask
      ? `جاهز ترجع لـ «${cleanTask}»؟ اضغط للعودة للتطبيق.`
      : 'اضغط للعودة للتطبيق وبدء جلسة تركيز جديدة.';
  } else {
    title = `☕ Break is over (${dur})`;
    body = cleanTask
      ? `Ready to return to "${cleanTask}"? Click to open the app.`
      : 'Click to return to the app for a new focus session.';
  }

  return {
    title,
    body,
    image: POMO_NOTIFICATION_IMAGES[mode],
    icon: POMO_NOTIFICATION_ICON,
    tag: 'pomodoro-finished'
  };
}

export const isNotifyEnabled = (): boolean => localStorage.getItem(STORAGE_KEY) !== 'false';

export const setNotifyEnabled = (enabled: boolean) => {
  localStorage.setItem(STORAGE_KEY, enabled ? 'true' : 'false');
};

export const isNotificationSupported = (): boolean =>
  typeof window !== 'undefined' && 'Notification' in window;

/** Must be called from a user gesture (e.g. clicking Start) for browsers to show the prompt. */
export const ensureNotificationPermission = async (): Promise<NotificationPermission | 'unsupported'> => {
  if (!isNotificationSupported()) return 'unsupported';
  if (Notification.permission === 'default') {
    try {
      return await Notification.requestPermission();
    } catch {
      return Notification.permission;
    }
  }
  return Notification.permission;
};

/** Shows a system notification. Prefers the service worker (required on Android & rich Windows banners), falls back to Notification API. */
export const showTimerNotification = async (
  title: string,
  body: string,
  opts?: { image?: string; icon?: string; tag?: string }
) => {
  try {
    navigator.vibrate?.([250, 120, 250, 120, 400]);
  } catch {}

  if (!isNotificationSupported() || Notification.permission !== 'granted') return;

  const options: RichNotificationOptions = {
    body,
    icon: opts?.icon ?? POMO_NOTIFICATION_ICON,
    badge: POMO_NOTIFICATION_ICON,
    tag: opts?.tag ?? 'pomodoro-finished',
    requireInteraction: true,
    renotify: true,
    ...(opts?.image ? { image: opts.image } : {})
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.showNotification(title, options);
        return;
      }
    }
  } catch {}

  try {
    const n = new Notification(title, options);
    n.onclick = () => {
      window.focus();
      n.close();
    };
  } catch {}
};
