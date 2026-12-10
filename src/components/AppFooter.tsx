import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Check, Copy, Heart, MessageCircle, Share2, Smartphone } from 'lucide-react';
import { APP_VERSION, STRINGS } from '../constants/config';
import { buildWhatsAppShareUrl, copyShareMessage } from '../utils/shareApp';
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

/** Page footer: 6 compact action buttons, Share WhatsApp/Copy popover, and 2-row legal/meta strip. */
export const AppFooter: React.FC<AppFooterProps> = ({
  lang,
  onOpenGuide,
  onOpenContact,
  onOpenPwaModal
}) => {
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareMenuRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    if (!shareMenuOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (shareMenuRef.current && !shareMenuRef.current.contains(e.target as Node)) {
        setShareMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShareMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [shareMenuOpen]);

  const handleCopyShare = async () => {
    const ok = await copyShareMessage(lang);
    setShareMenuOpen(false);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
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

  const secondaryBtnClass =
    'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-indigo-200/80 dark:border-indigo-800/60 bg-[var(--card)] text-[var(--ink)] hover:border-indigo-400 dark:hover:border-indigo-500 transition-all shadow-2xs cursor-pointer active:scale-95';

  return (
    <footer className="mt-1.5 mb-0 no-print select-none rounded-2xl border border-[var(--line)] shadow-2xs">
      {/* Top theme-aware action band (#57) */}
      <div className="bg-indigo-50/90 dark:bg-indigo-950/35 px-3 sm:px-5 py-3 text-center rounded-t-2xl">
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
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
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all shadow-xs ${
              liked
                ? 'bg-rose-600 text-white cursor-default'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer active:scale-95'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 shrink-0 ${liked ? 'fill-current' : ''}`} />
            <span>
              {lang === 'ar'
                ? liked
                  ? 'شكراً!'
                  : 'أعجبني'
                : liked
                  ? 'Thanks!'
                  : 'Like'}
            </span>
            {likeCount !== null && (
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-white/20 text-white">
                {formatLikeCount(likeCount, lang)}
              </span>
            )}
          </button>

          <button type="button" onClick={onOpenContact} className={secondaryBtnClass}>
            <MessageCircle className="w-3.5 h-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <span>{lang === 'ar' ? 'اقتراح أو رسالة' : 'Feedback'}</span>
          </button>

          {/* Share popover trigger (WhatsApp or Copy) */}
          <div ref={shareMenuRef} className="relative inline-flex">
            <button
              type="button"
              onClick={() => setShareMenuOpen((prev) => !prev)}
              aria-expanded={shareMenuOpen}
              aria-haspopup="menu"
              className={secondaryBtnClass}
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Share2 className="w-3.5 h-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
              )}
              <span>
                {copied
                  ? lang === 'ar'
                    ? 'تم النسخ ✓'
                    : 'Copied ✓'
                  : lang === 'ar'
                    ? 'شارك'
                    : 'Share'}
              </span>
            </button>

            {shareMenuOpen && (
              <div
                role="menu"
                className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-40 min-w-[176px] rounded-xl border border-[var(--line)] bg-[var(--card)] shadow-lg p-1.5 flex flex-col gap-1 text-start animate-in fade-in zoom-in-95 duration-150"
              >
                <a
                  href={buildWhatsAppShareUrl(lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  onClick={() => setShareMenuOpen(false)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[var(--ink)] hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{lang === 'ar' ? 'مشاركة في واتساب' : 'Share on WhatsApp'}</span>
                </a>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleCopyShare}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[var(--ink)] hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Copy className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <span>{lang === 'ar' ? 'نسخ الرسالة والرابط' : 'Copy link & message'}</span>
                </button>
              </div>
            )}
          </div>

          <button type="button" onClick={onOpenGuide} className={secondaryBtnClass}>
            <BookOpen className="w-3.5 h-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <span>{lang === 'ar' ? 'دليل تسجيل الوقت' : 'Time Log Guide'}</span>
          </button>

          <KofiButton username="zerocold" lang={lang} variant="compact" />

          {/* Placed last so hiding it when running as an installed PWA doesn't shift sibling buttons */}
          {!isStandalone && (
            <button type="button" onClick={onOpenPwaModal} className={secondaryBtnClass}>
              <Smartphone className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>{lang === 'ar' ? 'تثبيت التطبيق' : 'Install App'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom minimalist strip */}
      <div className="bg-[var(--card)] border-t border-[var(--line)] px-4 py-2.5 text-center flex flex-col items-center justify-center gap-1.5 text-[11px] text-[var(--ink-soft)] rounded-b-2xl">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <p className="text-[11px] text-[var(--ink-faint)] leading-relaxed">{STRINGS[lang].footer}</p>
          <span className="bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/70 text-indigo-700 dark:text-indigo-300 font-mono px-2 py-0.5 rounded-md text-[10px] font-bold shadow-2xs">
            {APP_VERSION}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] text-[var(--ink-soft)] pt-0.5">
          <span>{lang === 'ar' ? 'مفتوح المصدر (MIT)' : 'Open source (MIT)'}</span>
          <span aria-hidden="true" className="text-[var(--line)]">·</span>
          <span className="font-semibold text-[var(--ink)]">© 2026 zerocold</span>
          <span aria-hidden="true" className="text-[var(--line)]">·</span>
          <a
            href="/privacy/"
            target="_blank"
            rel="noopener"
            className="hover:text-[var(--ink)] underline-offset-2 hover:underline"
          >
            {lang === 'ar' ? 'سياسة الخصوصية' : 'Privacy'}
          </a>
        </div>
      </div>
    </footer>
  );
};
