export const APP_URL = 'https://time-log-rouge.vercel.app/';
export const APP_URL_PATTERN = 'https://time-log-rouge.vercel.app/*';
export const POPUP_WINDOW_SIZE = { width: 460, height: 780 };
export const DEFAULT_TOOLTIP = 'افتح سجل الوقت — Time Log (Alt+Shift+L)';

const TITLE_TIMER_RE = /^\((\d{1,3}):(\d{2})\)\s*(🎯|☕)/u;

/**
 * Derives the toolbar badge text, color, and tooltip purely from the open
 * Time Log tab's `document.title` (set by `usePomodoroTabTitle` in the web app).
 */
export function parsePomodoroBadgeFromTitle(title) {
  const trimmed = typeof title === 'string' ? title.trim() : '';

  const timerMatch = trimmed.match(TITLE_TIMER_RE);
  if (timerMatch) {
    const [, mm, ss, icon] = timerMatch;
    const totalSec = Number(mm) * 60 + Number(ss);
    const text = totalSec < 60 ? `${totalSec}s` : `${Math.ceil(totalSec / 60)}m`;
    const isFocus = icon === '🎯';
    const color = isFocus ? '#6366F1' : '#10B981';
    const formatted = `${mm}:${ss}`;
    const tooltip = isFocus
      ? `سجل الوقت — تركيز جارٍ (${formatted})`
      : `سجل الوقت — استراحة جارية (${formatted})`;
    return { text, color, tooltip };
  }

  if (trimmed.startsWith('🔔')) {
    return {
      text: '✓',
      color: '#F59E0B',
      tooltip: 'سجل الوقت — انتهت الجلسة! اضغط للعودة'
    };
  }

  return {
    text: '',
    color: '#6366F1',
    tooltip: DEFAULT_TOOLTIP
  };
}

/**
 * Chooses the best existing Time Log tab to bring to the front, preferring the
 * main app window over the static `/guide/` documentation page.
 */
export function pickPreferredAppTab(tabs) {
  if (!Array.isArray(tabs) || tabs.length === 0) return null;
  const mainAppTabs = tabs.filter((t) => typeof t?.url === 'string' && !t.url.includes('/guide'));
  const pool = mainAppTabs.length > 0 ? mainAppTabs : tabs;
  return pool.find((t) => t.active) || pool[0];
}
