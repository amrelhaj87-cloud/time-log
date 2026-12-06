import React, { useEffect, useState } from 'react';
import { Check, Heart, MessageCircle, Share2 } from 'lucide-react';
import { APP_VERSION, STRINGS } from '../constants/config';
import { shareOrCopyApp } from '../utils/shareApp';
import { isStandalonePWA } from '../services/pwaService';
import {
  fetchAppLikesCount,
  formatLikeCount,
  hasLikedAppLocally,
  incrementAppLikesCount
} from '../services/appLikes';
import KofiButton from './KofiButton';

interface AppFooterProps {
  lang: 'ar' | 'en';
  onOpenGuide: () => void;
  onOpenContact: () => void;
  onOpenPwaModal: () => void;
}

/** Page footer: quick-action pills, public like counter, tagline, privacy/share links, and version. */
export const AppFooter: React.FC<AppFooterProps> = ({
  lang,
  onOpenGuide,
  onOpenContact,
  onOpenPwaModal
}) => {
  const [feedback, setFeedback] = useState<'shared' | 'copied' | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => isStandalonePWA());
  const [likeCount, setLikeCount] = useState<number | null>(null);
  const [liked, setLiked] = useState<boolean>(() => hasLikedAppLocally());
  const [isLiking, setIsLiking] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    fetchAppLikesCount().then((count) => {
      if (!cancelled && count !== null) {
        setLikeCount(count);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleInstalled = () => setIsStandalone(true);
    window.addEventListener('appinstalled', handleInstalled);

    const mql = window.matchMedia?.('(display-mode: standalone)');
    const handleDisplayChange = () => setIsStandalone(isStandalonePWA());
    mql?.addEventListener?.('change', handleDisplayChange);

    return () => {
      window.removeEventListener('appinstalled', handleInstalled);
      mql?.removeEventListener?.('change', handleDisplayChange);
    };
  }, []);

  const handleShare = async () => {
    const res = await shareOrCopyApp(lang);
    if (res === 'shared' || res === 'copied') {
      setFeedback(res);
      setTimeout(() => setFeedback(null), 2500);
    }
  };

  const handleLike = async () => {
    if (liked || isLiking) return;
    const prevCount = likeCount;
    setLiked(true);
    setIsLiking(true);
    setLikeCount((prev) => (prev !== null ? prev + 1 : 1));
    try {
      const next = await incrementAppLikesCount();
      if (typeof next === 'number') {
        setLikeCount(next);
      } else {
        setLiked(false);
        setLikeCount(prevCount);
      }
    } catch {
      setLiked(false);
      setLikeCount(prevCount);
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <footer className="mt-1.5 mb-4 no-print select-none rounded-2xl overflow-hidden border border-[var(--line)] shadow-2xs">
      {/* Top theme-aware action band (#57) */}
      <div className="bg-indigo-50/90 dark:bg-indigo-950/35 px-4 sm:px-6 py-4 text-center">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleLike}
            disabled={liked || isLiking}
            aria-pressed={liked}
            title={
              liked
                ? lang === 'ar'
                  ? 'شكراً لإعجابك بالتطبيق!'
                  : 'Thanks for liking Time Log!'
                : lang === 'ar'
                  ? 'أعجبني التطبيق'
                  : 'Like this app'
            }
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs ${
              liked
                ? 'bg-rose-600 text-white cursor-default'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer active:scale-95'
            }`}
          >
            <Heart className={`w-4 h-4 shrink-0 ${liked ? 'fill-current' : ''}`} />
            <span>
              {lang === 'ar'
                ? liked
                  ? 'شكراً لإعجابك!'
                  : 'أعجبني التطبيق'
                : liked
                  ? 'Thanks!'
                  : 'I like this app'}
            </span>
            {likeCount !== null && (
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-white/20 text-white">
                {formatLikeCount(likeCount, lang)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenContact}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-indigo-200/80 dark:border-indigo-800/60 bg-[var(--card)] text-[var(--ink)] hover:border-indigo-400 dark:hover:border-indigo-500 transition-all shadow-2xs cursor-pointer active:scale-95"
          >
            <MessageCircle className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <span>{lang === 'ar' ? 'اقتراح أو رسالة' : 'Feedback'}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-indigo-200/80 dark:border-indigo-800/60 bg-[var(--card)] text-[var(--ink)] hover:border-indigo-400 dark:hover:border-indigo-500 transition-all shadow-2xs cursor-pointer active:scale-95"
          >
            {feedback ? (
              <Check className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Share2 className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
            )}
            <span>
              {feedback === 'copied'
                ? lang === 'ar'
                  ? 'تم نسخ الرابط ✓'
                  : 'Link copied ✓'
                : feedback === 'shared'
                  ? lang === 'ar'
                    ? 'تمت المشاركة ✓'
                    : 'Shared ✓'
                  : lang === 'ar'
                    ? 'شارك مع صديق'
                    : 'Share with a friend'}
            </span>
          </button>
        </div>
      </div>

      {/* Bottom minimalist strip */}
      <div className="bg-[var(--card)] border-t border-[var(--line)] px-4 py-3.5 text-center flex flex-col items-center justify-center gap-2 text-[11px] text-[var(--ink-soft)]">
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs font-medium">
          <button
            type="button"
            onClick={onOpenGuide}
            className="hover:text-[var(--ink)] underline-offset-2 hover:underline cursor-pointer"
          >
            {lang === 'ar' ? 'دليل تسجيل الوقت' : 'Time Log Guide'}
          </button>
          <span aria-hidden="true" className="text-[var(--line)]">·</span>
          <a
            href="/privacy/"
            target="_blank"
            rel="noopener"
            className="hover:text-[var(--ink)] underline-offset-2 hover:underline"
          >
            {lang === 'ar' ? 'سياسة الخصوصية' : 'Privacy'}
          </a>
          <span aria-hidden="true" className="text-[var(--line)]">·</span>
          <KofiButton username="zerocold" lang={lang} variant="link" />
          {/* Placed last with its separator so hiding it in standalone PWA mode leaves no trailing dot */}
          {!isStandalone && (
            <>
              <span aria-hidden="true" className="text-[var(--line)]">·</span>
              <button
                type="button"
                onClick={onOpenPwaModal}
                className="hover:text-[var(--ink)] underline-offset-2 hover:underline cursor-pointer"
              >
                {lang === 'ar' ? 'تثبيت التطبيق' : 'Install App'}
              </button>
            </>
          )}
        </div>

        <p className="text-[11px] text-[var(--ink-faint)] leading-relaxed">{STRINGS[lang].footer}</p>

        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] text-[var(--ink-soft)] pt-0.5">
          <span>© 2026 zerocold · {lang === 'ar' ? 'مفتوح المصدر (MIT)' : 'Open source (MIT)'}</span>
          <span className="bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-400 font-mono px-2 py-0.5 rounded-md text-[10px] font-semibold shadow-2xs">
            {APP_VERSION}
          </span>
        </div>
      </div>
    </footer>
  );
};
