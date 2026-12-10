import React from 'react';
import { Globe, Laptop, Moon, Sun, Type, Volume2 } from 'lucide-react';
import { STRINGS } from '../../constants/config';
import { DEFAULT_FONT_FAMILY, FONT_FAMILIES, THEME_PALETTES } from '../../constants/themes';
import { FontFamilyId, ThemeMode, ThemePalette } from '../../types';
import { soundManager } from '../../utils/soundEffects';
import { SettingsSwitch } from './SettingsSwitch';

interface AppearanceAndSoundRowsProps {
  themeMode: ThemeMode;
  isDarkEffective: boolean;
  onChangeThemeMode?: (mode: ThemeMode) => void;
  themePalette: ThemePalette;
  onChangeThemePalette?: (palette: ThemePalette) => void;
  fontFamily?: FontFamilyId;
  onChangeFontFamily?: (font: FontFamilyId) => void;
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
  fontFamily = DEFAULT_FONT_FAMILY,
  onChangeFontFamily,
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

        {/* Color + personality theme picker */}
        {onChangeThemePalette && (
          <div className="flex flex-col gap-1.5 pt-1">
            <span className="font-bold text-xs text-[var(--ink)]">
              {lang === 'ar' ? 'الثيم والملمس' : 'Theme & style'}
            </span>
            <div
              role="radiogroup"
              aria-label={lang === 'ar' ? 'الثيم والملمس' : 'Theme & style'}
              className="grid grid-cols-2 sm:grid-cols-3 gap-1.5"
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
                    title={`${p.label[lang]} · ${p.styleTag[lang]}`}
                    className={`flex items-center gap-2 rounded-xl border p-2 cursor-pointer transition-all select-none text-start ${
                      active
                        ? 'border-indigo-600 ring-2 ring-indigo-500/30 bg-[var(--card)]'
                        : 'border-[var(--line)] bg-[var(--card)] hover:border-[var(--ink-faint)]'
                    }`}
                  >
                    <span
                      className="relative w-7 h-7 rounded-lg border border-black/10 overflow-hidden shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${p.swatch.light} 0 50%, ${p.swatch.dark} 50% 100%)`
                      }}
                    >
                      <span
                        className="absolute inset-0 m-auto w-3 h-3 rounded-full ring-2 ring-white/85"
                        style={{ background: p.swatch.accent }}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-[11px] leading-tight truncate ${
                          active ? 'font-bold text-[var(--ink)]' : 'font-semibold text-[var(--ink-soft)]'
                        }`}
                      >
                        {p.label[lang]}
                      </span>
                      <span className="block text-[9.5px] text-[var(--ink-faint)] leading-tight truncate mt-0.5">
                        {p.styleTag[lang]}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Font family selector (4 choices) */}
        {onChangeFontFamily && (
          <div className="flex flex-col gap-1.5 pt-1">
            <span className="font-bold text-xs text-[var(--ink)] flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>{lang === 'ar' ? 'نوع الخط' : 'Font style'}</span>
            </span>
            <div
              role="radiogroup"
              aria-label={lang === 'ar' ? 'نوع الخط' : 'Font style'}
              className="grid grid-cols-2 gap-1.5"
            >
              {FONT_FAMILIES.map((f) => {
                const active = fontFamily === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onChangeFontFamily(f.id)}
                    style={{ fontFamily: f.stack }}
                    className={`rounded-xl border px-2.5 py-2 text-start cursor-pointer transition-all select-none ${
                      active
                        ? 'border-indigo-600 ring-2 ring-indigo-500/30 bg-[var(--card)]'
                        : 'border-[var(--line)] bg-[var(--card)] hover:border-[var(--ink-faint)]'
                    }`}
                  >
                    <span
                      className={`block text-[11px] leading-tight truncate ${
                        active ? 'font-bold text-[var(--ink)]' : 'font-semibold text-[var(--ink-soft)]'
                      }`}
                    >
                      {f.label[lang]}
                    </span>
                    <span className="block text-[9.5px] text-[var(--ink-faint)] leading-tight truncate mt-0.5">
                      {f.sublabel[lang]}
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
