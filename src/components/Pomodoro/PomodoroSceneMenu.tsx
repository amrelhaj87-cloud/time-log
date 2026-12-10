import React, { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Maximize2, Play, Sparkles, X } from 'lucide-react';
import {
  POMODORO_SCENE_OPTIONS,
  PomodoroBackgroundScene,
  SavedYouTubeVideo,
  YouTubePlayMode,
  extractYouTubeVideoId
} from '../../utils/pomodoroScenes';

interface PomodoroSceneMenuProps {
  isOpen: boolean;
  scene: PomodoroBackgroundScene;
  youtubeMode: YouTubePlayMode;
  activeYouTubeId: string | null;
  savedVideos: SavedYouTubeVideo[];
  isFullscreen: boolean;
  onToggleOpen: () => void;
  onClose: () => void;
  onSelectScene: (scene: PomodoroBackgroundScene) => void;
  onChangeYouTubeMode: (mode: Exclude<YouTubePlayMode, 'off'>) => void;
  onApplyYouTube: (videoId: string, mode: Exclude<YouTubePlayMode, 'off'>, label?: string) => void;
  onStopYouTube: () => void;
  onRemoveSavedVideo: (videoId: string) => void;
  onToggleFullscreen: () => void;
  menuPlacement?: 'bottom' | 'top';
  menuAlign?: 'auto' | 'left' | 'right';
  triggerClassName?: string;
  lang: 'ar' | 'en';
}

