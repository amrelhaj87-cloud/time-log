export type PomodoroBackgroundScene = 'none' | 'rain' | 'forest' | 'aurora' | 'stars';
export type PomodoroSceneId = PomodoroBackgroundScene;
export type YouTubePlayMode = 'off' | 'audio' | 'video';

export interface PomodoroSceneOption {
  id: PomodoroBackgroundScene;
  labelAr: string;
  labelEn: string;
  icon: string;
  image: string | null;
}

export const POMODORO_SCENE_OPTIONS: PomodoroSceneOption[] = [
  { id: 'none', labelAr: 'صافي (بدون خلفية)', labelEn: 'Clean (no scene)', icon: '⬛', image: null },
  { id: 'rain', labelAr: 'مطر على النافذة', labelEn: 'Rainy window', icon: '🌧️', image: '/scenes/rain.jpg' },
  { id: 'forest', labelAr: 'غابة شتوية', labelEn: 'Winter forest', icon: '❄️', image: '/scenes/forest.jpg' },
  { id: 'aurora', labelAr: 'مكتب ليلي دافئ', labelEn: 'Cozy night desk', icon: '🕯️', image: '/scenes/aurora.jpg' },
  { id: 'stars', labelAr: 'سماء ونجوم', labelEn: 'Starry sky', icon: '🌌', image: '/scenes/stars.jpg' }
];

export interface SavedYouTubeVideo {
  id: string;
  label: string;
}

export const SCENE_STORAGE_KEY = 'pomo_scene_v1';
export const YT_ACTIVE_KEY = 'pomo_youtube_active_v1';
export const YT_HISTORY_KEY = 'pomo_youtube_history_v1';
export const YT_MODE_KEY = 'pomo_youtube_mode_v1';
export const HUD_POS_STORAGE_KEY = 'pomo_hud_corner_pos_v1';

export type YouTubeCommand = 'mute' | 'unMute' | 'pauseVideo' | 'playVideo';

export interface HudPosition {
  x: number;
  y: number;
}

const YT_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const VALID_SCENE_IDS = new Set<PomodoroBackgroundScene>(['none', 'rain', 'forest', 'aurora', 'stars']);
const VALID_YT_MODES = new Set<YouTubePlayMode>(['off', 'audio', 'video']);
const ALLOWED_YT_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com'
]);

/**
 * Extracts a validated 11-character YouTube video ID from a URL or raw ID.
 * Returns null for unsupported hosts, non-HTTP protocols, or malformed IDs.
 */
export function extractYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (YT_ID_RE.test(trimmed)) {
    return trimmed;
  }

  let parsed: URL;
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    parsed = new URL(withProtocol);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  let candidate: string | null = null;

  if (host === 'youtu.be') {
    const seg = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
    candidate = seg;
  } else if (ALLOWED_YT_HOSTS.has(host)) {
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts[0] === 'watch' || parsed.pathname === '/' || parsed.pathname === '') {
      candidate = parsed.searchParams.get('v');
    } else if (parts[0] === 'live' || parts[0] === 'embed' || parts[0] === 'shorts') {
      candidate = parts[1] ?? null;
    } else {
      candidate = parsed.searchParams.get('v');
    }
  } else {
    return null;
  }

  return candidate && YT_ID_RE.test(candidate) ? candidate : null;
}

/** Builds a privacy-enhanced youtube-nocookie embed URL with IFrame JS API enabled. */
export function buildYouTubeEmbedUrl(
  videoId: string,
  opts?: { muted?: boolean; autoplay?: boolean; origin?: string }
): string {
  const safeId = YT_ID_RE.test(videoId) ? videoId : '';
  const autoplayParam = opts?.autoplay === false ? '0' : '1';
  const muteParam = opts?.muted ? '&mute=1' : '';
  const rawOrigin =
    opts?.origin ??
    (typeof window !== 'undefined' && window.location?.origin && window.location.origin !== 'null'
      ? window.location.origin
      : '');
  const originParam = rawOrigin ? `&origin=${encodeURIComponent(rawOrigin)}` : '';
  return `https://www.youtube-nocookie.com/embed/${safeId}?autoplay=${autoplayParam}&rel=0&modestbranding=1&playsinline=1&loop=1&playlist=${safeId}&enablejsapi=1${originParam}${muteParam}`;
}

