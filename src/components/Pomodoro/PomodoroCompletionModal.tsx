import React from 'react';
import { CheckCircle2, Sparkles, Tag as TagIcon, X } from 'lucide-react';
import { STRINGS, TAGS_CONFIG, TAG_SHORT_LABELS } from '../../constants/config';
import { TagCode } from '../../types';
import { PomodoroSplit } from '../../utils/dateUtils';
import { POMO_TAG_KEYS, formatLinkedTaskProgressLine } from '../../utils/pomodoroHelpers';

interface LinkedTaskSummary {
  label: string;
  tag: TagCode;
  spentMins?: number;
  estimateMins?: number;
}

interface PomodoroCompletionModalProps {
  lastCompletedMins: number;
  pendingSplits: PomodoroSplit[];
  linkedTask?: LinkedTaskSummary | null;
  taskFinished: boolean;
  onChangeTaskFinished: (finished: boolean) => void;
  selectedTag: TagCode;
  onSelectTag: (tag: TagCode) => void;
  showDiscardConfirm: boolean;
  onChangeShowDiscardConfirm: (show: boolean) => void;
  onConfirmAndSave: () => void;
  onDiscardCompleted: () => void;
  lang: 'ar' | 'en';
}

export const PomodoroCompletionModal: React.FC<PomodoroCompletionModalProps> = ({
  lastCompletedMins,
  pendingSplits,
  linkedTask,
  taskFinished,
  onChangeTaskFinished,
  selectedTag,
  onSelectTag,
  showDiscardConfirm,
  onChangeShowDiscardConfirm,
  onConfirmAndSave,
  onDiscardCompleted,
  lang
}) => {
  const t = STRINGS[lang];

  return (
    <div className="fixed inset-0 z-60 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-2xl text-center flex flex-col items-center gap-3.5 animate-in zoom-in-95 relative">
        {/* Top Close (X) Button to prompt Discard Confirmation */}
        <button
          type="button"
          onClick={() => onChangeShowDiscardConfirm(true)}
          className="absolute top-4 end-4 p-1.5 rounded-xl bg-[var(--bg)] hover:bg-[var(--card-subtle)] border border-[var(--line)] text-[var(--ink-soft)] hover:text-rose-500 transition-all cursor-pointer"
          title={lang === 'ar' ? 'إلغاء الجلسة دون تسجيل' : 'Cancel session without saving'}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-500 flex items-center justify-center text-2xl">
          🎉
        </div>

        <div>
          <h3 className="text-lg font-bold text-[var(--ink)]">{t.pomoCompleteTitle}</h3>
          <p className="text-xs text-[var(--ink-soft)] mt-1">
            {lang === 'ar'
              ? `أنجزت جلسة تركيز مدتها ${lastCompletedMins} دقيقة بنجاح!`
              : `You completed a ${lastCompletedMins} min focus session!`}
          </p>

          {/* Smart 15-min Hour Split indicator */}
          {pendingSplits.length > 1 ? (
            <div className="mt-2.5 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-semibold flex flex-col items-center gap-1 shadow-2xs">
              <div className="flex items-center gap-1.5 font-bold">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                <span>
                  {lang === 'ar'
                    ? 'تقسيم ذكي بين الساعات (بلوكات ١٥ دقيقة):'
                    : 'Smart Hour Split (15m blocks):'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono">
                {pendingSplits.map((s) => (
                  <span
                    key={s.hourKey}
                    className="bg-[var(--card)] px-2 py-0.5 rounded-md border border-indigo-300 dark:border-indigo-700"
                  >
                    {s.minutes}m @ {s.hourKey}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 dark:bg-slate-800/60 border border-[var(--line)] text-[var(--ink-soft)] rounded-full text-xs font-medium">
              <span>
                {lang === 'ar'
                  ? `سيتم التدوين في ساعة: ${pendingSplits[0]?.hourKey || ''}`
                  : `Will be logged to: ${pendingSplits[0]?.hourKey || ''}`}
              </span>
            </div>
          )}
        </div>

        {/* #48: linked task — add the minutes and ask whether it's finished */}
        {linkedTask && (
          <div className="w-full bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 rounded-2xl p-3 text-start flex flex-col gap-2">
            <div className="text-[11px] text-[var(--ink-soft)]">
              <span className="font-bold text-[var(--ink)]">🔗 {linkedTask.label}</span>
              <span className="block mt-0.5">
                {formatLinkedTaskProgressLine(linkedTask, lastCompletedMins, lang)}
              </span>
            </div>
            <div className="text-xs font-bold text-[var(--ink)]">
              {lang === 'ar' ? 'هل أنهيت هذه المهمة؟' : 'Did you finish this task?'}
            </div>
            <div className="grid grid-cols-2 gap-1.5" role="radiogroup">
              <button
                type="button"
                role="radio"
                aria-checked={!taskFinished}
                onClick={() => onChangeTaskFinished(false)}
                className={`py-1.5 px-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  !taskFinished
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                    : 'border-[var(--line)] bg-[var(--card)] text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                {lang === 'ar' ? '⏳ ليس بعد، سأكمل' : '⏳ Not yet'}
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={taskFinished}
                onClick={() => onChangeTaskFinished(true)}
                className={`py-1.5 px-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  taskFinished
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                    : 'border-[var(--line)] bg-[var(--card)] text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                {lang === 'ar' ? '✅ نعم، اشطبها' : '✅ Yes, strike it'}
              </button>
            </div>
          </div>
        )}

        {/* Tag Selection for Logging */}
        <div className="w-full bg-[var(--bg)] border border-[var(--line)] rounded-2xl p-3 text-start">
          <label className="block text-[11px] font-bold text-[var(--ink-soft)] mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <TagIcon className="w-3.5 h-3.5 text-indigo-500" />
              {lang === 'ar' ? 'اختر تصنيف النشاط (التاق):' : 'Select Activity Tag:'}
            </span>
            <span className="text-[10px] text-indigo-500 font-mono font-bold">
              {selectedTag} - {TAGS_CONFIG[selectedTag]?.fullTitle[lang]}
            </span>
          </label>
          <div className="grid grid-cols-5 gap-1.5">
            {POMO_TAG_KEYS.map((tagKey) => {
              const cfg = TAGS_CONFIG[tagKey];
              const isSelected = selectedTag === tagKey;
              const shortLabel = TAG_SHORT_LABELS[tagKey]?.[lang] || tagKey;
              return (
                <button
                  key={tagKey}
                  type="button"
                  onClick={() => onSelectTag(tagKey)}
                  title={cfg.fullTitle[lang]}
                  className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs ring-2 ring-indigo-500/30'
                      : 'border-[var(--line)] bg-[var(--card)] text-[var(--ink-soft)] hover:text-[var(--ink)] hover:bg-[var(--bg)]'
                  }`}
                >
                  <span className="font-mono text-xs font-black">{tagKey}</span>
                  <span className="text-[11px] font-semibold tracking-tight">{shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Area: Either Normal (Save VS Cancel) or Confirmation Dialog */}
        {showDiscardConfirm ? (
          <div className="w-full bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/70 rounded-2xl p-4 text-center flex flex-col items-center gap-2.5 animate-in fade-in zoom-in-95">
            <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-300 flex items-center justify-center text-lg">
              ⚠️
            </div>
            <div>
              <h4 className="text-sm font-bold text-rose-900 dark:text-rose-200">
                {lang === 'ar'
                  ? 'هل أنت متأكد من إلغاء الجلسة؟'
                  : 'Are you sure you want to discard this session?'}
              </h4>
              <p className="text-xs text-rose-700 dark:text-rose-300/80 mt-1">
                {lang === 'ar'
                  ? 'سيتم حذف الجلسة دون تدوين أي دقائق في جدول اليوم.'
                  : 'The session will be discarded without logging any minutes to your schedule.'}
              </p>
            </div>
            <div className="flex items-center gap-2 w-full pt-1">
              <button
                type="button"
                onClick={onDiscardCompleted}
                className="flex-1 py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95 flex items-center justify-center gap-1.5"
              >
                <X className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'نعم، إلغاء وحذف' : 'Yes, Discard'}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeShowDiscardConfirm(false)}
                className="flex-1 py-2 px-3 rounded-xl bg-[var(--card)] hover:bg-[var(--bg)] border border-[var(--line)] text-[var(--ink)] text-xs font-bold transition-all cursor-pointer active:scale-95"
              >
                <span>{lang === 'ar' ? 'تراجع والعودة' : 'Go Back'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center gap-2 w-full pt-1">
            <button
              type="button"
              onClick={onConfirmAndSave}
              className="flex-1 w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/20 active:scale-98"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{lang === 'ar' ? 'تسجيل الجلسة' : 'Save Session'}</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeShowDiscardConfirm(true)}
              className="w-full sm:w-auto py-2.5 px-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800/60 text-rose-600 dark:text-rose-300 hover:text-rose-700 dark:hover:text-rose-100 text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 active:scale-98"
              title={
                lang === 'ar'
                  ? 'إلغاء الجلسة دون تدوين أي شيء في الجدول'
                  : 'Cancel session without writing to schedule'
              }
            >
              <X className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'إلغاء الجلسة' : 'Cancel Session'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
