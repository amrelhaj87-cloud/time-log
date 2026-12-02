import React from 'react';
import {
  Flame,
  Inbox,
  LayoutGrid,
  Moon,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Target
} from 'lucide-react';
import { DEFAULT_TAG_TARGETS, STRINGS, TAGS_CONFIG } from '../../constants/config';
import { TagTargets } from '../../types';
import { clampTagTargetHours } from '../../utils/settingsHelpers';
import { SettingsSwitch } from './SettingsSwitch';

interface DisplayAndMindfulRowsProps {
  isDetailedView: boolean;
  onToggleDetailedView?: (enabled: boolean) => void;
  showFocusModeButton: boolean;
  onToggleShowFocusModeButton?: (enabled: boolean) => void;
  showGoldenGoal: boolean;
  onToggleShowGoldenGoal?: (enabled: boolean) => void;
  showPriorityMatrix: boolean;
  onToggleShowPriorityMatrix?: (enabled: boolean) => void;
  showTodoInbox: boolean;
  onToggleShowTodoInbox?: (enabled: boolean) => void;
  onToggleAllPlanningSuite?: (enabled: boolean) => void;
  morningNudgeEnabled: boolean;
  onToggleMorningNudge?: (enabled: boolean) => void;
  eveningWrapUpEnabled: boolean;
  onToggleEveningWrapUp?: (enabled: boolean) => void;
  tagTargets: TagTargets;
  onChangeTagTargets?: (targets: TagTargets) => void;
  showStreakBadge: boolean;
  onToggleStreakBadge?: (enabled: boolean) => void;
  devToolsEnabled: boolean;
  onToggleDevTools: (enabled: boolean) => void;
  lang: 'ar' | 'en';
}

/**
 * Direct fragment children of `.settings-flat`:
 * View & focus toggles, Planning/Goals/Inbox suite, Morning Nudge, Evening Wrap-up,
 * Daily Target Quotas, Streak badge, and Advanced Tools toolbar.
 */
