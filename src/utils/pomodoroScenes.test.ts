import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  SCENE_STORAGE_KEY,
  buildYouTubeEmbedUrl,
  extractYouTubeVideoId,
  loadActiveYouTubeId,
  loadSavedScene,
  loadSavedYouTubeVideos,
  loadYouTubeMode,
  removeSavedYouTubeVideo,
  saveActiveYouTubeId,
  saveScene,
  saveYouTubeMode,
  saveYouTubeVideo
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

  it('builds privacy-enhanced youtube-nocookie embed URLs', () => {
    const url = buildYouTubeEmbedUrl('jfKfPfyJRdk');
    expect(url).toContain('https://www.youtube-nocookie.com/embed/jfKfPfyJRdk');
    expect(url).toContain('autoplay=1');
    expect(url).not.toContain('&mute=1');

    const mutedUrl = buildYouTubeEmbedUrl('jfKfPfyJRdk', { muted: true });
    expect(mutedUrl).toContain('&mute=1');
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
