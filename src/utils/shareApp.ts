export const APP_PUBLIC_URL = 'https://time-log-rouge.vercel.app/';

export interface SharePayload {
  title: string;
  text: string;
  url: string;
  fullMessage: string;
}

export function buildSharePayload(lang: 'ar' | 'en'): SharePayload {
  if (lang === 'ar') {
    const text =
      'أداة مجانية وبسيطة بتساعدك تسجّل يومك ساعة بساعة، فيها مؤقت بومودورو ذكي وتقارير أسبوعية تكشف وين بيمشي وقتك — بدون إعلانات ⏱️✨';
    return {
      title: 'سجل الوقت · Time Log',
      text,
      url: APP_PUBLIC_URL,
      fullMessage: `${text}\n${APP_PUBLIC_URL}`
    };
  }

  const text =
    'A simple, free, ad-free tool to log your day hour by hour, with a smart Pomodoro timer and weekly balance reports ⏱️✨';
  return {
    title: 'Time Log',
    text,
    url: APP_PUBLIC_URL,
    fullMessage: `${text}\n${APP_PUBLIC_URL}`
  };
}

export function buildWhatsAppShareUrl(lang: 'ar' | 'en'): string {
  const { fullMessage } = buildSharePayload(lang);
  return `https://wa.me/?text=${encodeURIComponent(fullMessage)}`;
}

export async function copyShareMessage(lang: 'ar' | 'en'): Promise<boolean> {
  const { fullMessage } = buildSharePayload(lang);
  return copyTextFallback(fullMessage);
}

async function copyTextFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export async function shareOrCopyApp(
  lang: 'ar' | 'en'
): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  const { title, text, url, fullMessage } = buildSharePayload(lang);

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url });
      return 'shared';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall back to clipboard copy on non-abort share errors
    }
  }

  const copied = await copyTextFallback(fullMessage);
  return copied ? 'copied' : 'failed';
}