/** Compact header icon trigger + dropdown menu for offline scenes & dual YouTube modes. */
export const PomodoroSceneMenu: React.FC<PomodoroSceneMenuProps> = ({
  isOpen,
  scene,
  youtubeMode,
  activeYouTubeId,
  savedVideos,
  isFullscreen,
  onToggleOpen,
  onClose,
  onSelectScene,
  onChangeYouTubeMode,
  onApplyYouTube,
  onStopYouTube,
  onRemoveSavedVideo,
  onToggleFullscreen,
  menuPlacement = 'bottom',
  menuAlign = 'auto',
  triggerClassName,
  lang
}) => {
  const [urlInput, setUrlInput] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const [pendingMode, setPendingMode] = useState<Exclude<YouTubePlayMode, 'off'>>(
    youtubeMode === 'audio' ? 'audio' : 'video'
  );
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (youtubeMode !== 'off') {
      setPendingMode(youtubeMode);
    }
  }, [youtubeMode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [isOpen, onClose]);

  const activeBuiltIn = POMODORO_SCENE_OPTIONS.find((o) => o.id === scene);
  const isActive = scene !== 'none' || youtubeMode !== 'off';
  const alignClass = menuAlign === 'left' ? 'left-0' : menuAlign === 'right' ? 'right-0' : 'end-0';
  const placementClass =
    menuPlacement === 'top' ? `bottom-full mb-2 ${alignClass}` : `top-full mt-2 ${alignClass}`;

  const handleSubmitUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const id = extractYouTubeVideoId(urlInput);
    if (!id) {
      setUrlError(
        lang === 'ar'
          ? 'الرابط غير صالح — أدخل رابط يوتيوب صحيح أو معرّف الفيديو (11 حرفاً).'
          : 'Invalid YouTube link — paste a valid youtube.com / youtu.be URL or video ID.'
      );
      return;
    }
    setUrlError(null);
    setUrlInput('');
    onApplyYouTube(id, pendingMode, id);
  };

  const handleModePillClick = (nextMode: Exclude<YouTubePlayMode, 'off'>) => {
    setPendingMode(nextMode);
    if (youtubeMode !== 'off' && activeYouTubeId) {
      onChangeYouTubeMode(nextMode);
    }
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={onToggleOpen}
        aria-expanded={isOpen}
        className={
          triggerClassName ||
          `relative p-1.5 rounded-xl border transition-all flex items-center justify-center cursor-pointer ${
            isActive
              ? 'border-indigo-500/60 bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-200 shadow-indigo-500/20 shadow-xs'
              : 'border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--card)] text-[var(--ink-soft)] hover:text-[var(--ink)]'
          }`
        }
        title={
          youtubeMode !== 'off'
            ? lang === 'ar'
              ? `يوتيوب (${youtubeMode === 'audio' ? 'صوت فقط' : 'فيديو كامل'})`
              : `YouTube (${youtubeMode === 'audio' ? 'Audio only' : 'Full video'})`
            : activeBuiltIn && scene !== 'none'
              ? lang === 'ar'
                ? activeBuiltIn.labelAr
                : activeBuiltIn.labelEn
              : lang === 'ar'
                ? 'مشاهد التركيز ورابط يوتيوب'
                : 'Focus Scenes & YouTube'
        }
      >
        {youtubeMode !== 'off' ? (
          <Play className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
        ) : activeBuiltIn && scene !== 'none' ? (
          <span className="text-xs leading-none">{activeBuiltIn.icon}</span>
        ) : (
          <ImageIcon className="w-3.5 h-3.5" />
        )}
      </button>

      {isOpen && (
        <div
          className={`absolute ${placementClass} w-64 sm:w-72 max-h-[60vh] overflow-y-auto bg-[var(--card)] border border-[var(--line)] rounded-2xl p-3 shadow-2xl backdrop-blur-2xl z-40 animate-in fade-in zoom-in-95`}
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--line)]">
            <span className="text-[11px] font-bold text-[var(--ink)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              {lang === 'ar' ? 'الخلفيات المتحركة ويوتيوب' : 'Animated Scenes & YouTube'}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
              className="p-1 text-[var(--ink-soft)] hover:text-[var(--ink)] rounded-lg hover:bg-[var(--bg)] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Built-in offline animated scenes */}
          <div className="grid grid-cols-2 gap-1.5">
            {POMODORO_SCENE_OPTIONS.map((opt) => {
              const isSelected = scene === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectScene(opt.id)}
                  className={`px-2 py-1.5 rounded-xl text-[11px] font-medium text-start flex items-center gap-1.5 border transition-all cursor-pointer ${
                    opt.id === 'none' ? 'col-span-2' : ''
                  } ${
                    isSelected
                      ? 'bg-indigo-600 border-indigo-600 text-white font-bold shadow-xs'
                      : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-soft)] hover:text-[var(--ink)] hover:border-indigo-400'
                  }`}
                >
                  <span>{opt.icon}</span>
                  <span className="truncate flex-1">{lang === 'ar' ? opt.labelAr : opt.labelEn}</span>
                  {isSelected && <span className="text-[10px]">✓</span>}
                </button>
              );
            })}
          </div>

          {/* YouTube Study With Me section */}
          <div className="mt-2.5 pt-2.5 border-t border-[var(--line)] flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[var(--ink)] flex items-center gap-1.5">
                <span aria-hidden="true">▶️</span>
                <span>{lang === 'ar' ? 'يوتيوب (Study With Me)' : 'YouTube (Study With Me)'}</span>
              </span>
              {youtubeMode !== 'off' && (
                <button
                  type="button"
                  onClick={onStopYouTube}
                  className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                >
                  {lang === 'ar' ? 'إيقاف اليوتيوب' : 'Stop YouTube'}
                </button>
              )}
            </div>

            {/* Dual YouTube play mode pills */}
            <div className="grid grid-cols-2 gap-1 bg-[var(--bg)] p-0.5 rounded-xl border border-[var(--line)]">
              <button
                type="button"
                onClick={() => handleModePillClick('video')}
                className={`py-1 px-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  pendingMode === 'video'
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                <span>🎬</span>
                <span>{lang === 'ar' ? 'فيديو كامل' : 'Full video'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleModePillClick('audio')}
                className={`py-1 px-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  pendingMode === 'audio'
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                <span>🎧</span>
                <span>{lang === 'ar' ? 'صوت فقط' : 'Audio only'}</span>
              </button>
            </div>

            <form onSubmit={handleSubmitUrl} className="flex items-center gap-1.5">
              <input
                type="text"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  if (urlError) setUrlError(null);
                }}
                placeholder={lang === 'ar' ? 'الصق رابط يوتيوب...' : 'Paste YouTube link...'}
                dir="ltr"
                className="flex-1 min-w-0 bg-[var(--bg)] border border-[var(--line)] focus:border-indigo-500 rounded-lg px-2.5 py-1.5 text-[11px] text-[var(--ink)] placeholder-[var(--ink-faint)] outline-hidden"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold transition-colors cursor-pointer shrink-0"
              >
                {lang === 'ar' ? 'تشغيل' : 'Load'}
              </button>
            </form>

            {urlError && (
              <p className="text-[10px] text-rose-600 dark:text-rose-400 leading-snug">{urlError}</p>
            )}

            {savedVideos.length > 0 && (
              <div className="flex flex-wrap items-center gap-1">
                {savedVideos.map((vid) => {
                  const isActiveYt = youtubeMode !== 'off' && activeYouTubeId === vid.id;
                  return (
                    <div
                      key={vid.id}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-mono transition-colors ${
                        isActiveYt
                          ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-200 font-bold'
                          : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-soft)]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onApplyYouTube(vid.id, pendingMode, vid.label)}
                        className="hover:text-[var(--ink)] cursor-pointer truncate max-w-[110px]"
                        title={`https://youtu.be/${vid.id}`}
                      >
                        ▶ {vid.label}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveSavedVideo(vid.id)}
                        aria-label={lang === 'ar' ? 'حذف' : 'Remove'}
                        className="text-[var(--ink-faint)] hover:text-rose-500 cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <p className="text-[10px] text-[var(--ink-faint)] leading-relaxed">
              {pendingMode === 'audio'
                ? lang === 'ar'
                  ? '🎧 وضع الصوت يحفظ تصميمك وخلفيتك — ويُكتم الصوت الداخلي تلقائياً.'
                  : '🎧 Audio mode keeps your Time Log design & scene — internal audio pauses.'
                : lang === 'ar'
                  ? '🎬 في ملء الشاشة يظهر الفيديو كاملاً والتايمر يعوم فوقه.'
                  : '🎬 In Fullscreen, the video fills the screen with the timer floating on top.'}
            </p>
          </div>

          {!isFullscreen && (
            <button
              type="button"
              onClick={() => {
                onToggleFullscreen();
                onClose();
              }}
              className="mt-2.5 w-full py-1.5 px-2.5 rounded-xl border border-indigo-200/80 dark:border-indigo-800/60 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'عرض بملء الشاشة' : 'Enter Fullscreen'}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
