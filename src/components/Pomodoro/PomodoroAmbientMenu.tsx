import React, { useEffect, useRef } from 'react';
import { Sparkles, Volume2, VolumeX } from 'lucide-react';
import { STRINGS } from '../../constants/config';
import {
  AMBIENT_SOUND_OPTIONS,
  AmbientSoundType,
  soundOptionsFor
} from '../../utils/ambientAudio';
import { PomodoroMode } from '../../utils/pomodoroHelpers';

interface PomodoroAmbientMenuProps {
  mode: PomodoroMode;
  isRunning: boolean;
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
  menuPlacement?: 'bottom' | 'top';
  menuAlign?: 'auto' | 'left' | 'right';
  triggerClassName?: string;
  lang: 'ar' | 'en';
}

/** Shared compact Ambient Sound trigger + dropdown (reused in PomodoroHeader and Fullscreen HUD). */
export const PomodoroAmbientMenu: React.FC<PomodoroAmbientMenuProps> = ({
  mode,
  isRunning,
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
  menuPlacement = 'bottom',
  menuAlign = 'auto',
  triggerClassName,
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

  const alignClass = menuAlign === 'left' ? 'left-0' : menuAlign === 'right' ? 'right-0' : 'end-0';
  const placementClass =
    menuPlacement === 'top' ? `bottom-full mb-2 ${alignClass}` : `top-full mt-2 ${alignClass}`;

  return (
    <div ref={ambientMenuRef} className="relative">
      <button
        type="button"
        onClick={onToggleAmbientMenu}
        className={
          triggerClassName ||
          `relative p-1.5 rounded-xl border transition-all flex items-center justify-center cursor-pointer ${
            ambientSound !== 'none'
              ? 'border-indigo-500/60 bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-200 shadow-indigo-500/20 shadow-xs'
              : 'border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--card)] text-[var(--ink-soft)] hover:text-[var(--ink)]'
          }`
        }
        title={
          ambientSound !== 'none' && currentSoundMeta
            ? `${t.pomoAmbientMusic}: ${lang === 'ar' ? currentSoundMeta.labelAr : currentSoundMeta.labelEn}`
            : t.pomoAmbientMusic
        }
      >
        <span className="text-xs leading-none">{currentSoundMeta?.icon || '🎵'}</span>
        {ambientSound !== 'none' && (
          <span className="absolute -top-0.5 -end-0.5 w-2 h-2 rounded-full bg-indigo-500 ring-2 ring-[var(--card)]" />
        )}
      </button>

      {showAmbientMenu && (
        <div
          className={`absolute ${placementClass} w-56 sm:w-60 bg-[var(--card)] border border-[var(--line)] rounded-2xl p-2.5 shadow-2xl backdrop-blur-2xl z-40 animate-in fade-in zoom-in-95`}
        >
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
  );
};
