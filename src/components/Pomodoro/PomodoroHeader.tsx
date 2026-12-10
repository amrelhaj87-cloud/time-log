import React, { useEffect, useRef } from 'react';
import {
  Bell,
  BellOff,
  Laptop,
  Maximize2,
  Minimize2,
  Moon,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import { STRINGS } from '../../constants/config';
import { ThemeMode } from '../../types';
import {
  AMBIENT_SOUND_OPTIONS,
  AmbientSoundType,
  soundOptionsFor
} from '../../utils/ambientAudio';
import { PomodoroMode } from '../../utils/pomodoroHelpers';
import { PomodoroSceneId, SavedYouTubeVideo } from '../../utils/pomodoroScenes';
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
  scene: PomodoroSceneId;
  showSceneMenu: boolean;
  onToggleSceneMenu: () => void;
  onCloseSceneMenu: () => void;
  onSelectScene: (scene: Exclude<PomodoroSceneId, 'youtube'>) => void;
  activeYouTubeId: string | null;
  savedYouTubeVideos: SavedYouTubeVideo[];
  onApplyYouTube: (videoId: string, label?: string) => void;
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
  showSceneMenu,
  onToggleSceneMenu,
  onCloseSceneMenu,
  onSelectScene,
  activeYouTubeId,
  savedYouTubeVideos,
  onApplyYouTube,
  onRemoveSavedYouTube,
  lang
}) => {
  const t = STRINGS[lang];
  const currentSoundMeta = AMBIENT_SOUND_OPTIONS.find((o) => o.id === ambientSound);
  const ambientMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showAmbientMenu) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (ambientMenuRef.current && !ambientMenuRef.current.contains(e.target as Node)) {
        onCloseAmbientMenu();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [showAmbientMenu, onCloseAmbientMenu]);

  return (
    <header className="w-full flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[var(--line)]">
      {/* Left: Pomodoro Session Indicator */}
      <div className="flex items-center gap-1.5 bg-[var(--bg)] border border-[var(--line)] rounded-xl px-2.5 py-1 shadow-2xs">
        <span className="text-xs sm:text-sm">🍅</span>
        <div className="flex items-center gap-1 text-[11px] font-semibold text-[var(--ink-soft)]">
          <span>{t.pomoSession}</span>
          <span className="font-bold text-[var(--ink)] font-mono">{sessionCount}</span>
          <span className="text-[var(--ink-faint)]">{t.pomoOf}</span>
          <span className="font-mono text-[var(--ink-soft)]">4</span>
        </div>

        {/* Dots Indicator */}
        <div className="flex items-center gap-1 ms-1.5 border-s border-[var(--line)] ps-1.5">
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

      {/* Right: Ambient Sound + Theme Toggle + Fullscreen + Exit */}
      <div className="flex items-center gap-1.5">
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

        {/* Ambient Sound Trigger */}
        <div ref={ambientMenuRef} className="relative">
          <button
            type="button"
            onClick={onToggleAmbientMenu}
            className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              ambientSound !== 'none'
                ? 'border-indigo-500/60 bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-200 shadow-indigo-500/20 shadow-xs'
                : 'border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--card)] text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}
            title={t.pomoAmbientMusic}
          >
            <span>{currentSoundMeta?.icon || '🎵'}</span>
            <span className="hidden xs:inline">
              {ambientSound !== 'none'
                ? lang === 'ar'
                  ? currentSoundMeta?.labelAr
                  : currentSoundMeta?.labelEn
                : lang === 'ar'
                  ? 'موسيقى'
                  : 'Music'}
            </span>
          </button>

          {/* Ambient Sound Dropdown Menu */}
          {showAmbientMenu && (
            <div className="absolute top-full mt-2 end-0 w-56 sm:w-60 bg-[var(--card)] border border-[var(--line)] rounded-2xl p-2.5 shadow-2xl backdrop-blur-2xl z-30 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--line)]">
                <span className="text-[11px] font-bold text-[var(--ink)] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  {t.pomoAmbientMusic}
                </span>
                <div className="flex items-center gap-1">
                  {!isRunning && isPreviewingSound && (
                    <span className="bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60 px-1.5 py-0.5 rounded-md text-[10px] font-semibold">
                      {lang === 'ar' ? 'معاينة 5ث' : '5s preview'}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={onToggleMute}
                    className="p-1 text-[var(--ink-soft)] hover:text-[var(--ink)] rounded-lg hover:bg-[var(--bg)] transition-all cursor-pointer"
                    title={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-500" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Short per-tab list: always fits, never scrolls */}
              <div className="flex flex-col gap-0.5">
                {soundOptionsFor(mode).map((opt) => {
                  const isSelected = ambientSound === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectSound(opt.id)}
                      className={`w-full px-2 py-1.5 rounded-lg text-[11px] font-medium text-start flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-600 text-white font-bold'
                          : 'text-[var(--ink-soft)] hover:bg-[var(--bg)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <span>{opt.icon}</span>
                        <span>{lang === 'ar' ? opt.labelAr : opt.labelEn}</span>
                      </span>
                      {isSelected && <span className="text-[10px]">✓</span>}
                    </button>
                  );
                })}
              </div>

              {/* Volume Slider */}
              <div className="mt-2 pt-2 border-t border-[var(--line)] flex items-center gap-2">
                <span className="text-[10px] text-[var(--ink-soft)] shrink-0">{t.pomoVolume}</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => onVolumeChange(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-600 h-1 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
                />
                <span className="text-[10px] font-mono text-[var(--ink-soft)] w-6 text-end">
                  {isMuted ? '0%' : `${volume}%`}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Focus Scenes & YouTube Menu */}
        <PomodoroSceneMenu
          isOpen={showSceneMenu}
          scene={scene}
          activeYouTubeId={activeYouTubeId}
          savedVideos={savedYouTubeVideos}
          isFullscreen={isFullscreen}
          onToggleOpen={onToggleSceneMenu}
          onClose={onCloseSceneMenu}
          onSelectScene={onSelectScene}
          onApplyYouTube={onApplyYouTube}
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
