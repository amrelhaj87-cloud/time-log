import React from 'react';
import { BookOpen, Cloud, Sparkles, X } from 'lucide-react';

interface OnboardingBannersProps {
  showWelcome: boolean;
  showCloudNudge: boolean;
  loggedCount: number;
  lang: 'ar' | 'en';
  onStartLogging: () => void;
  onOpenGuide: () => void;
  onDismissWelcome: () => void;
  onOpenAuth: () => void;
  onDismissCloudNudge: () => void;
}

/**
 * Progressive, low-noise onboarding banners:
 * 1) A compact welcome card on a guest's first empty day (auto-retires once logged).
 * 2) A single-row cloud backup nudge once a guest has logged 3+ hours.
 */
export const OnboardingBanners: React.FC<OnboardingBannersProps> = ({
  showWelcome,
  showCloudNudge,
  loggedCount,
  lang,
  onStartLogging,
  onOpenGuide,
  onDismissWelcome,
  onOpenAuth,
  onDismissCloudNudge
}) => {
  if (!showWelcome && !showCloudNudge) return null;
  const ar = lang === 'ar';

  return (
    <div className="no-print">
      {showWelcome && (
        <div
          role="region"
          aria-label={ar ? 'مرحباً بك في سجل الوقت' : 'Welcome to Time Log'}
          className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-3.5 mb-3.5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-[var(--ink)] leading-snug">
                {ar
                  ? 'ابدأ فوراً بدون تسجيل — شغلك يُحفظ هنا تلقائياً'
                  : 'Start immediately with no sign-in — saved automatically here'}
              </p>
              <p className="text-[11px] text-[var(--ink-soft)] mt-0.5">
                {ar
                  ? 'اضغط Enter بعد الكتابة للتصنيف، وسجّل دخولك متى ما حبيت لمزامنة بياناتك على كل أجهزتك وحمايتها سحابياً ☁️'
                  : 'Press Enter after typing to tag, and sign in anytime to back up & sync across all your devices ☁️'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
            <button
              type="button"
              onClick={onStartLogging}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer whitespace-nowrap"
            >
              {ar ? 'ابدأ بساعتك الآن ✍️' : 'Log this hour ✍️'}
            </button>
            <button
              type="button"
              onClick={onOpenGuide}
              className="px-2.5 py-1.5 rounded-xl bg-[var(--bg)] hover:bg-[var(--card-subtle)] border border-[var(--line)] text-[var(--ink)] text-xs font-semibold inline-flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>{ar ? 'دليل سريع' : 'Quick guide'}</span>
            </button>
            <button
              type="button"
              onClick={onDismissWelcome}
              aria-label={ar ? 'إخفاء الترحيب' : 'Dismiss welcome'}
              title={ar ? 'إخفاء' : 'Dismiss'}
              className="p-1.5 rounded-lg text-[var(--ink-soft)] hover:text-rose-500 hover:bg-[var(--bg)] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {showCloudNudge && (
        <div
          role="region"
          aria-label={ar ? 'حفظ بياناتك سحابياً' : 'Cloud backup reminder'}
          className="bg-[var(--card)] border border-indigo-200 dark:border-indigo-800/60 rounded-2xl px-3.5 py-2.5 mb-3.5 shadow-xs flex flex-wrap items-center justify-between gap-2 animate-in fade-in"
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Cloud className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span className="text-xs font-semibold text-[var(--ink)] leading-snug">
              {ar
                ? `أحسنت! سجّلت ${loggedCount} ساعات — اربط حسابك بجوجل لحفظ بياناتك ومزامنتها بين أجهزتك`
                : `Nice! You've logged ${loggedCount} hours — connect Google to back up and sync across devices`}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-3 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer whitespace-nowrap"
            >
              {ar ? 'تسجيل الدخول' : 'Sign in'}
            </button>
            <button
              type="button"
              onClick={onDismissCloudNudge}
              aria-label={ar ? 'إخفاء التذكير' : 'Dismiss reminder'}
              title={ar ? 'لاحقاً' : 'Later'}
              className="p-1 rounded-lg text-[var(--ink-soft)] hover:text-rose-500 hover:bg-[var(--bg)] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