/** Sends a non-reloading player command to an embedded YouTube iframe via postMessage. */
export function sendYouTubeCommand(iframe: HTMLIFrameElement | null, func: YouTubeCommand): boolean {
  if (!iframe || !iframe.contentWindow) return false;
  try {
    iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*');
    return true;
  } catch {
    return false;
  }
}

export function getDefaultHudPosition(margin = 16): HudPosition {
  return { x: margin, y: margin };
}

export function clampHudPosition(
  pos: HudPosition,
  viewportW: number,
  viewportH: number,
  hudW: number,
  hudH: number,
  margin = 12
): HudPosition {
  const maxX = Math.max(margin, viewportW - hudW - margin);
  const maxY = Math.max(margin, viewportH - hudH - margin);
  return {
    x: Math.round(Math.min(maxX, Math.max(margin, pos.x))),
    y: Math.round(Math.min(maxY, Math.max(margin, pos.y)))
  };
}

export function loadSavedHudPosition(): HudPosition | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(HUD_POS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.x === 'number' &&
      Number.isFinite(parsed.x) &&
      typeof parsed.y === 'number' &&
      Number.isFinite(parsed.y)
    ) {
      return { x: parsed.x, y: parsed.y };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveHudPosition(pos: HudPosition): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(HUD_POS_STORAGE_KEY, JSON.stringify({ x: Math.round(pos.x), y: Math.round(pos.y) }));
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadSavedScene(): PomodoroBackgroundScene {
  try {
    if (typeof localStorage === 'undefined') return 'none';
    const raw = localStorage.getItem(SCENE_STORAGE_KEY);
    if (!raw || raw === 'youtube') return 'none';
    return VALID_SCENE_IDS.has(raw as PomodoroBackgroundScene) ? (raw as PomodoroBackgroundScene) : 'none';
  } catch {
    return 'none';
  }
}

export function saveScene(scene: PomodoroBackgroundScene): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(SCENE_STORAGE_KEY, scene);
    }
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

export function loadYouTubeMode(): YouTubePlayMode {
  try {
    if (typeof localStorage === 'undefined') return 'off';
    const raw = localStorage.getItem(YT_MODE_KEY) as YouTubePlayMode | null;
    return raw && VALID_YT_MODES.has(raw) ? raw : 'off';
  } catch {
    return 'off';
  }
}

export function saveYouTubeMode(mode: YouTubePlayMode): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(YT_MODE_KEY, mode);
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadActiveYouTubeId(): string | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(YT_ACTIVE_KEY);
    return raw && YT_ID_RE.test(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function saveActiveYouTubeId(videoId: string | null): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (videoId && YT_ID_RE.test(videoId)) {
      localStorage.setItem(YT_ACTIVE_KEY, videoId);
    } else {
      localStorage.removeItem(YT_ACTIVE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadSavedYouTubeVideos(): SavedYouTubeVideo[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(YT_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is SavedYouTubeVideo =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          YT_ID_RE.test(item.id) &&
          typeof item.label === 'string' &&
          item.label.trim().length > 0
      )
      .slice(0, 3);
  } catch {
    return [];
  }
}

function writeSavedYouTubeVideos(list: SavedYouTubeVideo[]): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(YT_HISTORY_KEY, JSON.stringify(list));
    }
  } catch {
    // Ignore storage errors
  }
}

/** Saves a YouTube video ID to recent history (deduplicated, newest first, max 3). */
export function saveYouTubeVideo(videoId: string, label?: string): SavedYouTubeVideo[] {
  if (!YT_ID_RE.test(videoId)) return loadSavedYouTubeVideos();
  const cleanLabel = (label || '').trim().slice(0, 40) || videoId;
  const existing = loadSavedYouTubeVideos().filter((v) => v.id !== videoId);
  const next = [{ id: videoId, label: cleanLabel }, ...existing].slice(0, 3);
  writeSavedYouTubeVideos(next);
  return next;
}

export function removeSavedYouTubeVideo(videoId: string): SavedYouTubeVideo[] {
  const next = loadSavedYouTubeVideos().filter((v) => v.id !== videoId);
  writeSavedYouTubeVideos(next);
  return next;
}
