import React, { useState, useEffect, useRef, useMemo } from 'react';
import { HourEntry, TagCode, SleepSettings } from '../types';
import { HOUR_LABELS, HOUR_PERIODS, SLEEP_ALLOWED_KEYS, STRINGS, HOURS_LIST, TAGS_CONFIG } from '../constants/config';
import { getCurrentHourKey } from '../utils/dateUtils';
import { buildHourFrequencyCatalog, matchHourSuggestions } from '../utils/searchUtils';
import { resolveTargetHourAndPeriod } from '../utils/onboardingHelpers';
import { TagPicker } from './TagPicker';
import { ChevronDown, ChevronUp, ArrowDown, Moon, Sparkles, X, Check, Calendar } from 'lucide-react';

interface HoursListProps {
  hoursData: Record<string, HourEntry>;
  onChangeHour: (key: string, text: string, tag: TagCode, immediate?: boolean) => void;
  onCopyDown: (sourceKey: string, targetKey: string) => void;
  sleepSettings: SleepSettings;
  isSleepExceptionToday: boolean;
  onToggleSleepException: () => void;
  sleepHourKeys: string[];
  isToday: boolean;
  uid?: string | null;
  googleCalendarEvents?: Record<string, { text: string; tag: TagCode }>;
  onDismissCalendarEvent?: (key: string) => void;
  onBatchApplyCalendarEvents?: () => void;
  hasGoldenGoal?: boolean;
  isFocusMode?: boolean;
  lang: 'ar' | 'en';
}

