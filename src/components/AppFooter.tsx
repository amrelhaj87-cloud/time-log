import React, { useEffect, useState } from 'react';
import { BookOpen, Heart, Mail, Smartphone } from 'lucide-react';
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

  const pillClass =
    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-[var(--line)] bg-[var(--card)] text-[var(--ink)] hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/40 transition-all shadow-2xs cursor-pointer';

  return (
    <footer className="text-center text-xs text-[var(--ink-soft)] mt-7 mb-4 flex flex-col items-center justify-center gap-2 no-print select-none">
      {/* Quick-action pills moved out of Settings (#57) */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-1 px-2">
        <button type="button" onClick={onOpenGuide} className={pillClass}>
          <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>{lang === 'ar' ? 'دليل تسجيل الوقت' : 'Time Log Guide'}</span>
        </button>

        <button type="button" onClick={onOpenContact} className={pillClass}>
          <Mail className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>{lang === 'ar' ? 'اقتراح أو رسالة' : 'Feedback'}</span>
        </button>

        <KofiButton username="zerocold" lang={lang} variant="pill" />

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
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all shadow-2xs ${
            liked
              ? 'border-rose-300 dark:border-rose-700/70 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 cursor-default'
              : 'border-[var(--line)] bg-[var(--card)] text-[var(--ink)] hover:border-rose-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer active:scale-95'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${liked ? 'text-rose-500 fill-rose-500' : 'text-rose-500'}`} />
          <span>{lang === 'ar' ? 'أعجبني' : 'Like'}</span>
          {likeCount !== null && (
            <span className="font-mono text-[11px] px-1.5 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-300">
              {formatLikeCount(likeCount, lang)}
            </span>
          )}
        </button>

        {/* Placed last so hiding it when running as an installed PWA doesn't shift sibling buttons */}
        {!isStandalone && (
          <button type="button" onClick={onOpenPwaModal} className={pillClass}>
            <Smartphone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{lang === 'ar' ? 'تثبيت التطبيق' : 'Install App'}</span>
          </button>
        )}
      </div>

      <p className="text-[11px] text-[var(--ink-faint)]">{STRINGS[lang].footer}</p>
      <div className="text-[11px] font-medium text-[var(--ink-soft)] flex items-center gap-1.5 flex-wrap justify-center">
        <span>© 2026 zerocold · {lang === 'ar' ? 'مفتوح المصدر (MIT)' : 'Open source (MIT)'}</span>
        <span className="text-[var(--line)]">•</span>
        <a href="/privacy/" target="_blank" rel="noopener" className="underline hover:text-[var(--ink)]">
          {lang === 'ar' ? 'سياسة الخصوصية' : 'Privacy'}
        </a>
        <span className="text-[var(--line)]">•</span>
        <button
          type="button"
          onClick={handleShare}
          className="underline hover:text-[var(--ink)] cursor-pointer"
        >
          {feedback === 'copied'
            ? lang === 'ar'
              ? 'تم نسخ الرابط ✓'
              : 'Link copied ✓'
            : feedback === 'shared'
              ? lang === 'ar'
                ? 'تمت المشاركة ✓'
                : 'Shared ✓'
              : lang === 'ar'
                ? 'شارك التطبيق'
                : 'Share app'}
        </button>
      </div>
      <div className="flex items-center justify-center pt-0.5">
        <span className="bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-400 font-mono px-2.5 py-0.5 rounded-md text-[10px] font-semibold shadow-2xs">
          {lang === 'ar' ? `الإصدار ${APP_VERSION}` : `Version ${APP_VERSION}`}
        </span>
      </div>
    </footer>
  );
};
