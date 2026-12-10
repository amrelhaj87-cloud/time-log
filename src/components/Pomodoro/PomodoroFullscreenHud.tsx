import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  GripHorizontal,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Square,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import { STRINGS } from '../../constants/config';
import { AmbientSoundType } from '../../utils/ambientAudio';
import { PomodoroMode } from '../../utils/pomodoroHelpers';
import {
  HudPosition,
  PomodoroBackgroundScene,
  SavedYouTubeVideo,
  YouTubePlayMode,
  clampHudPosition,
  getDefaultHudPosition,
  loadSavedHudPosition,
  saveHudPosition
} from '../../utils/pomodoroScenes';
import { PomodoroAmbientMenu } from './PomodoroAmbientMenu';
import { PomodoroSceneMenu } from './PomodoroSceneMenu';

export type FullscreenHudLayout = 'center' | 'corner';

interface PomodoroFullscreenHudProps {
  layout: FullscreenHudLayout;
  onChangeLayout: (next: FullscreenHudLayout) => void;
  controlsVisible: boolean;
  onUserActivity: () => void;
  sessionCount: number;
  mode: PomodoroMode;
  isRunning: boolean;
  timeFormatted: string;
  progressPercent: number;
  taskLabel: string;
  isBreak: boolean;
  onTogglePlayPause: () => void;
  onEndSession: () => void;
  onDiscardSession: () => void;
  onSkipMode: () => void;
  onExitFullscreen: () => void;
  onClosePomodoro: () => void;
  // Ambient sound props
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
  // Scene & YouTube props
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
  youtubeMuted: boolean;
  onToggleYouTubeMute: () => void;
  onToggleMiniPlayer: () => void;
  lang: 'ar' | 'en';
}

const HUD_ICON_BTN =
  'p-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-white/90 hover:text-white transition-all cursor-pointer';

/**
 * Immersive Fullscreen HUD with two switchable layouts:
 *  - 'center': Minimal translucent timer + auto-hiding controls
 *  - 'corner': Compact floating glass capsule with progress ring (ideal over YouTube video)
 */
