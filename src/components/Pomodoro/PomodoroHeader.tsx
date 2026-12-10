import React from 'react';
import {
  Bell,
  BellOff,
  Laptop,
  Maximize2,
  Minimize2,
  Moon,
  Sun,
  X
} from 'lucide-react';
import { STRINGS } from '../../constants/config';
import { ThemeMode } from '../../types';
import { AmbientSoundType } from '../../utils/ambientAudio';
import { PomodoroMode } from '../../utils/pomodoroHelpers';
import {
  PomodoroBackgroundScene,
  SavedYouTubeVideo,
  YouTubePlayMode
} from '../../utils/pomodoroScenes';
import { PomodoroAmbientMenu } from './PomodoroAmbientMenu';
import { PomodoroSceneMenu } from './PomodoroSceneMenu';

interface PomodoroHeaderProps {
  sessionCount: number;
  mode: PomodoroMode;
  isRunning: boolean;
  notifyEnabled: boolean;
  onToggleNotify: () => void;
  ambientSound: AmbientSoundType;
  showAmbientMenu: boolean;
  isPreviewingSound: boolean;
  onToggleAmbientMenu: () => void;
  onSelectSound: (sound: AmbientSoundType) => void;
  onCloseAmbientMenu: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
  themeMode: ThemeMode;
  isDarkEffective: boolean;
  onCycleThemeMode?: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onExitOrMinimize: () => void;
  scene: PomodoroBackgroundScene;
  youtubeMode: YouTubePlayMode;
  showSceneMenu: boolean;
  onToggleSceneMenu: () => void;
  onCloseSceneMenu: () => void;
  onSelectScene: (scene: PomodoroBackgroundScene) => void;
  onChangeYouTubeMode: (mode: Exclude<YouTubePlayMode, 'off'>) => void;
  activeYouTubeId: string | null;
  savedYouTubeVideos: SavedYouTubeVideo[];
  onApplyYouTube: (videoId: string, mode: Exclude<YouTubePlayMode, 'off'>, label?: string) => void;
  onStopYouTube: () => void;
  onRemoveSavedYouTube: (videoId: string) => void;
  lang: 'ar' | 'en';
}