export const HoursList: React.FC<HoursListProps> = ({
  hoursData,
  onChangeHour,
  onCopyDown,
  sleepSettings,
  isSleepExceptionToday,
  onToggleSleepException,
  sleepHourKeys,
  isToday,
  uid = null,
  googleCalendarEvents = {},
  onDismissCalendarEvent,
  onBatchApplyCalendarEvents,
  hasGoldenGoal = false,
  isFocusMode = false,
  lang
}) => {
  const t = STRINGS[lang];
  const [focusedHourKey, setFocusedHourKey] = useState<string | null>(null);
  const [dismissedQueryKey, setDismissedQueryKey] = useState<string | null>(null);

  const frequencyCatalog = useMemo(
    () => (focusedHourKey ? buildHourFrequencyCatalog(uid) : []),
    [uid, focusedHourKey]
  );

  const showSleepBlock = sleepSettings.enabled && sleepHourKeys.length > 0 && !isSleepExceptionToday;
  const visibleHoursList = HOURS_LIST.filter(
    (k) => !sleepHourKeys.includes(k) || (showSleepBlock && isSleepExceptionToday)
  );
  const focusTargetConfigRef = useRef({ showSleepBlock, sleepHourKeys, visibleHoursList });
  focusTargetConfigRef.current = { showSleepBlock, sleepHourKeys, visibleHoursList };

  // State for which periods are collapsed: open the active period on today (with sleep-window fallback)
  const [collapsedPeriods, setCollapsedPeriods] = useState<Record<string, boolean>>(() => {
    if (isToday) {
      const { periodId: activePeriodId } = resolveTargetHourAndPeriod(
        getCurrentHourKey(),
        visibleHoursList,
        sleepHourKeys,
        showSleepBlock
      );
      return {
        morning: activePeriodId !== 'morning',
        noon: activePeriodId !== 'noon',
        evening: activePeriodId !== 'evening',
        night: activePeriodId !== 'night'
      };
    }
    return {
      morning: true,
      noon: true,
      evening: true,
      night: true
    };
  });

  // Track if initial collapse has been executed
  const initialCollapseDoneRef = useRef(false);

  // If focus mode activated, uncollapse ONLY the active period, collapse all others
  useEffect(() => {
    if (isFocusMode && isToday) {
      const { showSleepBlock: sb, sleepHourKeys: shk, visibleHoursList: vhl } = focusTargetConfigRef.current;
      const { periodId: activePeriodId } = resolveTargetHourAndPeriod(
        getCurrentHourKey(),
        vhl,
        shk,
        sb
      );
      setCollapsedPeriods({
        morning: activePeriodId !== 'morning',
        noon: activePeriodId !== 'noon',
        evening: activePeriodId !== 'evening',
        night: activePeriodId !== 'night'
      });
    }
  }, [isFocusMode, isToday]);

  useEffect(() => {
    if (initialCollapseDoneRef.current) return;
    if (isToday) {
      initialCollapseDoneRef.current = true;
      const { showSleepBlock: sb, sleepHourKeys: shk, visibleHoursList: vhl } = focusTargetConfigRef.current;
      const { periodId: activePeriodId } = resolveTargetHourAndPeriod(
        getCurrentHourKey(),
        vhl,
        shk,
        sb
      );
      setCollapsedPeriods({
        morning: activePeriodId !== 'morning',
        noon: activePeriodId !== 'noon',
        evening: activePeriodId !== 'evening',
        night: activePeriodId !== 'night'
      });
    }
  }, [isToday, hasGoldenGoal]);

  // Listen for custom trigger to expand current period (with sleep fallback) and focus target hour
  useEffect(() => {
    const handleExpandAndFocus = (e: Event) => {
      const customEvt = e as CustomEvent<{ hourKey?: string }>;
      const rawKey = customEvt.detail?.hourKey || getCurrentHourKey();
      const { showSleepBlock: sb, sleepHourKeys: shk, visibleHoursList: vhl } = focusTargetConfigRef.current;
      const { hourKey: resolvedKey, periodId: targetPeriodId } = resolveTargetHourAndPeriod(
        rawKey,
        vhl,
        shk,
        sb
      );

      setCollapsedPeriods({
        morning: targetPeriodId !== 'morning',
        noon: targetPeriodId !== 'noon',
        evening: targetPeriodId !== 'evening',
        night: targetPeriodId !== 'night'
      });

      // Focus input
      setTimeout(() => {
        const inputEl = document.getElementById(`hour-input-${resolvedKey}`);
        if (inputEl) {
          inputEl.focus();
          inputEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 60);
    };

    window.addEventListener('expand-and-focus-hour', handleExpandAndFocus);
    return () => window.removeEventListener('expand-and-focus-hour', handleExpandAndFocus);
  }, []);

  const togglePeriod = (periodId: string) => {
    setCollapsedPeriods((prev) => ({
      ...prev,
      [periodId]: !prev[periodId]
    }));
  };

  // Sleep block time labels
  const startKey = sleepHourKeys[0] || '11pm';
  const endKey = sleepHourKeys[sleepHourKeys.length - 1] || '7am';
  const sleepStartLabel = HOUR_LABELS[lang][startKey] || startKey;
  const sleepEndLabel = HOUR_LABELS[lang][endKey] || endKey;
  const sleepHoursCount = sleepHourKeys.length;

  // Quick fill midnight sleep
  const handleQuickFillNightSleep = () => {
    const nightKeys = ['12am', '1am', '2am', '3am', '4am'];
    nightKeys.forEach((key) => {
      onChangeHour(key, lang === 'ar' ? 'نوم' : 'Sleep', 'SC');
    });
  };

  const navigateToHourKey = (targetKey: string) => {
    const existingInput = document.getElementById(`hour-input-${targetKey}`) as HTMLInputElement | null;
    if (existingInput) {
      existingInput.focus();
      return;
    }
    const targetPeriod = HOUR_PERIODS.find((p) => p.keys.includes(targetKey));
    if (targetPeriod) {
      setCollapsedPeriods((prev) => ({
        ...prev,
        [targetPeriod.id]: false
      }));
      setTimeout(() => {
        const inputEl = document.getElementById(`hour-input-${targetKey}`) as HTMLInputElement | null;
        if (inputEl) {
          inputEl.focus();
          inputEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 40);
    }
  };

  // Unapplied Google Calendar events for empty hour slots today
  const unappliedCalendarEvents = isToday
    ? Object.entries(googleCalendarEvents).filter(([k]) => !hoursData[k]?.text?.trim())
    : [];

  return (
    <div className="flex flex-col gap-3">
      {/* Batch Import Google Calendar Events Banner */}
      {isToday && unappliedCalendarEvents.length > 0 && onBatchApplyCalendarEvents && (
        <div className="bg-indigo-50/90 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800/80 rounded-2xl p-2.5 sm:p-3 flex items-center justify-between gap-3 shadow-xs transition-all select-none animate-in fade-in">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-indigo-600/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-xs text-indigo-950 dark:text-indigo-100 truncate">
                {lang === 'ar'
                  ? `مواعيد تقويم جوجل متاحة (${unappliedCalendarEvents.length})`
                  : `Google Calendar Events Available (${unappliedCalendarEvents.length})`}
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium text-indigo-700/80 dark:text-indigo-300/80 truncate">
                {lang === 'ar'
                  ? 'يمكنك تنزيل كافة المواعيد في الساعات الفارغة بنقرة واحدة'
                  : 'Import all events into empty hour slots with one click'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onBatchApplyCalendarEvents}
            className="bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-bold px-3 py-1.5 rounded-xl text-xs transition-all shadow-xs shrink-0 cursor-pointer flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'استيراد الكل الآن' : 'Import All'}</span>
          </button>
        </div>
      )}

      {/* Sleep Window Collapsed Block */}
      {showSleepBlock && (
        <div
          onClick={isToday ? onToggleSleepException : undefined}
          className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-xl p-2.5 sm:p-3 flex items-center justify-between gap-2 shadow-xs cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-500 transition-all select-none group min-w-0"
          title={isToday ? t.sleepBlockClickHint : undefined}
        >
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <span className="text-base sm:text-lg shrink-0">🌙</span>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-xs text-[var(--ink)] truncate">
                {t.sleepBlockLabel}
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium text-[var(--ink-soft)] truncate">
                {t.sleepBlockDetail(sleepStartLabel, sleepEndLabel, sleepHoursCount)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span className="bg-[var(--card)] border border-slate-200 dark:border-slate-700 text-[var(--ink)] px-2 py-0.5 rounded-full text-xs font-bold font-mono whitespace-nowrap">
              {sleepHoursCount}h
            </span>

            {isToday && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSleepException();
                }}
                className="bg-[var(--card)] hover:bg-indigo-600 hover:text-white border border-slate-200 dark:border-slate-700 rounded-lg px-2 sm:px-2.5 py-1 text-[10px] sm:text-[11px] font-medium text-[var(--ink-soft)] transition-all shadow-xs whitespace-nowrap cursor-pointer"
              >
                {t.sleepExceptionBtn}
              </button>
            )}
          </div>
        </div>
      )}

      {/* 4 Periods List */}
      {HOUR_PERIODS.map((period) => {
        // Filter out sleep hours unless exception is active
        const activeKeys = period.keys.filter(
          (k) => !sleepHourKeys.includes(k) || (showSleepBlock && isSleepExceptionToday)
        );

        if (activeKeys.length === 0) return null;

        const isCollapsed = !!collapsedPeriods[period.id];
        const filledCount = activeKeys.filter((k) => {
          const entry = hoursData[k];
          return entry && entry.text && entry.text.trim() !== '';
        }).length;

        const periodName = period.label[lang];
        const isPeriodCompleted = filledCount === activeKeys.length && activeKeys.length > 0;

        return (
          <div
            key={period.id}
            className="border border-slate-200/90 dark:border-slate-700/80 rounded-xl bg-[var(--card)] shadow-xs overflow-hidden transition-all"
          >
            {/* Period Header */}
            <div
              onClick={() => togglePeriod(period.id)}
              className={`px-3.5 py-2.5 flex items-center justify-between cursor-pointer select-none transition-colors ${
                isCollapsed
                  ? 'bg-slate-100 hover:bg-slate-200/70 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-900 dark:text-slate-100'
                  : 'bg-slate-100/90 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-750 border-b border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100'
              }`}
            >
              {/* Period Icon & Title */}
              <div className="flex items-center gap-2">
                <span className="text-base leading-none">{period.icon}</span>
                <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                  {periodName}
                </span>
                {isPeriodCompleted && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100/90 dark:bg-emerald-950/80 px-1.5 py-0.5 rounded-md">
                    <Check className="w-3 h-3" />
                    <span>{lang === 'ar' ? 'مكتمل' : 'Done'}</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {/* Night quick fill button */}
                {period.id === 'night' && !showSleepBlock && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleQuickFillNightSleep();
                    }}
                    className="bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 text-[10px] font-semibold px-2 py-0.5 rounded-lg hover:border-indigo-300 transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                    title={lang === 'ar' ? 'تعبئة 12-4 ص بنوم + تصنيف SC' : 'Fill 12am-4am with Sleep'}
                  >
                    <Moon className="w-3 h-3 text-[var(--sl-color)]" />
                    <span>{lang === 'ar' ? 'تعبئة نوم' : 'Fill Sleep'}</span>
                  </button>
                )}

                {/* Counter Badge */}
                <span className="text-[11px] font-bold font-mono bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white px-2 py-0.5 rounded-md shadow-2xs">
                  {lang === 'ar' ? `${filledCount} من ${activeKeys.length}` : `${filledCount}/${activeKeys.length}`}
                </span>

                {/* Collapse Chevron */}
                <div className="text-slate-700 dark:text-slate-300 p-0.5">
                  {isCollapsed ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronUp className="w-4 h-4" />
                  )}
                </div>
              </div>
            </div>

            {/* Period Body / Rows */}
            {!isCollapsed && (
              <div className="divide-y divide-slate-200 dark:divide-slate-700">
                {activeKeys.map((key) => {
                  const label = HOUR_LABELS[lang][key] || key;
                  const entry = hoursData[key] || { text: '', tag: '' };
                  const nextKey = HOURS_LIST[HOURS_LIST.indexOf(key) + 1];
                  const calEvent = isToday && !entry.text.trim() ? googleCalendarEvents[key] : null;
                  const isCurrentHour = isToday && key === getCurrentHourKey();
                  const showSuggestions =
                    focusedHourKey === key &&
                    entry.text.trim().length >= 2 &&
                    dismissedQueryKey !== `${key}:${entry.text}`;
                  const rowSuggestions = showSuggestions
                    ? matchHourSuggestions(frequencyCatalog, entry.text, 3)
                    : [];

                  return (
                    <div
                      key={key}
                      className={`px-3 py-2.5 flex items-center gap-2.5 transition-all group ${
                        isCurrentHour
                          ? isFocusMode
                            ? 'bg-indigo-100/90 dark:bg-indigo-950/70 border-s-4 border-s-indigo-600 dark:border-s-indigo-400 ring-2 ring-indigo-400/40 shadow-sm'
                            : 'bg-indigo-50/90 dark:bg-slate-800 border-s-4 border-s-indigo-600 dark:border-s-indigo-400'
                          : isFocusMode
                          ? 'opacity-85 hover:opacity-100 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      {/* Hour Label with High Contrast & Live Pulse Indicator */}
                      <div className="w-14 shrink-0 select-none flex items-center gap-1.5">
                        {isCurrentHour && (
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600 dark:bg-indigo-400"></span>
                          </span>
                        )}
                        <span
                          className={`text-xs font-bold font-mono ${
                            isCurrentHour
                              ? 'text-indigo-800 dark:text-indigo-300 font-extrabold'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {label}
                        </span>
                      </div>

                      {/* Input & Calendar Suggestions */}
                      <div className="flex-1 min-w-0 relative flex items-center">
                        <input
                          id={`hour-input-${key}`}
                          type="text"
                          autoComplete="off"
                          dir={lang === 'ar' ? 'rtl' : 'ltr'}
                          value={entry.text}
                          onFocus={() => setFocusedHourKey(key)}
                          onBlur={() => setFocusedHourKey((prev) => (prev === key ? null : prev))}
                          onChange={(e) => {
                            const val = e.target.value;
                            let newTag = entry.tag;

                            // Smart tag suggestion based on keywords
                            if (val.trim() !== '' && !newTag) {
                              const sleepKeywords = ['نوم', 'نام', 'انام', 'ينوم', 'نمت', 'النوم', 'sleep', 'slept'];
                              if (sleepKeywords.some((kw) => val.toLowerCase().includes(kw))) {
                                newTag = 'SC';
                              }
                            }
                            onChangeHour(key, val, newTag, false);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape' && rowSuggestions.length > 0) {
                              e.preventDefault();
                              e.stopPropagation();
                              setDismissedQueryKey(`${key}:${entry.text}`);
                              return;
                            }
                            if (e.key === 'Tab' && rowSuggestions.length > 0) {
                              e.preventDefault();
                              const top = rowSuggestions[0];
                              onChangeHour(key, top.text, top.tag || entry.tag, true);
                              setDismissedQueryKey(`${key}:${top.text}`);
                              return;
                            }
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              if (calEvent && !entry.text.trim()) {
                                onChangeHour(key, calEvent.text, calEvent.tag || entry.tag || 'E', true);
                              } else {
                                onChangeHour(key, entry.text, entry.tag, true);
                              }
                              // Fix 2: فتح قائمة التاقات تلقائياً بعد الضغط على Enter
                              setTimeout(() => {
                                const tagBtn = document.getElementById(`tag-picker-btn-hour-${key}`);
                                if (tagBtn) {
                                  tagBtn.click();
                                }
                              }, 70);
                            } else if ((e.key === 'Tab' || e.key === 'ArrowRight' || e.key === 'ArrowLeft') && calEvent && !entry.text.trim()) {
                              // Quick accept calendar ghost text
                              if (e.key === 'Tab') {
                                e.preventDefault();
                                onChangeHour(key, calEvent.text, calEvent.tag || entry.tag || 'E', true);
                              }
                            } else if (e.key === 'ArrowDown') {
                              const currentIdx = visibleHoursList.indexOf(key);
                              if (currentIdx >= 0 && currentIdx < visibleHoursList.length - 1) {
                                e.preventDefault();
                                navigateToHourKey(visibleHoursList[currentIdx + 1]);
                              }
                            } else if (e.key === 'ArrowUp') {
                              const currentIdx = visibleHoursList.indexOf(key);
                              if (currentIdx > 0) {
                                e.preventDefault();
                                navigateToHourKey(visibleHoursList[currentIdx - 1]);
                              }
                            }
                          }}
                          placeholder={
                            !calEvent
                              ? isCurrentHour || focusedHourKey === key
                                ? lang === 'ar'
                                  ? 'سجّل نشاطك هنا... (اضغط Enter للتصنيف)'
                                  : 'Log your activity... (Press Enter to tag)'
                                : t.hourPlaceholder
                              : ''
                          }
                          className="w-full text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 bg-transparent border-b border-transparent focus:border-indigo-500 outline-hidden py-1 px-1 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-400 relative z-10"
                        />

                        {/* Ghost Calendar Suggestion Pill (z-20 & pointer-events-auto on button so clicks/taps directly apply) */}
                        {calEvent && !entry.text && (
                          <div className="absolute inset-0 z-20 flex items-center justify-between px-1 pointer-events-none">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                onChangeHour(key, calEvent.text, calEvent.tag || entry.tag || 'E', true);
                                setTimeout(() => {
                                  const inputEl = document.getElementById(`hour-input-${key}`);
                                  inputEl?.focus();
                                }, 50);
                              }}
                              className="pointer-events-auto cursor-pointer text-xs text-indigo-700 dark:text-indigo-300 bg-indigo-50/95 dark:bg-indigo-950/90 hover:bg-indigo-100 dark:hover:bg-indigo-900 border border-dashed border-indigo-400 dark:border-indigo-600 px-2 py-0.5 rounded-md truncate max-w-[85%] select-none flex items-center gap-1.5 transition-all shadow-xs hover:scale-[1.01] active:scale-95 group/ghost text-start"
                              title={lang === 'ar' ? `موعد من Google Calendar: "${calEvent.text}" (انقر لتنزيله بالساعة)` : `Google Calendar Event: "${calEvent.text}" (Click to apply)`}
                            >
                              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 inline animate-pulse" />
                              <span className="font-semibold truncate">{calEvent.text}</span>
                              <span className="text-[10px] opacity-80 font-sans hidden sm:inline">({lang === 'ar' ? 'انقر للتنزيل' : 'click to apply'})</span>
                            </button>

                            {onDismissCalendarEvent && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  onDismissCalendarEvent(key);
                                }}
                                className="pointer-events-auto text-slate-400 hover:text-rose-500 p-1 rounded-md transition-colors opacity-70 hover:opacity-100 shrink-0 cursor-pointer"
                                title={lang === 'ar' ? 'إخفاء هذا الاقتراح' : 'Dismiss suggestion'}
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}

                        {/* Smart Frequent-Activity Autocomplete Dropdown */}
                        {rowSuggestions.length > 0 && (
                          <div
                            role="listbox"
                            className="absolute top-full inset-x-0 mt-1 z-30 bg-[var(--card)] border border-[var(--line)] rounded-xl shadow-xl p-1 flex flex-col gap-0.5 animate-in fade-in duration-100"
                          >
                            {rowSuggestions.map((s, idx) => {
                              const tagCfg = s.tag ? TAGS_CONFIG[s.tag] : null;
                              return (
                                <button
                                  key={s.normText}
                                  type="button"
                                  role="option"
                                  aria-selected={idx === 0}
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    onChangeHour(key, s.text, s.tag || entry.tag, true);
                                    setDismissedQueryKey(`${key}:${s.text}`);
                                  }}
                                  className={`w-full px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between gap-2 text-start transition-colors cursor-pointer ${
                                    idx === 0
                                      ? 'bg-indigo-50/80 dark:bg-indigo-950/50 text-[var(--ink)]'
                                      : 'hover:bg-[var(--bg)] text-[var(--ink)]'
                                  }`}
                                >
                                  <span className="font-medium truncate">{s.text}</span>
                                  <span className="flex items-center gap-1.5 shrink-0">
                                    {s.count > 1 && (
                                      <span className="text-[10px] font-mono text-[var(--ink-faint)]">
                                        ×{s.count}
                                      </span>
                                    )}
                                    {tagCfg && s.tag && (
                                      <span
                                        className="px-1.5 py-0.5 rounded text-[10px] font-bold font-mono"
                                        style={{
                                          backgroundColor: tagCfg.bgTint,
                                          color: tagCfg.color,
                                          border: `1px solid ${tagCfg.color}`
                                        }}
                                      >
                                        {s.tag}
                                      </span>
                                    )}
                                    {idx === 0 && (
                                      <kbd className="hidden sm:inline-block px-1 py-0.5 rounded bg-[var(--card)] border border-[var(--line)] text-[9px] font-mono text-[var(--ink-soft)]">
                                        Tab
                                      </kbd>
                                    )}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Tag Picker */}
                      <TagPicker
                        buttonId={`tag-picker-btn-hour-${key}`}
                        currentTag={entry.tag}
                        onSelect={(tag) => {
                          let newText = entry.text;
                          if (tag === 'SL' && !newText.trim()) {
                            newText = lang === 'ar' ? 'نوم طبيعي' : 'Natural sleep';
                          }
                          onChangeHour(key, newText, tag, true);
                        }}
                        disabledCodes={SLEEP_ALLOWED_KEYS.includes(key) ? [] : ['SL']}
                        hideSleepTag={sleepSettings.enabled}
                        lang={lang}
                      />

                      {/* Copy Down Button (Duplicate to next hour) */}
                      {nextKey && (
                        <button
                          type="button"
                          onClick={() => onCopyDown(key, nextKey)}
                          title={t.copyNextTooltip}
                          className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 px-1.5 py-1 rounded-md opacity-40 group-hover:opacity-100 hover:bg-indigo-50 dark:hover:bg-slate-700/80 border border-transparent hover:border-indigo-200 dark:hover:border-slate-600 transition-all shrink-0 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
