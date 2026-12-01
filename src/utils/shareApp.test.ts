import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  APP_PUBLIC_URL,
  buildSharePayload,
  buildWhatsAppShareUrl,
  shareOrCopyApp
} from './shareApp';

describe('shareApp', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('builds localized share payloads containing the public URL', () => {
    const ar = buildSharePayload('ar');
    expect(ar.url).toBe(APP_PUBLIC_URL);
    expect(ar.title).toContain('سجل الوقت');
    expect(ar.text.length).toBeGreaterThan(20);
    expect(ar.fullMessage).toBe(`${ar.text}\n${APP_PUBLIC_URL}`);

    const en = buildSharePayload('en');
    expect(en.url).toBe(APP_PUBLIC_URL);
    expect(en.title).toBe('Time Log');
    expect(en.text.length).toBeGreaterThan(20);
    expect(en.fullMessage).toBe(`${en.text}\n${APP_PUBLIC_URL}`);
  });

  it('builds a WhatsApp share URL that decodes back to the full message', () => {
    const url = buildWhatsAppShareUrl('ar');
    expect(url.startsWith('https://wa.me/?text=')).toBe(true);
    const decoded = decodeURIComponent(url.replace('https://wa.me/?text=', ''));
    expect(decoded).toBe(buildSharePayload('ar').fullMessage);
  });

  it('uses navigator.share when available and returns shared', async () => {
    const shareMock = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { share: shareMock });

    const res = await shareOrCopyApp('ar');
    expect(res).toBe('shared');
    expect(shareMock).toHaveBeenCalledWith({
      title: buildSharePayload('ar').title,
      text: buildSharePayload('ar').text,
      url: APP_PUBLIC_URL
    });
  });

  it('returns cancelled when Web Share throws AbortError', async () => {
    const abortErr = new Error('User cancelled');
    abortErr.name = 'AbortError';
    const shareMock = vi.fn().mockRejectedValue(abortErr);
    vi.stubGlobal('navigator', { share: shareMock });

    const res = await shareOrCopyApp('en');
    expect(res).toBe('cancelled');
  });

  it('falls back to navigator.clipboard.writeText when navigator.share is unavailable', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText: writeTextMock } });

    const res = await shareOrCopyApp('ar');
    expect(res).toBe('copied');
    expect(writeTextMock).toHaveBeenCalledWith(buildSharePayload('ar').fullMessage);
  });
});
