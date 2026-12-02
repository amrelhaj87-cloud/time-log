import React from 'react';
import { Globe, Laptop, Moon, Sun, Volume2 } from 'lucide-react';
import { STRINGS } from '../../constants/config';
import { THEME_PALETTES } from '../../constants/themes';
import { ThemeMode, ThemePalette } from '../../types';
import { soundManager } from '../../utils/soundEffects';
import { SettingsSwitch } from './SettingsSwitch';

interface AppearanceAndSoundRowsProps {
  themeMode: ThemeMode;
  isDarkEffective: boolean;
  onChangeThemeMode?: (mode: ThemeMode) => void;
  themePalette: ThemePalette;
  onChangeThemePalette?: (palette: ThemePalette) => void;
  soundEnabled: boolean;
  onChangeSoundEnabled: (enabled: boolean) => void;
  lang: 'ar' | 'en';
  onToggleLang: () => void;
}

/**
 * Direct fragment children of `.settings-flat`:
 * Theme mode + color palette, UI language toggle, and timer chime sound toggle.
 */
export const AppearanceAndSoundRows: React.FC<AppearanceAndSoundRowsProps> = ({
  themeMode,
  isDarkEffective,
  onChangeThemeMode,
  themePalette,
  onChangeThemePalette,
  soundEnabled,
  onChangeSoundEnabled,
  lang,
  onToggleLang
}) => {
  const t = STRINGS[lang];

  return (
    <>
      {/* Theme Mode 3-Way Selector Card */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3 flex flex-col justify-between gap-2.5 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[var(--card)] border border-[var(--line)] text-[var(--ink)] shrink-0">
              {themeMode === 'system' ? (
                <Laptop className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              ) : themeMode === 'dark' ? (
                <Moon className="w-4 h-4 text-indigo-400" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
            </div>
            <div>
              <span className="font-bold text-xs text-[var(--ink)] block">{t.themeModeLabel}</span>
              <span className="text-[11px] text-[var(--ink-soft)]">
                {themeMode === 'system'
                  ? lang === 'ar'
                    ? `تلقائي حسب الجهاز (${isDarkEffective ? 'ليلي' : 'نهاري'})`
                    : `System auto (${isDarkEffective ? 'Dark' : 'Light'})`
                  : themeMode === 'dark'
                    ? lang === 'ar'
                      ? 'ليلي هادئ'
                      : 'Soft dark'
                    : lang === 'ar'
                      ? 'نهاري مريح'
                      : 'Soft light'}
              </span>
            </div>
          </div>
        </div>

        {/* 3-Way Segmented Control */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--card)] border border-[var(--line)] rounded-xl">
          <button
            type="button"
            onClick={() => onChangeThemeMode?.('light')}
            className={`py-1.5 px-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer select-none ${
              themeMode === 'light'
                ? 'bg-amber-500 text-white shadow-2xs'
                : 'text-[var(--ink-soft)] hover:text-[var(--ink)] hover:bg-[var(--bg)]'
            }`}
            title={lang === 'ar' ? 'الوضع النهاري' : 'Light Mode'}
          >
            <Sun className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{lang === 'ar' ? 'نهاري' : 'Light'}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeThemeMode?.('dark')}
            className={`py-1.5 px-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer select-none ${
              themeMode === 'dark'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'text-[var(--ink-soft)] hover:text-[var(--ink)] hover:bg-[var(--bg)]'
            }`}
            title={lang === 'ar' ? 'الوضع الليلي' : 'Dark mode'}
          >
            <Moon className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{lang === 'ar' ? 'ليلي' : 'Dark'}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeThemeMode?.('system')}
            className={`py-1.5 px-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer select-none ${
              themeMode === 'system'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'text-[var(--ink-soft)] hover:text-[var(--ink)] hover:bg-[var(--bg)]'
            }`}
            title={
              lang === 'ar'
                ? 'التزامن تلقائياً مع الجهاز (الوضع الافتراضي)'
                : 'Sync with system OS (Default)'
            }
          >
            <Laptop className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{lang === 'ar' ? 'الجهاز' : 'Auto'}</span>
          </button>
        </div>

        {/* Color theme (palette) picker */}
        {onChangeThemePalette && (
          <div className="flex flex-col gap-1.5 pt-1">
            <span className="font-bold text-xs text-[var(--ink)]">
              {lang === 'ar' ? 'لون الثيم' : 'Color theme'}
            </span>
            <div
              role="radiogroup"
              aria-label={lang === 'ar' ? 'لون الثيم' : 'Color theme'}
              className="grid grid-cols-3 sm:grid-cols-6 gap-1.5"
            >
              {THEME_PALETTES.map((p) => {
                const active = themePalette === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onChangeThemePalette(p.id)}
                    title={p.label[lang]}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-1.5 cursor-pointer transition-all select-none ${
                      active
                        ? 'border-indigo-600 ring-2 ring-indigo-500/30 bg-[var(--card)]'
                        : 'border-[var(--line)] bg-[var(--card)] hover:border-[var(--ink-faint)]'
                    }`}
                  >
                    <span
                      className="relative w-full h-7 rounded-lg border border-black/10 overflow-hidden"
                      style={{
                        background: `linear-gradient(135deg, ${p.swatch.light} 0 50%, ${p.swatch.dark} 50% 100%)`
                      }}
                    >
                      <span
                        className="absolute inset-0 m-auto w-3.5 h-3.5 rounded-full ring-2 ring-white/80"
                        style={{ background: p.swatch.accent }}
                      />
                    </span>
                    <span
                      className={`text-[11px] leading-none ${
                        active ? 'font-bold text-[var(--ink)]' : 'text-[var(--ink-soft)]'
                      }`}
                    >
                      {p.label[lang]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Language Switch Toggle */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-[var(--card)] border border-[var(--line)] text-indigo-600 dark:text-indigo-400">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-xs text-[var(--ink)] block">
              {lang === 'ar' ? 'لغة الواجهة' : 'Language'}
            </span>
            <span className="text-[11px] text-[var(--ink-soft)]">
              {lang === 'ar' ? 'العربية (AR)' : 'English (EN)'}
            </span>
          </div>
        </div>
        <SettingsSwitch checked={lang === 'en'} onChange={() => onToggleLang()} />
      </div>

      {/* Timer Chime Sound Toggle */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-[var(--card)] border border-[var(--line)] text-indigo-600 dark:text-indigo-400">
            <Volume2 className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-xs text-[var(--ink)] block">{t.soundSettingLabel}</span>
            <span className="text-[11px] text-[var(--ink-soft)]">
              {soundEnabled
                ? lang === 'ar'
                  ? 'مفعل'
                  : 'Enabled'
                : lang === 'ar'
                  ? 'معطل'
                  : 'Disabled'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundManager.playTimerCompleteChime();
            }}
            className="px-2 py-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-[var(--card)] border border-[var(--line)] hover:border-indigo-400 rounded-lg transition-all cursor-pointer"
            title={lang === 'ar' ? 'تجربة رنة التنبيه' : 'Test chime sound'}
          >
            🔔
          </button>
          <SettingsSwitch
            checked={soundEnabled}
            onChange={(next) => {
              onChangeSoundEnabled(next);
              soundManager.setEnabled(next);
              if (next) soundManager.playTimerCompleteChime();
            }}
          />
        </div>
      </div>
    </>
  );
};
