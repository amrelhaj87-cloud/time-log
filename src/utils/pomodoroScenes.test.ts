import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  SCENE_STORAGE_KEY,
  buildYouTubeEmbedUrl,
  clampHudPosition,
  extractYouTubeVideoId,
  getDefaultHudPosition,
  loadActiveYouTubeId,
  loadSavedHudPosition,
  loadSavedScene,
  loadSavedYouTubeVideos,
  loadYouTubeMode,
  removeSavedYouTubeVideo,
  saveActiveYouTubeId,
  saveHudPosition,
  saveScene,
  saveYouTubeMode,
  saveYouTubeVideo,
  sendYouTubeCommand
} from './pomodoroScenes';

describe('pomodoroScenes helpers', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, String(v));
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
      clear: () => {
        store.clear();
      },
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      get length() {
        return store.size;
      }
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('extractYouTubeVideoId extracts valid IDs and rejects invalid inputs', () => {
    expect(extractYouTubeVideoId('https://www.youtube.com/watch?v=jfKfPfyJRdk')).toBe('jfKfPfyJRdk');
    expect(extractYouTubeVideoId('https://youtu.be/jfKfPfyJRdk?t=30')).toBe('jfKfPfyJRdk');
    expect(extractYouTubeVideoId('https://www.youtube.com/live/5qap5aO4i9A?feature=share')).toBe('5qap5aO4i9A');
    expect(extractYouTubeVideoId('https://www.youtube.com/embed/DWcJFNfaw9c')).toBe('DWcJFNfaw9c');
    expect(extractYouTubeVideoId('https://youtube.com/shorts/abcDEF12345')).toBe('abcDEF12345');
    expect(extractYouTubeVideoId('m.youtube.com/watch?v=jfKfPfyJRdk')).toBe('jfKfPfyJRdk');
    expect(extractYouTubeVideoId('  jfKfPfyJRdk  ')).toBe('jfKfPfyJRdk');

    expect(extractYouTubeVideoId('')).toBeNull();
    expect(extractYouTubeVideoId('https://evil.com/watch?v=jfKfPfyJRdk')).toBeNull();
    expect(extractYouTubeVideoId('javascript:alert(1)')).toBeNull();
    expect(extractYouTubeVideoId('https://www.youtube.com/watch?v=short')).toBeNull();
    expect(extractYouTubeVideoId('not a url at all')).toBeNull();
  });

  it('builds privacy-enhanced youtube-nocookie embed URLs with enablejsapi', () => {
    const url = buildYouTubeEmbedUrl('jfKfPfyJRdk', { origin: 'https://time-log-rouge.vercel.app' });
    expect(url).toContain('https://www.youtube-nocookie.com/embed/jfKfPfyJRdk');
    expect(url).toContain('autoplay=1');
    expect(url).toContain('enablejsapi=1');
    expect(url).toContain('origin=https%3A%2F%2Ftime-log-rouge.vercel.app');
    expect(url).not.toContain('&mute=1');

    const mutedPausedUrl = buildYouTubeEmbedUrl('jfKfPfyJRdk', { muted: true, autoplay: false });
    expect(mutedPausedUrl).toContain('autoplay=0');
    expect(mutedPausedUrl).toContain('&mute=1');
  });

  it('sends postMessage commands safely to YouTube iframe', () => {
    expect(sendYouTubeCommand(null, 'mute')).toBe(false);
    const postMessage = vi.fn();
    const fakeIframe = { contentWindow: { postMessage } } as unknown as HTMLIFrameElement;
    expect(sendYouTubeCommand(fakeIframe, 'pauseVideo')).toBe(true);
    expect(postMessage).toHaveBeenCalledWith(
      JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }),
      '*'
    );
  });

  it('defaults corner HUD to top-left, clamps to viewport, and persists position', () => {
    expect(getDefaultHudPosition(16)).toEqual({ x: 16, y: 16 });
    expect(clampHudPosition({ x: -50, y: 2000 }, 1280, 800, 300, 140, 12)).toEqual({
      x: 12,
      y: 648
    });
    expect(loadSavedHudPosition()).toBeNull();
    saveHudPosition({ x: 24.4, y: 38.7 });
    expect(loadSavedHudPosition()).toEqual({ x: 24, y: 39 });
  });

  it('persists background scene, migrates legacy youtube scene, and stores YouTube mode', () => {
    expect(loadSavedScene()).toBe('none');
    localStorage.setItem(SCENE_STORAGE_KEY, 'youtube');
    expect(loadSavedScene()).toBe('none');

    saveScene('rain');
    expect(loadSavedScene()).toBe('rain');

    expect(loadYouTubeMode()).toBe('off');
    saveYouTubeMode('audio');
    expect(loadYouTubeMode()).toBe('audio');
    saveYouTubeMode('video');
    expect(loadYouTubeMode()).toBe('video');
  });

  it('persists deduplicated max-3 YouTube history', () => {
    expect(loadActiveYouTubeId()).toBeNull();
    saveActiveYouTubeId('jfKfPfyJRdk');
    expect(loadActiveYouTubeId()).toBe('jfKfPfyJRdk');

    saveYouTubeVideo('11111111111', 'One');
    saveYouTubeVideo('22222222222', 'Two');
    saveYouTubeVideo('33333333333', 'Three');
    const capped = saveYouTubeVideo('44444444444', 'Four');
    expect(capped.map((v) => v.id)).toEqual(['44444444444', '33333333333', '22222222222']);

    const deduped = saveYouTubeVideo('22222222222', 'Two Updated');
    expect(deduped.map((v) => v.id)).toEqual(['22222222222', '44444444444', '33333333333']);
    expect(loadSavedYouTubeVideos()[0].label).toBe('Two Updated');

    const afterRemove = removeSavedYouTubeVideo('44444444444');
    expect(afterRemove.map((v) => v.id)).toEqual(['22222222222', '33333333333']);
  });
});