export const PomodoroFullscreenHud: React.FC<PomodoroFullscreenHudProps> = ({
  layout,
  onChangeLayout,
  controlsVisible,
  onUserActivity,
  sessionCount,
  mode,
  isRunning,
  timeFormatted,
  progressPercent,
  taskLabel,
  isBreak,
  onTogglePlayPause,
  onEndSession,
  onDiscardSession,
  onSkipMode,
  onExitFullscreen,
  onClosePomodoro,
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
  youtubeMuted,
  onToggleYouTubeMute,
  onToggleMiniPlayer,
  lang
}) => {
  const t = STRINGS[lang];
  const showControls = controlsVisible || !isRunning || showAmbientMenu || showSceneMenu;
  const controlFadeClass = showControls
    ? 'opacity-100 pointer-events-auto'
    : 'opacity-0 pointer-events-none';

  const modePillLabel = isBreak ? `☕ ${t.pomoBreak}` : `🎯 ${t.pomoFocus}`;

  // Draggable corner capsule state (defaults to Top-Left)
  const hudRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hudPos, setHudPos] = useState<HudPosition>(
    () => loadSavedHudPosition() ?? getDefaultHudPosition(16)
  );

  const clampToViewport = useCallback((pos: HudPosition): HudPosition => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const rect = hudRef.current?.getBoundingClientRect();
    const hudW = rect?.width || 300;
    const hudH = rect?.height || 132;
    return clampHudPosition(pos, vw, vh, hudW, hudH, 12);
  }, []);

  useEffect(() => {
    if (layout !== 'corner') return;
    setHudPos((prev) => clampToViewport(prev));
    const onResize = () => {
      setHudPos((prev) => clampToViewport(prev));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [layout, clampToViewport]);

  const handleCornerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, input, a, [data-no-drag="true"]')) return;
    onUserActivity();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: hudPos.x,
      originY: hudPos.y
    };
    setIsDragging(true);
  };

  const handleCornerPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const next = clampToViewport({
      x: drag.originX + (e.clientX - drag.startX),
      y: drag.originY + (e.clientY - drag.startY)
    });
    setHudPos(next);
  };

  const handleCornerPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragStateRef.current = null;
    setIsDragging(false);
    saveHudPosition(hudPos);
  };

  const handleResetCornerPosition = () => {
    const def = clampToViewport(getDefaultHudPosition(16));
    setHudPos(def);
    saveHudPosition(def);
  };

  if (layout === 'corner') {
    const ringRadius = 18;
    const ringCircumference = 2 * Math.PI * ringRadius;
    const ringOffset = ringCircumference - (progressPercent / 100) * ringCircumference;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const cornerPlacement = hudPos.y < vh * 0.42 ? 'bottom' : 'top';
    const cornerAlign = hudPos.x + 155 < vw / 2 ? 'left' : 'right';

    return (
      <div className="fixed inset-0 z-20 pointer-events-none">
        {/* Transparent drag shield prevents YouTube iframe from stealing pointer events while dragging */}
        {isDragging && <div className="fixed inset-0 z-10 pointer-events-auto cursor-grabbing" />}

        <div
          ref={hudRef}
          onMouseEnter={onUserActivity}
          onMouseMove={onUserActivity}
          onPointerDown={handleCornerPointerDown}
          onPointerMove={handleCornerPointerMove}
          onPointerUp={handleCornerPointerUp}
          onPointerCancel={handleCornerPointerUp}
          style={{ left: `${hudPos.x}px`, top: `${hudPos.y}px` }}
          className={`fixed z-20 pointer-events-auto bg-slate-950/82 border border-white/15 backdrop-blur-xl text-white rounded-2xl p-3 pt-1.5 shadow-2xl flex flex-col gap-2 max-w-[310px] select-none touch-none ${
            isDragging ? 'cursor-grabbing ring-2 ring-indigo-400/60' : 'cursor-grab'
          }`}
        >
          {/* Drag handle grip (double-click resets to Top-Left) */}
          <div
            onDoubleClick={handleResetCornerPosition}
            title={
              lang === 'ar'
                ? 'اسحب لتحريك التايمر · انقر مرتين لإعادته لأعلى اليسار'
                : 'Drag to move timer · Double-click to reset top-left'
            }
            className="flex items-center justify-center py-0.5 text-white/35 hover:text-white/75 transition-colors"
          >
            <GripHorizontal className="w-4 h-4" />
          </div>

          <div className="flex items-center gap-3">
            {/* Mini circular ring */}
            <div className="relative w-11 h-11 shrink-0 flex items-center justify-center">
              <svg className="w-11 h-11 -rotate-90 transform" viewBox="0 0 44 44">
                <circle cx="22" cy="22" r={ringRadius} stroke="rgba(255,255,255,0.14)" strokeWidth="3.5" fill="none" />
                <circle
                  cx="22"
                  cy="22"
                  r={ringRadius}
                  stroke={isBreak ? '#34d399' : '#818cf8'}
                  strokeWidth="3.5"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  strokeLinecap="round"
                  fill="none"
                  className="transition-all duration-500"
                />
              </svg>
              <span className="absolute text-xs">{isBreak ? '☕' : '🎯'}</span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-black font-mono leading-none tracking-tight text-white">
                  {timeFormatted}
                </span>
                {isRunning && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />}
              </div>
              <p className="text-[11px] text-white/75 truncate mt-1">
                {taskLabel || `${t.pomoSession} ${sessionCount}/4`}
              </p>
            </div>

            <button
              type="button"
              onClick={onTogglePlayPause}
              className={`p-2 rounded-xl text-white shadow-md transition-transform active:scale-95 cursor-pointer shrink-0 ${
                isRunning
                  ? 'bg-amber-600 hover:bg-amber-500'
                  : isBreak
                    ? 'bg-emerald-600 hover:bg-emerald-500'
                    : 'bg-indigo-600 hover:bg-indigo-500'
              }`}
              title={isRunning ? t.pomoPause : t.pomoStart}
            >
              {isRunning ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            </button>
          </div>

          {/* Quick action strip */}
          <div className="flex items-center justify-between gap-1 pt-2 border-t border-white/10">
            <div className="flex items-center gap-1">
              {!isBreak && (
                <button
                  type="button"
                  onClick={onEndSession}
                  className={HUD_ICON_BTN}
                  title={lang === 'ar' ? 'إنهاء وحفظ الجلسة' : 'Finish & Save'}
                >
                  <Square className="w-3.5 h-3.5 fill-current text-rose-400" />
                </button>
              )}
              <button type="button" onClick={onDiscardSession} className={HUD_ICON_BTN} title={t.pomoReset}>
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              {youtubeMode === 'audio' && (
                <button
                  type="button"
                  onClick={onToggleMiniPlayer}
                  className={HUD_ICON_BTN}
                  title={lang === 'ar' ? 'إظهار مشغّل يوتيوب' : 'Toggle YouTube player'}
                >
                  <span className="text-[11px] leading-none">🎧</span>
                </button>
              )}
              {youtubeMode === 'video' && (
                <button
                  type="button"
                  onClick={onToggleYouTubeMute}
                  className={HUD_ICON_BTN}
                  title={youtubeMuted ? (lang === 'ar' ? 'تشغيل صوت الفيديو' : 'Unmute video') : (lang === 'ar' ? 'كتم الفيديو' : 'Mute video')}
                >
                  {youtubeMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>

            <div className="flex items-center gap-1">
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
                menuPlacement={cornerPlacement}
                menuAlign={cornerAlign}
                triggerClassName={HUD_ICON_BTN}
                lang={lang}
              />

              <PomodoroSceneMenu
                isOpen={showSceneMenu}
                scene={scene}
                youtubeMode={youtubeMode}
                activeYouTubeId={activeYouTubeId}
                savedVideos={savedYouTubeVideos}
                isFullscreen
                onToggleOpen={onToggleSceneMenu}
                onClose={onCloseSceneMenu}
                onSelectScene={onSelectScene}
                onChangeYouTubeMode={onChangeYouTubeMode}
                onApplyYouTube={onApplyYouTube}
                onStopYouTube={onStopYouTube}
                onRemoveSavedVideo={onRemoveSavedYouTube}
                onToggleFullscreen={onExitFullscreen}
                menuPlacement={cornerPlacement}
                menuAlign={cornerAlign}
                triggerClassName={HUD_ICON_BTN}
                lang={lang}
              />

              <button
                type="button"
                onClick={() => onChangeLayout('center')}
                className={HUD_ICON_BTN}
                title={lang === 'ar' ? 'توسيط التايمر' : 'Center timer'}
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={onExitFullscreen}
                className={HUD_ICON_BTN}
                title={lang === 'ar' ? 'الخروج من ملء الشاشة' : 'Exit Fullscreen'}
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Minimal Center Fullscreen HUD
  const [minsStr, secsStr = '00'] = timeFormatted.split(':');

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 sm:p-6">
      {/* Top Bar (auto-hides after 3s of stillness while running) */}
      <div
        className={`relative z-10 flex items-center justify-between gap-2 transition-opacity duration-300 ${controlFadeClass}`}
      >
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-950/60 border border-white/15 backdrop-blur-xl text-white text-xs font-bold shadow-lg">
          <span>🍅</span>
          <span className="font-mono">
            {sessionCount}/4
          </span>
          <span className="text-white/30">·</span>
          <span>{modePillLabel}</span>
          {youtubeMode === 'audio' && (
            <>
              <span className="text-white/30">·</span>
              <button
                type="button"
                onClick={onToggleMiniPlayer}
                className="text-rose-300 hover:text-rose-200 underline-offset-2 hover:underline cursor-pointer"
              >
                🎧 {lang === 'ar' ? 'صوت يوتيوب' : 'YT Audio'}
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-2xl bg-slate-950/65 border border-white/15 backdrop-blur-xl shadow-lg">
          <button
            type="button"
            onClick={() => onChangeLayout('corner')}
            className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold transition-colors cursor-pointer"
            title={lang === 'ar' ? 'تصغير التايمر في الزاوية (قابل للسحب)' : 'Draggable corner capsule mode'}
          >
            ↖ {lang === 'ar' ? 'زاوية' : 'Corner'}
          </button>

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
            triggerClassName={HUD_ICON_BTN}
            lang={lang}
          />

          <PomodoroSceneMenu
            isOpen={showSceneMenu}
            scene={scene}
            youtubeMode={youtubeMode}
            activeYouTubeId={activeYouTubeId}
            savedVideos={savedYouTubeVideos}
            isFullscreen
            onToggleOpen={onToggleSceneMenu}
            onClose={onCloseSceneMenu}
            onSelectScene={onSelectScene}
            onChangeYouTubeMode={onChangeYouTubeMode}
            onApplyYouTube={onApplyYouTube}
            onStopYouTube={onStopYouTube}
            onRemoveSavedVideo={onRemoveSavedYouTube}
            onToggleFullscreen={onExitFullscreen}
            triggerClassName={HUD_ICON_BTN}
            lang={lang}
          />

          <button
            type="button"
            onClick={onExitFullscreen}
            className={HUD_ICON_BTN}
            title={lang === 'ar' ? 'الخروج من ملء الشاشة' : 'Exit Fullscreen'}
          >
            <Minimize2 className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onClosePomodoro}
            className="p-1.5 rounded-xl bg-rose-500/25 hover:bg-rose-500/40 border border-rose-400/30 text-rose-200 transition-colors cursor-pointer"
            title={isRunning ? (lang === 'ar' ? 'تصغير في الخلفية' : 'Minimize') : t.focusModeExitBtn}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Minimal Translucent Center Stage — independent full-bleed center + colon locked at 50% */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-4 select-none pointer-events-none">
        <div
          dir="ltr"
          className="inline-grid grid-cols-[1fr_auto_1fr] items-baseline text-7xl sm:text-8xl md:text-9xl font-black font-mono tabular-nums text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.7)]"
        >
          <span className="text-right">{minsStr}</span>
          <span className="px-1.5 sm:px-2 -translate-y-[0.06em]">:</span>
          <span className="text-left">{secsStr}</span>
        </div>

        {taskLabel && (
          <div className="mt-3 px-4 py-1.5 rounded-full bg-slate-950/50 border border-white/15 backdrop-blur-md text-xs sm:text-sm font-semibold text-white/95 max-w-md truncate shadow-lg">
            {taskLabel}
          </div>
        )}

        <div className="mt-4 w-56 sm:w-72 h-1.5 rounded-full bg-white/15 overflow-hidden backdrop-blur-xs">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isBreak ? 'bg-emerald-400' : 'bg-indigo-400'
            }`}
            style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
          />
        </div>
      </div>

      {/* Bottom Controls (auto-hide after 3s while running) */}
      <div
        className={`relative z-10 flex items-center justify-center gap-2 transition-opacity duration-300 ${controlFadeClass}`}
      >
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-950/65 border border-white/15 backdrop-blur-xl shadow-xl">
          <button type="button" onClick={onDiscardSession} className={HUD_ICON_BTN} title={t.pomoReset}>
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onTogglePlayPause}
            className={`px-5 py-2 rounded-xl font-black text-xs sm:text-sm text-white flex items-center gap-2 shadow-md transition-transform active:scale-95 cursor-pointer ${
              isRunning
                ? 'bg-amber-600 hover:bg-amber-500'
                : isBreak
                  ? 'bg-emerald-600 hover:bg-emerald-500'
                  : 'bg-indigo-600 hover:bg-indigo-500'
            }`}
          >
            {isRunning ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            <span>{isRunning ? t.pomoPause : t.pomoStart}</span>
          </button>

          {!isBreak && (
            <button
              type="button"
              onClick={onEndSession}
              className={HUD_ICON_BTN}
              title={lang === 'ar' ? 'إنهاء وحفظ الجلسة' : 'Finish & Save'}
            >
              <Square className="w-4 h-4 fill-current text-rose-400" />
            </button>
          )}

          <button type="button" onClick={onSkipMode} className={HUD_ICON_BTN} title={t.pomoSkip}>
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