export const DisplayAndMindfulRows: React.FC<DisplayAndMindfulRowsProps> = ({
  isDetailedView,
  onToggleDetailedView,
  showFocusModeButton,
  onToggleShowFocusModeButton,
  showGoldenGoal,
  onToggleShowGoldenGoal,
  showPriorityMatrix,
  onToggleShowPriorityMatrix,
  showTodoInbox,
  onToggleShowTodoInbox,
  onToggleAllPlanningSuite,
  morningNudgeEnabled,
  onToggleMorningNudge,
  eveningWrapUpEnabled,
  onToggleEveningWrapUp,
  tagTargets,
  onChangeTagTargets,
  showStreakBadge,
  onToggleStreakBadge,
  devToolsEnabled,
  onToggleDevTools,
  lang
}) => {
  const t = STRINGS[lang];

  const planningItems = [
    {
      key: 'golden',
      checked: showGoldenGoal,
      onToggle: onToggleShowGoldenGoal,
      icon: <Sparkles className="w-3.5 h-3.5" />,
      iconBg: 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400',
      label: lang === 'ar' ? 'الهدف الذهبي لليوم' : 'Golden Goal (The One Thing)',
      sub: lang === 'ar' ? 'بطاقة أهم إنجاز لليوم أسفل الساعات' : 'Single top goal card below hours'
    },
    {
      key: 'matrix',
      checked: showPriorityMatrix,
      onToggle: onToggleShowPriorityMatrix,
      icon: <LayoutGrid className="w-3.5 h-3.5" />,
      iconBg: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400',
      label: lang === 'ar' ? 'مصفوفة الأولويات (المربعات الـ 4)' : 'Priority Matrix (4 Quadrants)',
      sub:
        lang === 'ar'
          ? 'المربعات الأربعة لفرز المهام وترحيلها'
          : 'Eisenhower 4-quadrant tasks & rollover'
    },
    {
      key: 'inbox',
      checked: showTodoInbox,
      onToggle: onToggleShowTodoInbox,
      icon: <Inbox className="w-3.5 h-3.5" />,
      iconBg: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400',
      label: lang === 'ar' ? 'صندوق الأفكار والمهام' : 'Ideas & Tasks Inbox (Brain Dump)',
      sub:
        lang === 'ar'
          ? 'زر الأفكار والمهام في الترويسة واختصار Alt+T'
          : 'Header Inbox drawer & Alt+T shortcut'
    }
  ];
  const enabledCount = planningItems.filter((item) => item.checked).length;
  const masterChecked = enabledCount > 0;

  return (
    <>
      {/* Detailed View / Week Strip Toggle */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-[var(--ink)] block">
              {lang === 'ar' ? 'عرض شريط الأيام والإحصائيات (تفصيلي)' : 'Detailed Week & Tag Stats'}
            </h4>
            <span className="text-[11px] text-[var(--ink-soft)]">
              {isDetailedView
                ? lang === 'ar'
                  ? 'مفعل (شريط الأسبوع ظاهر)'
                  : 'Detailed (Visible)'
                : lang === 'ar'
                  ? 'معطل (مدمج - شريط الأسبوع مخفي)'
                  : 'Compact (Hidden)'}
            </span>
          </div>
        </div>
        <SettingsSwitch checked={isDetailedView} onChange={(next) => onToggleDetailedView?.(next)} />
      </div>

      {/* Focus Mode Button Toggle */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-[var(--ink)] block">{t.focusModeLabel}</h4>
            <span className="text-[11px] text-[var(--ink-soft)]">
              {showFocusModeButton
                ? lang === 'ar'
                  ? 'مفعل (يظهر زر البومودورو)'
                  : 'Visible'
                : lang === 'ar'
                  ? 'معطل (مخفي)'
                  : 'Hidden'}
            </span>
          </div>
        </div>
        <SettingsSwitch
          checked={showFocusModeButton}
          onChange={(next) => onToggleShowFocusModeButton?.(next)}
        />
      </div>

      {/* Unified Planning, Goals & Tasks Suite Toggle Card (Master + 3 Sub-toggles) */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex flex-col gap-3 shadow-xs sm:col-span-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="font-bold text-xs text-[var(--ink)] block">
                {lang === 'ar' ? 'منظومة التخطيط والأهداف والمهام' : 'Planning, Goals & Tasks Suite'}
              </h4>
              <span className="text-[11px] text-[var(--ink-soft)] block">
                {enabledCount === 3
                  ? lang === 'ar'
                    ? 'الكل مفعل (الذهبي + المصفوفات الـ 4 + الأفكار والمهام)'
                    : 'All active (Golden Goal + 4 Quadrants + Inbox)'
                  : enabledCount === 0
                    ? lang === 'ar'
                      ? 'معطل بالكامل (عرض جدول الساعات الصافي فقط)'
                      : 'All hidden (clean timeline view only)'
                    : lang === 'ar'
                      ? `مفعل جزئياً (${enabledCount} من 3 عناصر)`
                      : `Partially active (${enabledCount} of 3)`}
              </span>
            </div>
          </div>
          <SettingsSwitch
            checked={masterChecked}
            onChange={(next) => onToggleAllPlanningSuite?.(next)}
            title={
              lang === 'ar'
                ? 'تشغيل أو إيقاف العناصر الثلاثة دفعة واحدة'
                : 'Toggle all 3 planning tools together'
            }
          />
        </div>

        <div className="border-t border-dashed border-[var(--line)] pt-2.5 flex flex-col gap-2 ps-1">
          {planningItems.map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-[var(--card)] border border-[var(--line)]"
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className={`p-1.5 rounded-md shrink-0 ${item.iconBg}`}>{item.icon}</div>
                <div className="min-w-0">
                  <span className="font-semibold text-[11px] text-[var(--ink)] block">{item.label}</span>
                  <span className="text-[10px] text-[var(--ink-faint)] block">{item.sub}</span>
                </div>
              </div>
              <SettingsSwitch
                size="sm"
                checked={item.checked}
                onChange={(next) => item.onToggle?.(next)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Morning Nudge Toggle */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
            <Sun className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-[var(--ink)] block">
              {lang === 'ar' ? 'همسة الصباح (تحليل إنجاز أمس)' : 'Morning Nudge (Yesterday Review)'}
            </h4>
            <span className="text-[11px] text-[var(--ink-soft)]">
              {morningNudgeEnabled
                ? lang === 'ar'
                  ? 'مفعل (يظهر بين 8ص و 2م مرة باليوم)'
                  : 'Active (8 AM - 2 PM once daily)'
                : lang === 'ar'
                  ? 'معطل'
                  : 'Disabled'}
            </span>
          </div>
        </div>
        <SettingsSwitch
          checked={morningNudgeEnabled}
          onChange={(next) => onToggleMorningNudge?.(next)}
        />
      </div>

      {/* Evening Wrap-up Toggle */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
            <Moon className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-[var(--ink)] block">
              {lang === 'ar' ? 'حصاد المساء (مراجعة اليوم المنتهي)' : 'Evening Wrap-up (Yesterday Review)'}
            </h4>
            <span className="text-[11px] text-[var(--ink-soft)]">
              {eveningWrapUpEnabled
                ? lang === 'ar'
                  ? 'مفعل (يظهر من 5 صباحاً مرة لكل يوم)'
                  : 'Active (from 5 AM, once per day)'
                : lang === 'ar'
                  ? 'معطل'
                  : 'Disabled'}
            </span>
          </div>
        </div>
        <SettingsSwitch
          checked={eveningWrapUpEnabled}
          onChange={(next) => onToggleEveningWrapUp?.(next)}
        />
      </div>

      {/* Target Hours Quota / Weights Card */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex flex-col gap-2.5 shadow-xs sm:col-span-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
              <Target className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-xs text-[var(--ink)]">
                {lang === 'ar'
                  ? 'الأوزان اليومية المستهدفة (ساعات لكل جانب)'
                  : 'Daily Target Quotas (Hours per Tag)'}
              </h4>
              <span className="text-[10px] text-[var(--ink-soft)]">
                {lang === 'ar'
                  ? 'مؤشر استرشادي يساعد في تقييم توازنك اليومي في همسة الصباح والتقارير'
                  : 'Mindful target guide to assess daily balance in morning nudge & stats'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onChangeTagTargets?.(DEFAULT_TAG_TARGETS)}
            className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            {lang === 'ar' ? 'استعادة الافتراضي' : 'Reset Defaults'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1 border-t border-[var(--line)]">
          {(['E', 'V', 'R', 'S', 'SC'] as const).map((code) => {
            const cfg = TAGS_CONFIG[code];
            const currentVal = tagTargets[code] !== undefined ? tagTargets[code] : DEFAULT_TAG_TARGETS[code];
            return (
              <div
                key={code}
                className="bg-[var(--card)] border border-[var(--line)] rounded-xl p-2 flex flex-col items-center gap-1 shadow-2xs"
              >
                <div className="flex items-center gap-1">
                  <span className="text-xs font-black" style={{ color: cfg.color }}>
                    {code}
                  </span>
                  <span className="text-[11px] font-bold text-[var(--ink)] truncate max-w-[70px]">
                    {cfg.fullTitle[lang].split(' ')[0]}
                  </span>
                </div>
                <div className="flex items-center gap-1 w-full justify-center">
                  <input
                    type="number"
                    min="0"
                    max="16"
                    value={currentVal}
                    onChange={(e) => {
                      const val = clampTagTargetHours(e.target.value);
                      onChangeTagTargets?.({ ...tagTargets, [code]: val });
                    }}
                    className="w-12 text-center font-mono font-bold text-xs bg-[var(--bg)] border border-[var(--line)] rounded-lg py-0.5 text-[var(--ink)] outline-hidden focus:border-indigo-500"
                  />
                  <span className="text-[10px] font-mono text-[var(--ink-soft)]">
                    {lang === 'ar' ? 'س' : 'h'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Streak Flame Badge Toggle */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-orange-50 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-[var(--ink)] block">{t.streakSettingLabel}</h4>
            <span className="text-[11px] text-[var(--ink-soft)]">
              {showStreakBadge
                ? lang === 'ar'
                  ? 'مفعل'
                  : 'Enabled'
                : lang === 'ar'
                  ? 'معطل'
                  : 'Disabled'}
            </span>
          </div>
        </div>
        <SettingsSwitch checked={showStreakBadge} onChange={(next) => onToggleStreakBadge?.(next)} />
      </div>

      {/* Advanced Tools Toolbar Toggle */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-[var(--ink)] block">{t.devToolsSectionTitle}</h4>
            <span className="text-[11px] text-[var(--ink-soft)]">
              {devToolsEnabled
                ? lang === 'ar'
                  ? 'مفعل'
                  : 'Enabled'
                : lang === 'ar'
                  ? 'معطل'
                  : 'Disabled'}
            </span>
          </div>
        </div>
        <SettingsSwitch checked={devToolsEnabled} onChange={(next) => onToggleDevTools(next)} />
      </div>
    </>
  );
};
