import React from 'react';
import { Cake, CalendarDays, Moon } from 'lucide-react';
import { STRINGS } from '../../constants/config';
import { AgeDisplayOpt, SleepSettings, WeekStartDay } from '../../types';
import { HOUR_SELECT_OPTIONS, computeSleepAndActiveHours } from '../../utils/settingsHelpers';
import { SettingsSwitch } from './SettingsSwitch';

interface ScheduleAndAgeRowsProps {
  weekStartDay: WeekStartDay;
  onChangeWeekStartDay: (day: WeekStartDay) => void;
  sleepSettings: SleepSettings;
  onChangeSleepSettings: (settings: SleepSettings) => void;
  showAgeBadge: boolean;
  onToggleAgeBadge?: (enabled: boolean) => void;
  birthDateInput: string;
  onChangeBirthDateInput: (val: string) => void;
  ageOptInput: AgeDisplayOpt;
  onChangeAgeOptInput: (opt: AgeDisplayOpt) => void;
  onSaveAge: (birthDate: string, opt: AgeDisplayOpt) => void;
  lang: 'ar' | 'en';
}

/**
 * Direct fragment children of `.settings-flat`:
 * Week Start Day, Sleep & Wake window, and Age & Birthday settings.
 */
export const ScheduleAndAgeRows: React.FC<ScheduleAndAgeRowsProps> = ({
  weekStartDay,
  onChangeWeekStartDay,
  sleepSettings,
  onChangeSleepSettings,
  showAgeBadge,
  onToggleAgeBadge,
  birthDateInput,
  onChangeBirthDateInput,
  ageOptInput,
  onChangeAgeOptInput,
  onSaveAge,
  lang
}) => {
  const t = STRINGS[lang];
  const { sleepHours, activeHours } = computeSleepAndActiveHours(sleepSettings);

  return (
    <>
      {/* Week Start Day Card */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex flex-col justify-between gap-2 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 shrink-0">
            <CalendarDays className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="font-bold text-xs text-[var(--ink)] block">{t.weekStartSectionTitle}</h4>
            <span className="text-[11px] text-[var(--ink-soft)] truncate block">
              {weekStartDay === 'saturday'
                ? t.optSaturday
                : weekStartDay === 'sunday'
                  ? t.optSunday
                  : t.optMonday}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1 pt-1.5 border-t border-[var(--line)]">
          {[
            { val: 'saturday' as const, label: t.optSaturday },
            { val: 'sunday' as const, label: t.optSunday },
            { val: 'monday' as const, label: t.optMonday }
          ].map((item) => {
            const isSelected = weekStartDay === item.val;
            return (
              <button
                key={item.val}
                type="button"
                onClick={() => onChangeWeekStartDay(item.val)}
                className={`py-1 px-1 rounded-lg border text-center font-bold text-[11px] transition-all cursor-pointer truncate ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                    : 'border-[var(--line)] bg-[var(--card)] hover:border-indigo-400 text-[var(--ink)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sleep & Wake Settings Card */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex flex-col justify-between gap-2 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 shrink-0">
              <Moon className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-bold text-xs text-[var(--ink)] block truncate">{t.sleepSettingsTitle}</h4>
              <span className="text-[11px] text-[var(--ink-soft)] block truncate">
                {sleepSettings.enabled
                  ? `${sleepHours} ${t.sleepHoursLabel} • ${activeHours} ${t.activeHoursLabel}`
                  : lang === 'ar'
                    ? 'معطل (حساب 24 ساعة)'
                    : 'Disabled (24h active)'}
              </span>
            </div>
          </div>
          <SettingsSwitch
            checked={sleepSettings.enabled}
            onChange={(enabled) => onChangeSleepSettings({ ...sleepSettings, enabled })}
          />
        </div>

        {sleepSettings.enabled && (
          <div className="pt-2 border-t border-[var(--line)] grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-semibold text-[var(--ink-soft)] mb-0.5">
                {lang === 'ar' ? 'وقت النوم:' : 'Bedtime:'}
              </label>
              <select
                value={sleepSettings.start}
                onChange={(e) =>
                  onChangeSleepSettings({
                    ...sleepSettings,
                    start: parseInt(e.target.value, 10)
                  })
                }
                className="w-full bg-[var(--card)] border border-[var(--line)] rounded-lg px-2 py-1 text-xs font-bold text-[var(--ink)] focus:outline-none focus:border-indigo-500"
              >
                {HOUR_SELECT_OPTIONS.map((opt) => (
                  <option key={`start-${opt.value}`} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-[var(--ink-soft)] mb-0.5">
                {lang === 'ar' ? 'الاستيقاظ:' : 'Wake time:'}
              </label>
              <select
                value={sleepSettings.end}
                onChange={(e) =>
                  onChangeSleepSettings({
                    ...sleepSettings,
                    end: parseInt(e.target.value, 10)
                  })
                }
                className="w-full bg-[var(--card)] border border-[var(--line)] rounded-lg px-2 py-1 text-xs font-bold text-[var(--ink)] focus:outline-none focus:border-indigo-500"
              >
                {HOUR_SELECT_OPTIONS.map((opt) => (
                  <option key={`end-${opt.value}`} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Age & Birthday Settings Card */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex flex-col justify-between gap-2 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-500 shrink-0">
              <Cake className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-bold text-xs text-[var(--ink)] block truncate">{t.ageSectionTitle}</h4>
              <span className="text-[11px] text-[var(--ink-soft)] block truncate">
                {showAgeBadge && birthDateInput
                  ? ageOptInput === 'years'
                    ? lang === 'ar'
                      ? 'مفعل (عرض بالسنين)'
                      : 'Active (Years)'
                    : ageOptInput === 'days'
                      ? lang === 'ar'
                        ? 'مفعل (عرض بالأيام)'
                        : 'Active (Days)'
                      : lang === 'ar'
                        ? 'مفعل (تنبيهات فقط)'
                        : 'Active (Alerts only)'
                  : lang === 'ar'
                    ? 'معطل (الشارة مخفية)'
                    : 'Disabled (Badge hidden)'}
              </span>
            </div>
          </div>

          <SettingsSwitch
            checked={showAgeBadge}
            onChange={(next) => onToggleAgeBadge?.(next)}
            title={lang === 'ar' ? 'تفعيل أو إخفاء الشارة' : 'Toggle Age Badge'}
          />
        </div>

        <div className="pt-2 border-t border-[var(--line)] flex items-center gap-1.5">
          <input
            type="date"
            value={birthDateInput}
            onChange={(e) => {
              const newDate = e.target.value;
              onChangeBirthDateInput(newDate);
              onSaveAge(newDate, ageOptInput);
              if (newDate && !showAgeBadge) {
                onToggleAgeBadge?.(true);
              }
            }}
            className="flex-1 min-w-0 bg-[var(--card)] border border-[var(--line)] rounded-lg px-2 py-1 text-xs text-[var(--ink)] focus:outline-none focus:border-indigo-500 font-mono"
            title={t.lblBirthDate}
          />

          {birthDateInput && (
            <button
              type="button"
              onClick={() => {
                onChangeBirthDateInput('');
                onSaveAge('', 'none');
                onToggleAgeBadge?.(false);
              }}
              className="px-2 py-1 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 text-xs font-bold transition-all cursor-pointer shrink-0"
              title={lang === 'ar' ? 'مسح تاريخ الميلاد' : 'Clear Birth Date'}
            >
              {lang === 'ar' ? 'مسح' : 'Clear'}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              const nextOpt = ageOptInput === 'years' ? 'none' : 'years';
              onChangeAgeOptInput(nextOpt);
              onSaveAge(birthDateInput, nextOpt);
            }}
            className={`px-2 py-1 rounded-lg border font-bold text-xs transition-all cursor-pointer flex items-center gap-1 shrink-0 ${
              ageOptInput === 'years'
                ? 'border-indigo-600 bg-indigo-600 text-white shadow-2xs'
                : 'border-[var(--line)] bg-[var(--card)] hover:border-indigo-400 text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}
            title={lang === 'ar' ? 'العمر بالسنين' : 'Years'}
          >
            <span>🎂</span>
            <span>{lang === 'ar' ? 'سنين' : 'Yrs'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const nextOpt = ageOptInput === 'days' ? 'none' : 'days';
              onChangeAgeOptInput(nextOpt);
              onSaveAge(birthDateInput, nextOpt);
            }}
            className={`px-2 py-1 rounded-lg border font-bold text-xs transition-all cursor-pointer flex items-center gap-1 shrink-0 ${
              ageOptInput === 'days'
                ? 'border-indigo-600 bg-indigo-600 text-white shadow-2xs'
                : 'border-[var(--line)] bg-[var(--card)] hover:border-indigo-400 text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}
            title={lang === 'ar' ? 'العمر بالأيام' : 'Days'}
          >
            <span>⏳</span>
            <span>{lang === 'ar' ? 'أيام' : 'Days'}</span>
          </button>
        </div>
      </div>
    </>
  );
};