export const PomodoroHeader: React.FC<PomodoroHeaderProps> = ({
  sessionCount,
  mode,
  isRunning,
  notifyEnabled,
  onToggleNotify,
  ambientSound,
  showAmbientMenu,
  isPreviewingSound,
  onToggleAmbientMenu,
  onSelectSound,
  onCloseAmbientMenu,
  isMuted,
  onToggleMute,
  volume,
  onVolumeChange,
  themeMode,
  isDarkEffective,
  onCycleThemeMode,
  isFullscreen,
  onToggleFullscreen,
  onExitOrMinimize,
  scene,
  youtubeMode,
  showSceneMenu,
  onToggleSceneMenu,
  onCloseSceneMenu,
  onSelectScene,
  onChangeYouTubeMode,
  activeYouTubeId,
  savedYouTubeVideos,
  onApplyYouTube,
  onStopYouTube,
  onRemoveSavedYouTube,
  lang
}) => {
  const t = STRINGS[lang];

  return (
    <header className="w-full flex items-center justify-between gap-1.5 pb-3 mb-3 border-b border-[var(--line)]">
      {/* Left: Compact Pomodoro Session Indicator (keeps header slim so X never overflows) */}
      <div className="flex items-center gap-1.5 bg-[var(--bg)] border border-[var(--line)] rounded-xl px-2 py-1 shadow-2xs shrink-0">
        <span className="text-xs sm:text-sm">🍅</span>
        <div className="flex items-center gap-0.5 text-[11px] font-semibold text-[var(--ink-soft)]">
          <span className="font-bold text-[var(--ink)] font-mono">{sessionCount}</span>
          <span className="text-[var(--ink-faint)]">/</span>
          <span className="font-mono text-[var(--ink-soft)]">4</span>
        </div>

        {/* Dots Indicator */}
        <div className="flex items-center gap-1 ms-1 border-s border-[var(--line)] ps-1.5">
          {[1, 2, 3, 4].map((dot) => (
            <div
              key={dot}
              className={`w-1.5 h-1.5 rounded-full transition-all ${
                dot <= sessionCount
                  ? 'bg-rose-500 ring-2 ring-rose-500/30'
                  : 'bg-slate-300 dark:bg-slate-700'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Right: Compact Icon Toolbar (Fits cleanly inside max-w-md on desktop & mobile) */}
      <div className="flex items-center gap-1 shrink-0">
        {/* Finish Alert (notification + flashing tab) Toggle */}
        <button
          type="button"
          onClick={onToggleNotify}
          className={`p-1.5 rounded-xl border transition-all cursor-pointer ${
            notifyEnabled
              ? 'border-indigo-500/60 bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-200'
              : 'border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--card)] text-[var(--ink-faint)]'
          }`}
          title={
            notifyEnabled
              ? lang === 'ar'
                ? 'تنبيه انتهاء المؤقت: مفعّل (إشعار + وميض التبويب)'
                : 'Finish alert: ON (notification + flashing tab)'
              : lang === 'ar'
                ? 'تنبيه انتهاء المؤقت: متوقف'
                : 'Finish alert: OFF'
          }
        >
          {notifyEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
        </button>

        {/* Ambient Sound Trigger (compact icon so header stays narrow) */}
        <PomodoroAmbientMenu
          mode={mode}
          isRunning={isRunning}
          ambientSound={ambientSound}
          showAmbientMenu={showAmbientMenu}
          isPreviewingSound={isPreviewingSound}
          onToggleAmbientMenu={onToggleAmbientMenu}
          onSelectSound={onSelectSound}
          onCloseAmbientMenu={onCloseAmbientMenu}
          isMuted={isMuted}
          onToggleMute={onToggleMute}
          volume={volume}
          onVolumeChange={onVolumeChange}
          lang={lang}
        />

        {/* Focus Scenes & YouTube Menu */}
        <PomodoroSceneMenu
          isOpen={showSceneMenu}
          scene={scene}
          youtubeMode={youtubeMode}
          activeYouTubeId={activeYouTubeId}
          savedVideos={savedYouTubeVideos}
          isFullscreen={isFullscreen}
          onToggleOpen={onToggleSceneMenu}
          onClose={onCloseSceneMenu}
          onSelectScene={onSelectScene}
          onChangeYouTubeMode={onChangeYouTubeMode}
          onApplyYouTube={onApplyYouTube}
          onStopYouTube={onStopYouTube}
          onRemoveSavedVideo={onRemoveSavedYouTube}
          onToggleFullscreen={onToggleFullscreen}
          lang={lang}
        />

        {/* Optional Fast Theme Switch inside Timer */}
        {onCycleThemeMode && (
          <button
            type="button"
            onClick={onCycleThemeMode}
            className="p-1.5 rounded-xl bg-[var(--bg)] border border-[var(--line)] hover:bg-[var(--card-subtle)] text-[var(--ink-soft)] hover:text-[var(--ink)] transition-all cursor-pointer"
            title={
              themeMode === 'system'
                ? lang === 'ar'
                  ? `المظهر: الجهاز (${isDarkEffective ? 'ليلي' : 'نهاري'})`
                  : `Theme: System (${isDarkEffective ? 'Dark' : 'Light'})`
                : themeMode === 'dark'
                  ? lang === 'ar'
                    ? 'المظهر: ليلي'
                    : 'Theme: Dark'
                  : lang === 'ar'
                    ? 'المظهر: نهاري'
                    : 'Theme: Light'
            }
          >
            {themeMode === 'system' ? (
              <Laptop className="w-3.5 h-3.5 text-indigo-500" />
            ) : themeMode === 'dark' ? (
              <Moon className="w-3.5 h-3.5 text-indigo-400" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-amber-500" />
            )}
          </button>
        )}

        {/* Fullscreen Button */}
        <button
          type="button"
          onClick={onToggleFullscreen}
          className="p-1.5 rounded-xl bg-[var(--bg)] border border-[var(--line)] hover:bg-[var(--card-subtle)] text-[var(--ink-soft)] hover:text-[var(--ink)] transition-all cursor-pointer"
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>

        {/* Exit / Minimize Focus Mode Button */}
        <button
          type="button"
          onClick={onExitOrMinimize}
          className="p-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800/50 text-rose-600 dark:text-rose-300 hover:text-rose-700 dark:hover:text-rose-100 transition-all cursor-pointer shadow-2xs"
          title={
            isRunning
              ? lang === 'ar'
                ? 'تصغير النافذة (سيستمر المؤقت في الخلفية)'
                : 'Minimize (timer keeps running in background)'
              : t.focusModeExitBtn
          }
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};
