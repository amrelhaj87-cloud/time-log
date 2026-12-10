import React, { useState } from 'react';
import { Settings, X } from 'lucide-react';
import {
  AgeDisplayOpt,
  FontFamilyId,
  SleepSettings,
  TagTargets,
  ThemeMode,
  ThemePalette,
  WeekStartDay
} from '../../types';
import { APP_VERSION, DEFAULT_TAG_TARGETS } from '../../constants/config';
import { DEFAULT_FONT_FAMILY } from '../../constants/themes';
import { soundManager } from '../../utils/soundEffects';
import { shareOrCopyApp } from '../../utils/shareApp';
import { DeleteDataSection } from '../DeleteDataSection';
import { AppearanceAndSoundRows } from '../Settings/AppearanceAndSoundRows';
import { DisplayAndMindfulRows } from '../Settings/DisplayAndMindfulRows';
import { ScheduleAndAgeRows } from '../Settings/ScheduleAndAgeRows';
import { SyncAndLinksRows } from '../Settings/SyncAndLinksRows';
import './settingsFlat.css';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  sleepSettings: SleepSettings;
  onChangeSleepSettings: (settings: SleepSettings) => void;
  userBirthDate: string;
  ageDisplayOpt: AgeDisplayOpt;
  onSaveAge: (birthDate: string, opt: AgeDisplayOpt) => void;
  weekStartDay: WeekStartDay;
  onChangeWeekStartDay: (day: WeekStartDay) => void;
  isDetailedView?: boolean;
  onToggleDetailedView?: (enabled: boolean) => void;
  devToolsEnabled: boolean;
  onToggleDevTools: (enabled: boolean) => void;
  showStreakBadge?: boolean;
  onToggleStreakBadge?: (enabled: boolean) => void;
  showAgeBadge?: boolean;
  onToggleAgeBadge?: (enabled: boolean) => void;
  currentUserEmail?: string | null;
  onDisconnectGCal?: () => void;
  showFocusModeButton?: boolean;
  onToggleShowFocusModeButton?: (enabled: boolean) => void;
  showGoldenGoal?: boolean;
  onToggleShowGoldenGoal?: (enabled: boolean) => void;
  showPriorityMatrix?: boolean;
  onToggleShowPriorityMatrix?: (enabled: boolean) => void;
  showTodoInbox?: boolean;
  onToggleShowTodoInbox?: (enabled: boolean) => void;
  onToggleAllPlanningSuite?: (enabled: boolean) => void;
  morningNudgeEnabled?: boolean;
  onToggleMorningNudge?: (enabled: boolean) => void;
  eveningWrapUpEnabled?: boolean;
  onToggleEveningWrapUp?: (enabled: boolean) => void;
  tagTargets?: TagTargets;
  onChangeTagTargets?: (targets: TagTargets) => void;
  isCalSyncConnected: boolean;
  onConnectGCal: () => void;
  calSyncEnabled: boolean;
  onToggleCalSync: (enabled: boolean) => void;
  autoCloudSync?: boolean;
  onToggleAutoCloudSync?: (enabled: boolean) => void;
  onSyncAllToCloudNow?: () => Promise<{ synced: number; skipped: number; errors: number } | undefined>;
  isSyncingAllWeeks?: boolean;
  isUserLoggedIn?: boolean;
  /** Drops a pending cloud save right before the user deletes their data. */
  onBeforeDeleteData?: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  themeMode?: ThemeMode;
  isDarkEffective?: boolean;
  onChangeThemeMode?: (mode: ThemeMode) => void;
  themePalette?: ThemePalette;
  onChangeThemePalette?: (palette: ThemePalette) => void;
  fontFamily?: FontFamilyId;
  onChangeFontFamily?: (font: FontFamilyId) => void;
  lang: 'ar' | 'en';
  onToggleLang: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  sleepSettings,
  onChangeSleepSettings,
  userBirthDate,
  ageDisplayOpt,
  onSaveAge,
  weekStartDay,
  onChangeWeekStartDay,
  isDetailedView = false,
  onToggleDetailedView,
  devToolsEnabled,
  onToggleDevTools,
  showStreakBadge = true,
  onToggleStreakBadge,
  showAgeBadge = false,
  onToggleAgeBadge,
  currentUserEmail,
  onDisconnectGCal,
  showFocusModeButton = false,
  onToggleShowFocusModeButton,
  showGoldenGoal = false,
  onToggleShowGoldenGoal,
  showPriorityMatrix = false,
  onToggleShowPriorityMatrix,
  showTodoInbox = true,
  onToggleShowTodoInbox,
  onToggleAllPlanningSuite,
  morningNudgeEnabled = false,
  onToggleMorningNudge,
  eveningWrapUpEnabled = false,
  onToggleEveningWrapUp,
  tagTargets = DEFAULT_TAG_TARGETS,
  onChangeTagTargets,
  isCalSyncConnected,
  onConnectGCal,
  calSyncEnabled,
  onToggleCalSync,
  autoCloudSync = false,
  onToggleAutoCloudSync,
  onSyncAllToCloudNow,
  isSyncingAllWeeks = false,
  isUserLoggedIn = false,
  onBeforeDeleteData,
  themeMode = 'light',
  isDarkEffective = false,
  onChangeThemeMode,
  themePalette = 'classic',
  onChangeThemePalette,
  fontFamily = DEFAULT_FONT_FAMILY,
  onChangeFontFamily,
  lang,
  onToggleLang
}) => {
  const [soundEnabled, setSoundEnabled] = useState(() => soundManager.isEnabled());
  const [birthDateInput, setBirthDateInput] = useState(userBirthDate);
  const [ageOptInput, setAgeOptInput] = useState<AgeDisplayOpt>(ageDisplayOpt);
  const [syncResultMsg, setSyncResultMsg] = useState<string | null>(null);
  const [shareFeedback, setShareFeedback] = useState<'shared' | 'copied' | null>(null);

  const handleShareApp = async () => {
    const res = await shareOrCopyApp(lang);
    if (res === 'shared' || res === 'copied') {
      setShareFeedback(res);
      setTimeout(() => setShareFeedback(null), 2500);
    }
  };

  const handleTriggerManualCloudSync = async () => {
    if (!onSyncAllToCloudNow) return;
    setSyncResultMsg(null);
    try {
      const res = await onSyncAllToCloudNow();
      if (res) {
        setSyncResultMsg(
          lang === 'ar'
            ? `✓ تمت مزامنة ${res.synced} أسبوع (${res.skipped} متطابق)`
            : `✓ Synced ${res.synced} weeks (${res.skipped} up to date)`
        );
        setTimeout(() => setSyncResultMsg(null), 3500);
      }
    } catch {
      setSyncResultMsg(lang === 'ar' ? 'تعذر إتمام المزامنة السحابية' : 'Cloud sync failed');
      setTimeout(() => setSyncResultMsg(null), 3500);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-2xl w-full max-w-4xl max-h-[92vh] shadow-2xl flex flex-col overflow-hidden relative animate-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--line)] bg-[var(--card)] shrink-0 z-10">
          <div className="flex items-center gap-2.5 font-bold text-lg text-[var(--ink)]">
            <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
              <Settings className="w-5 h-5" />
            </div>
            <span>{lang === 'ar' ? 'الإعدادات والتفضيلات' : 'Settings & Preferences'}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[var(--ink-soft)] hover:text-rose-500 p-1.5 rounded-lg transition-all cursor-pointer hover:bg-[var(--bg)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Content — 2 independent vertical columns on md+, 1 stack on mobile */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-7 items-start">
            {/* Left/First Column: Appearance, Fonts, Sound & Schedule */}
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-faint)] px-1 pb-1.5 border-b border-[var(--line)]">
                {lang === 'ar' ? 'المظهر والخط والجدول' : 'Appearance, Font & Schedule'}
              </div>
              <div className="settings-flat">
                <AppearanceAndSoundRows
                  themeMode={themeMode}
                  isDarkEffective={isDarkEffective}
                  onChangeThemeMode={onChangeThemeMode}
                  themePalette={themePalette}
                  onChangeThemePalette={onChangeThemePalette}
                  fontFamily={fontFamily}
                  onChangeFontFamily={onChangeFontFamily}
                  soundEnabled={soundEnabled}
                  onChangeSoundEnabled={setSoundEnabled}
                  lang={lang}
                  onToggleLang={onToggleLang}
                />

                <ScheduleAndAgeRows
                  weekStartDay={weekStartDay}
                  onChangeWeekStartDay={onChangeWeekStartDay}
                  sleepSettings={sleepSettings}
                  onChangeSleepSettings={onChangeSleepSettings}
                  showAgeBadge={showAgeBadge}
                  onToggleAgeBadge={onToggleAgeBadge}
                  birthDateInput={birthDateInput}
                  onChangeBirthDateInput={setBirthDateInput}
                  ageOptInput={ageOptInput}
                  onChangeAgeOptInput={setAgeOptInput}
                  onSaveAge={onSaveAge}
                  lang={lang}
                />
              </div>
            </div>

            {/* Right/Second Column: Display Features, Targets & Cloud Sync */}
            <div className="min-w-0 md:border-s md:border-[var(--line)] md:ps-7">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-faint)] px-1 pb-1.5 border-b border-[var(--line)]">
                {lang === 'ar' ? 'العرض والميزات والمزامنة' : 'Display, Features & Sync'}
              </div>
              <div className="settings-flat">
                <DisplayAndMindfulRows
                  isDetailedView={isDetailedView}
                  onToggleDetailedView={onToggleDetailedView}
                  showFocusModeButton={showFocusModeButton}
                  onToggleShowFocusModeButton={onToggleShowFocusModeButton}
                  showGoldenGoal={showGoldenGoal}
                  onToggleShowGoldenGoal={onToggleShowGoldenGoal}
                  showPriorityMatrix={showPriorityMatrix}
                  onToggleShowPriorityMatrix={onToggleShowPriorityMatrix}
                  showTodoInbox={showTodoInbox}
                  onToggleShowTodoInbox={onToggleShowTodoInbox}
                  onToggleAllPlanningSuite={onToggleAllPlanningSuite}
                  morningNudgeEnabled={morningNudgeEnabled}
                  onToggleMorningNudge={onToggleMorningNudge}
                  eveningWrapUpEnabled={eveningWrapUpEnabled}
                  onToggleEveningWrapUp={onToggleEveningWrapUp}
                  tagTargets={tagTargets}
                  onChangeTagTargets={onChangeTagTargets}
                  showStreakBadge={showStreakBadge}
                  onToggleStreakBadge={onToggleStreakBadge}
                  devToolsEnabled={devToolsEnabled}
                  onToggleDevTools={onToggleDevTools}
                  lang={lang}
                />

                <SyncAndLinksRows
                  isUserLoggedIn={isUserLoggedIn}
                  autoCloudSync={autoCloudSync}
                  onToggleAutoCloudSync={onToggleAutoCloudSync}
                  isSyncingAllWeeks={isSyncingAllWeeks}
                  onTriggerManualCloudSync={handleTriggerManualCloudSync}
                  syncResultMsg={syncResultMsg}
                  isCalSyncConnected={isCalSyncConnected}
                  currentUserEmail={currentUserEmail}
                  calSyncEnabled={calSyncEnabled}
                  onConnectGCal={onConnectGCal}
                  onDisconnectGCal={onDisconnectGCal}
                  onToggleCalSync={onToggleCalSync}
                  shareFeedback={shareFeedback}
                  onShareApp={handleShareApp}
                  lang={lang}
                />
              </div>
            </div>
          </div>

          {/* Delete account / local data (privacy policy §6) */}
          <DeleteDataSection
            lang={lang}
            isUserLoggedIn={isUserLoggedIn}
            onBeforeDelete={onBeforeDeleteData}
          />
        </div>

        {/* Modal Bottom Close Footer */}
        <div className="px-5 py-3 border-t border-[var(--line)] bg-[var(--card)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--ink-soft)] font-medium">
            <span>© 2026 zerocold</span>
            <span className="text-[var(--line)]">•</span>
            <a href="/privacy/" target="_blank" rel="noopener" className="underline hover:text-[var(--ink)]">
              {lang === 'ar' ? 'الخصوصية' : 'Privacy'}
            </a>
            <span className="text-[var(--line)]">•</span>
            <span className="font-mono font-bold text-[10px] text-indigo-600 dark:text-indigo-400">
              {APP_VERSION}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[var(--bg)] hover:bg-[var(--line)] border border-[var(--line)] font-semibold text-xs text-[var(--ink)] cursor-pointer transition-all"
          >
            {lang === 'ar' ? 'إغلاق النافذة' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
