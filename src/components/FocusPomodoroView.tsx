import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Eye,
  EyeOff,
  Headphones,
  Link2,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Square,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { STRINGS } from '../constants/config';
import { TagCode, ThemeMode } from '../types';
import { soundManager } from '../utils/soundEffects';
import {
  isNotifyEnabled,
  setNotifyEnabled,
  ensureNotificationPermission,
  showTimerNotification,
  buildTimerNotificationPayload
} from '../utils/timerAlerts';
import {
  ambientAudio,
  loadSoundChoice,
  saveSoundChoice,
  AmbientSoundType
} from '../utils/ambientAudio';
import { calculatePomodoroHourSplits, PomodoroSplit } from '../utils/dateUtils';
import {
  POMO_TAG_KEYS,
  PRESET_DURATIONS,
  PomodoroMode,
  formatCountdown,
  getNextSessionCount,
  getSuggestedBreakMinutes,
  parseCustomDurationMinutes,
  softenResumeVolume
} from '../utils/pomodoroHelpers';
import { usePomodoroTabTitle, usePomodoroTimerTick } from '../hooks/usePomodoroEffects';
import { TaskTimeBadge } from './TaskTime';
import { PomodoroHeader } from './Pomodoro/PomodoroHeader';
import { PomodoroCompletionModal } from './Pomodoro/PomodoroCompletionModal';
import { PomodoroSceneBackdrop } from './Pomodoro/PomodoroSceneBackdrop';
import { FullscreenHudLayout, PomodoroFullscreenHud } from './Pomodoro/PomodoroFullscreenHud';
import {
  PomodoroBackgroundScene,
  SavedYouTubeVideo,
  YouTubePlayMode,
  buildYouTubeEmbedUrl,
  loadActiveYouTubeId,
  loadSavedScene,
  loadSavedYouTubeVideos,
  loadYouTubeMode,
  removeSavedYouTubeVideo,
  saveActiveYouTubeId,
  saveScene,
  saveYouTubeMode,
  saveYouTubeVideo,
  sendYouTubeCommand
} from '../utils/pomodoroScenes';

export type { PomodoroMode };

const AMBIENT_PREVIEW_MS = 5000;

/** A task (inbox idea / golden goal / priority) this Pomodoro is working on (#48). */
export interface PomodoroLinkedTask {
  label: string;
  tag: TagCode;
  spentMins?: number;
  estimateMins?: number;
  /** Changes every time the user presses the tomato so the timer re-applies the task. */
  nonce: number;
}

interface FocusPomodoroViewProps {
  isOpen: boolean;
  onClose: () => void;
  onRequestOpen?: () => void;
  onTimerStateChange?: (state: { isRunning: boolean; timeFormatted: string; mode: PomodoroMode }) => void;
  onLogToCurrentHour?: (text: string, minutes: number, tag: TagCode, updateTagOnly?: boolean) => void;
  onLogPomodoroSplits?: (text: string, splits: PomodoroSplit[], tag: TagCode) => void;
  goldenGoalText?: string;
  linkedTask?: PomodoroLinkedTask | null;
  onUnlinkTask?: () => void;
  onSetLinkedEstimate?: (mins: number | undefined) => void;
  onCreditLinkedTask?: (minutes: number, finished: boolean) => void;
  themeMode?: ThemeMode;
  isDarkEffective?: boolean;
  onCycleThemeMode?: () => void;
  lang: 'ar' | 'en';
}

export const FocusPomodoroView: React.FC<FocusPomodoroViewProps> = ({
  isOpen,
  onClose,
  onRequestOpen,
  onTimerStateChange,
  onLogToCurrentHour,
  onLogPomodoroSplits,
  goldenGoalText,
  linkedTask,
  onUnlinkTask,
  onSetLinkedEstimate,
  onCreditLinkedTask,
  themeMode = 'light',
  isDarkEffective = false,
  onCycleThemeMode,
  lang
}) => {
  const t = STRINGS[lang];

  // Pomodoro State
  const [mode, setMode] = useState<PomodoroMode>('focus');
  const [focusDurationMin, setFocusDurationMin] = useState<number>(25);
  const [breakDurationMin, setBreakDurationMin] = useState<number>(5);

  const activeDurationMin = mode === 'focus' ? focusDurationMin : breakDurationMin;

  const getDurationForMode = (m: PomodoroMode, customMins?: number) => {
    const mins = customMins ?? (m === 'focus' ? focusDurationMin : breakDurationMin);
    return mins * 60;
  };

  const [totalSeconds, setTotalSeconds] = useState<number>(() => getDurationForMode('focus'));
  const [timeLeft, setTimeLeft] = useState<number>(() => getDurationForMode('focus'));
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [sessionCount, setSessionCount] = useState<number>(1);
  const [taskText, setTaskText] = useState<string>(() => goldenGoalText || '');
  const [selectedTag, setSelectedTag] = useState<TagCode>('E');

  // Ambient Audio State (focus and break each remember their own sound)
  const [focusSound, setFocusSound] = useState<AmbientSoundType>(() => loadSoundChoice('focus'));
  const [breakSound, setBreakSound] = useState<AmbientSoundType>(() => loadSoundChoice('break'));
  const ambientSound = mode === 'focus' ? focusSound : breakSound;
  const [volume, setVolume] = useState<number>(() => Math.round(ambientAudio.getVolume() * 100));
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [showAmbientMenu, setShowAmbientMenu] = useState<boolean>(false);
  const [isPreviewingSound, setIsPreviewingSound] = useState<boolean>(false);

  // Focus Scenes, Fullscreen HUD & Dual YouTube State (#58)
  const [scene, setScene] = useState<PomodoroBackgroundScene>(() => loadSavedScene());
  const [youtubeMode, setYoutubeMode] = useState<YouTubePlayMode>(() => loadYouTubeMode());
  const [activeYouTubeId, setActiveYouTubeId] = useState<string | null>(() => loadActiveYouTubeId());
  const [savedYouTubeVideos, setSavedYouTubeVideos] = useState<SavedYouTubeVideo[]>(() => loadSavedYouTubeVideos());
  const [showSceneMenu, setShowSceneMenu] = useState<boolean>(false);
  const [youtubeMuted, setYoutubeMuted] = useState<boolean>(false);
  const [showAudioMiniPlayer, setShowAudioMiniPlayer] = useState<boolean>(false);
  const [fsLayout, setFsLayout] = useState<FullscreenHudLayout>('center');
  const [fsControlsVisible, setFsControlsVisible] = useState<boolean>(true);

  // Fullscreen, Completion & Custom Duration State
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showCompletedPrompt, setShowCompletedPrompt] = useState<boolean>(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState<boolean>(false);
  const [lastCompletedMins, setLastCompletedMins] = useState<number>(25);
  const [suggestedBreakMin, setSuggestedBreakMin] = useState<number>(5);
  const [pendingSplits, setPendingSplits] = useState<PomodoroSplit[]>([]);
  const [isEditingCustomMin, setIsEditingCustomMin] = useState<boolean>(false);
  const [customMinInput, setCustomMinInput] = useState<string>('30');
  const [notifyEnabled, setNotifyEnabledState] = useState<boolean>(() => isNotifyEnabled());
  const [isAlertFlashing, setIsAlertFlashing] = useState<boolean>(false);
  const [taskFinished, setTaskFinished] = useState<boolean>(false);

  const timerRef = useRef<number | null>(null);
  const endTimeRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sessionStartTimeRef = useRef<Date | null>(null);
  const previewTimeoutRef = useRef<number | null>(null);
  const fsHideTimerRef = useRef<number | null>(null);
  const youtubeIframeRef = useRef<HTMLIFrameElement | null>(null);

  const pauseYouTubeVideo = useCallback(() => {
    sendYouTubeCommand(youtubeIframeRef.current, 'pauseVideo');
  }, []);

  const exitFullscreenIfActive = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    setIsFullscreen(false);
  }, []);

  const handleToggleYouTubeMute = useCallback(() => {
    setYoutubeMuted((prev) => {
      const next = !prev;
      sendYouTubeCommand(youtubeIframeRef.current, next ? 'mute' : 'unMute');
      return next;
    });
  }, []);

  const handleYouTubeIframeLoad = useCallback(() => {
    if (youtubeMuted) {
      sendYouTubeCommand(youtubeIframeRef.current, 'mute');
    }
  }, [youtubeMuted]);

  const bumpFsControls = useCallback(() => {
    setFsControlsVisible(true);
    if (fsHideTimerRef.current !== null) {
      window.clearTimeout(fsHideTimerRef.current);
      fsHideTimerRef.current = null;
    }
    if (isFullscreen && isRunning && !showAmbientMenu && !showSceneMenu) {
      fsHideTimerRef.current = window.setTimeout(() => {
        fsHideTimerRef.current = null;
        setFsControlsVisible(false);
      }, 3000);
    }
  }, [isFullscreen, isRunning, showAmbientMenu, showSceneMenu]);

  useEffect(() => {
    bumpFsControls();
    return () => {
      if (fsHideTimerRef.current !== null) {
        window.clearTimeout(fsHideTimerRef.current);
        fsHideTimerRef.current = null;
      }
    };
  }, [bumpFsControls]);

  const clearPreviewTimer = useCallback(() => {
    if (previewTimeoutRef.current !== null) {
      window.clearTimeout(previewTimeoutRef.current);
      previewTimeoutRef.current = null;
    }
    setIsPreviewingSound(false);
  }, []);

  const stopPreviewAudio = useCallback(() => {
    clearPreviewTimer();
    ambientAudio.stop();
  }, [clearPreviewTimer]);

  const startSoundPreview = useCallback(
    (soundType: AmbientSoundType, overrideUnmuted = false) => {
      clearPreviewTimer();
      if (soundType === 'none' || (isMuted && !overrideUnmuted)) {
        ambientAudio.stop();
        return;
      }
      ambientAudio.playSound(soundType);
      setIsPreviewingSound(true);
      previewTimeoutRef.current = window.setTimeout(() => {
        previewTimeoutRef.current = null;
        setIsPreviewingSound(false);
        ambientAudio.stop();
      }, AMBIENT_PREVIEW_MS);
    },
    [clearPreviewTimer, isMuted]
  );

  const closeAmbientMenu = useCallback(() => {
    setShowAmbientMenu(false);
    if (!isRunning) {
      stopPreviewAudio();
    }
  }, [isRunning, stopPreviewAudio]);

  const toggleAmbientMenu = useCallback(() => {
    if (showAmbientMenu) {
      closeAmbientMenu();
    } else {
      setShowSceneMenu(false);
      setShowAmbientMenu(true);
    }
  }, [showAmbientMenu, closeAmbientMenu]);

  const toggleSceneMenu = useCallback(() => {
    if (showSceneMenu) {
      setShowSceneMenu(false);
    } else {
      if (showAmbientMenu) {
        closeAmbientMenu();
      }
      setShowSceneMenu(true);
    }
  }, [showSceneMenu, showAmbientMenu, closeAmbientMenu]);

  const handleSelectScene = useCallback(
    (nextScene: PomodoroBackgroundScene) => {
      setScene(nextScene);
      saveScene(nextScene);
      if (youtubeMode === 'video') {
        setYoutubeMode('off');
        saveYouTubeMode('off');
      }
    },
    [youtubeMode]
  );

  const handleChangeYouTubeMode = useCallback(
    (nextMode: Exclude<YouTubePlayMode, 'off'>) => {
      setYoutubeMode(nextMode);
      saveYouTubeMode(nextMode);
      setShowAudioMiniPlayer(false);
      if (isFullscreen) {
        setFsLayout(nextMode === 'video' ? 'corner' : 'center');
      }
    },
    [isFullscreen]
  );

  const handleApplyYouTube = useCallback(
    (videoId: string, nextMode: Exclude<YouTubePlayMode, 'off'>, label?: string) => {
      const updated = saveYouTubeVideo(videoId, label);
      setSavedYouTubeVideos(updated);
      setActiveYouTubeId(videoId);
      saveActiveYouTubeId(videoId);
      setYoutubeMode(nextMode);
      saveYouTubeMode(nextMode);
      setShowAudioMiniPlayer(false);
      setShowSceneMenu(false);
      if (isFullscreen && nextMode === 'video') {
        setFsLayout('corner');
      }
      // Pause internal ambient audio automatically so YouTube audio doesn't clash
      stopPreviewAudio();
    },
    [isFullscreen, stopPreviewAudio]
  );

  const handleStopYouTube = useCallback(() => {
    pauseYouTubeVideo();
    setYoutubeMode('off');
    saveYouTubeMode('off');
    setShowAudioMiniPlayer(false);
  }, [pauseYouTubeVideo]);

  const handleRemoveSavedYouTube = useCallback(
    (videoId: string) => {
      const updated = removeSavedYouTubeVideo(videoId);
      setSavedYouTubeVideos(updated);
      if (activeYouTubeId === videoId) {
        setActiveYouTubeId(null);
        saveActiveYouTubeId(null);
        if (youtubeMode !== 'off') {
          setYoutubeMode('off');
          saveYouTubeMode('off');
          setShowAudioMiniPlayer(false);
        }
      }
    },
    [activeYouTubeId, youtubeMode]
  );

  const handleToggleNotify = () => {
    const next = !notifyEnabled;
    setNotifyEnabledState(next);
    setNotifyEnabled(next);
    if (next) ensureNotificationPermission();
  };

  const handleSelectSound = (soundType: AmbientSoundType) => {
    if (mode === 'focus') setFocusSound(soundType);
    else setBreakSound(soundType);
    saveSoundChoice(mode, soundType);
    if (soundType === 'none') {
      stopPreviewAudio();
    } else if (isRunning) {
      clearPreviewTimer();
      if (!isMuted) {
        ambientAudio.playSound(soundType);
      }
    } else {
      startSoundPreview(soundType);
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    ambientAudio.setVolume(newVol / 100);
    const unmutedNow = newVol > 0 && isMuted;
    if (unmutedNow) {
      setIsMuted(false);
    }
    if (!isRunning && ambientSound !== 'none') {
      if (newVol > 0) {
        startSoundPreview(ambientSound, true);
      } else {
        stopPreviewAudio();
      }
    }
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      ambientAudio.setVolume(volume / 100);
      if (ambientSound !== 'none') {
        if (isRunning) {
          clearPreviewTimer();
          ambientAudio.playSound(ambientSound);
        } else {
          startSoundPreview(ambientSound, true);
        }
      }
    } else {
      setIsMuted(true);
      ambientAudio.setVolume(0);
      if (!isRunning) {
        stopPreviewAudio();
      }
    }
  };

  const handleSwitchMode = (newMode: PomodoroMode, customMins?: number) => {
    setMode(newMode);
    setIsRunning(false);
    setIsEditingCustomMin(false);
    setShowAmbientMenu(false);
    setShowSceneMenu(false);
    stopPreviewAudio();
    endTimeRef.current = null;
    sessionStartTimeRef.current = null;
    setPendingSplits([]);
    setShowDiscardConfirm(false);
    setShowCompletedPrompt(false);
    if (customMins !== undefined) {
      if (newMode === 'focus') setFocusDurationMin(customMins);
      else setBreakDurationMin(customMins);
    }
    const targetMins = customMins ?? (newMode === 'focus' ? focusDurationMin : breakDurationMin);
    const secs = targetMins * 60;
    setTotalSeconds(secs);
    setTimeLeft(secs);
  };

  const handleApplyCustomMinutes = () => {
    const parsed = parseCustomDurationMinutes(customMinInput);
    if (parsed !== null) {
      handleSwitchMode(mode, parsed);
    } else {
      setIsEditingCustomMin(false);
    }
  };

  const handleTogglePlayPause = () => {
    soundManager.playClick();
    if (isRunning) {
      setIsRunning(false);
      stopPreviewAudio();
      endTimeRef.current = null;
    } else {
      clearPreviewTimer();
      setShowAmbientMenu(false);
      setShowSceneMenu(false);
      endTimeRef.current = Date.now() + timeLeft * 1000;
      if (!sessionStartTimeRef.current && mode === 'focus') {
        sessionStartTimeRef.current = new Date();
      }
      setIsRunning(true);
      if (notifyEnabled) {
        ensureNotificationPermission();
      }
      if (ambientSound !== 'none' && !isMuted) {
        const softenedVol = softenResumeVolume(ambientAudio.getVolume());
        ambientAudio.setVolume(softenedVol);
        setVolume(Math.round(softenedVol * 100));
        ambientAudio.playSound(ambientSound);
      }
    }
  };

  const handleEndSession = () => {
    if (mode !== 'focus') return;
    soundManager.playClick();
    setIsRunning(false);
    setShowAmbientMenu(false);
    setShowSceneMenu(false);
    stopPreviewAudio();
    pauseYouTubeVideo();
    exitFullscreenIfActive();
    endTimeRef.current = null;

    const elapsedSeconds = totalSeconds - timeLeft;
    const elapsedMinutes = Math.max(1, Math.round(elapsedSeconds / 60));

    if (elapsedSeconds >= 45 || timeLeft <= 60) {
      setLastCompletedMins(elapsedMinutes);
      setSuggestedBreakMin(getSuggestedBreakMinutes(sessionCount));

      const endTime = new Date();
      const startTime = sessionStartTimeRef.current || new Date(endTime.getTime() - elapsedMinutes * 60000);
      const splits = calculatePomodoroHourSplits(startTime, endTime, elapsedMinutes);
      setPendingSplits(splits);

      setShowDiscardConfirm(false);
      setShowCompletedPrompt(true);
    } else {
      setTimeLeft(totalSeconds);
      sessionStartTimeRef.current = null;
    }
  };

  const handleDiscardSession = () => {
    soundManager.playClick();
    setIsRunning(false);
    setShowAmbientMenu(false);
    setShowSceneMenu(false);
    stopPreviewAudio();
    endTimeRef.current = null;
    sessionStartTimeRef.current = null;
    setPendingSplits([]);
    setShowDiscardConfirm(false);
    const secs = getDurationForMode(mode);
    setTotalSeconds(secs);
    setTimeLeft(secs);
  };

  const handleDiscardCompletedSession = () => {
    soundManager.playClick();
    setTaskFinished(false);
    setShowDiscardConfirm(false);
    setShowCompletedPrompt(false);
    sessionStartTimeRef.current = null;
    setPendingSplits([]);
    handleSwitchMode('break', suggestedBreakMin);
  };

  const handleConfirmAndSaveSession = () => {
    soundManager.playClick();
    const cleanText = taskText.trim() || (lang === 'ar' ? 'جلسة تركيز بومودورو' : 'Pomodoro Focus Session');
    if (onLogPomodoroSplits && pendingSplits.length > 0) {
      onLogPomodoroSplits(cleanText, pendingSplits, selectedTag);
    } else if (onLogToCurrentHour) {
      onLogToCurrentHour(cleanText, lastCompletedMins, selectedTag);
    }
    if (linkedTask && onCreditLinkedTask) {
      onCreditLinkedTask(lastCompletedMins, taskFinished);
    }
    setTaskFinished(false);
    setShowDiscardConfirm(false);
    setShowCompletedPrompt(false);
    sessionStartTimeRef.current = null;
    setPendingSplits([]);
    handleSwitchMode('break', suggestedBreakMin);
  };

  const handleTimerFinish = () => {
    setIsRunning(false);
    ambientAudio.stop();
    pauseYouTubeVideo();
    exitFullscreenIfActive();
    endTimeRef.current = null;
    if (mode === 'focus') {
      soundManager.playTimerCompleteChime();
    } else {
      soundManager.playBreakCompleteChime();
    }

    const completedMins = Math.max(1, Math.round(totalSeconds / 60));

    if (isNotifyEnabled() && (document.hidden || !document.hasFocus())) {
      const payload = buildTimerNotificationPayload({
        mode,
        minutes: completedMins,
        taskText,
        lang
      });
      showTimerNotification(payload.title, payload.body, {
        image: payload.image,
        icon: payload.icon,
        tag: payload.tag
      });
      setIsAlertFlashing(true);
      try {
        window.focus();
      } catch {
        // Ignore if browser blocks window.focus()
      }
    }

    if (!isOpen && onRequestOpen) {
      onRequestOpen();
    }

    try {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    } catch {
      // Ignore confetti errors in headless/restricted environments
    }

    setLastCompletedMins(completedMins);

    if (mode === 'focus') {
      const endTime = new Date();
      const startTime = sessionStartTimeRef.current || new Date(endTime.getTime() - completedMins * 60000);
      const splits = calculatePomodoroHourSplits(startTime, endTime, completedMins);
      setPendingSplits(splits);

      setSuggestedBreakMin(sessionCount >= 4 ? 15 : 5);
      setShowDiscardConfirm(false);
      setShowCompletedPrompt(true);
      setSessionCount(getNextSessionCount(sessionCount));
    } else {
      setMode('focus');
      const secs = focusDurationMin * 60;
      setTotalSeconds(secs);
      setTimeLeft(secs);
    }
  };

  // #48: pressing the tomato on a task fills in its name and tag (and returns to focus if idle on a break)
  useEffect(() => {
    if (!linkedTask) return;
    setTaskText(linkedTask.label);
    if (POMO_TAG_KEYS.includes(linkedTask.tag)) setSelectedTag(linkedTask.tag);
    if (mode === 'break' && !isRunning) handleSwitchMode('focus');
  }, [linkedTask?.nonce]); // eslint-disable-line react-hooks/exhaustive-deps -- re-apply only when a new tomato press happens

  usePomodoroTimerTick({
    isRunning,
    isOpen,
    timeLeft,
    setTimeLeft,
    endTimeRef,
    timerRef,
    onFinish: handleTimerFinish
  });

  const timeFormatted = formatCountdown(timeLeft);

  usePomodoroTabTitle({
    isRunning,
    timeFormatted,
    mode,
    isAlertFlashing,
    setIsAlertFlashing,
    lang
  });

  const toggleFullscreen = async () => {
    const entering = !document.fullscreenElement && !isFullscreen;
    if (entering) {
      setFsLayout(youtubeMode === 'video' && activeYouTubeId ? 'corner' : 'center');
      setFsControlsVisible(true);
    }
    try {
      if (!document.fullscreenElement) {
        if (containerRef.current) {
          await containerRef.current.requestFullscreen();
          setIsFullscreen(true);
        }
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen(!isFullscreen);
    }
  };

  const handleSkipMode = () => {
    soundManager.playClick();
    stopPreviewAudio();
    if (mode === 'focus') {
      handleSwitchMode('break', getSuggestedBreakMinutes(sessionCount));
    } else {
      handleSwitchMode('focus');
    }
  };

  // Lock background page scrollbars while Pomodoro overlay is open
  useEffect(() => {
    if (!isOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isOpen]);

  // Sync fullscreen state when browser exits fullscreen via native Esc (keep YouTube playing)
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Keyboard Shortcuts (Space for play/pause, Esc closes menus or exits fullscreen while keeping YouTube playing, then closes Pomodoro)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (showSceneMenu) {
          setShowSceneMenu(false);
          return;
        }
        if (showAmbientMenu) {
          closeAmbientMenu();
          return;
        }
        if (isEditingCustomMin) {
          setIsEditingCustomMin(false);
          return;
        }
        if (showCompletedPrompt) {
          setShowDiscardConfirm((prev) => !prev);
          return;
        }
        if (isFullscreen) {
          setIsFullscreen(false);
          return;
        }
        pauseYouTubeVideo();
        if (!isRunning) {
          stopPreviewAudio();
        }
        onClose();
        return;
      }

      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlayPause();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, isFullscreen, showSceneMenu, showAmbientMenu, isEditingCustomMin, showCompletedPrompt, showDiscardConfirm, isRunning, ambientSound, closeAmbientMenu, stopPreviewAudio, pauseYouTubeVideo, onClose]); // eslint-disable-line react-hooks/exhaustive-deps -- handleTogglePlayPause is a plain handler; adding it only re-binds the listener

  useEffect(() => {
    return () => {
      stopPreviewAudio();
    };
  }, [stopPreviewAudio]);

  useEffect(() => {
    if (onTimerStateChange) {
      onTimerStateChange({ isRunning, timeFormatted, mode });
    }
  }, [isRunning, timeFormatted, mode, onTimerStateChange]);

  const progressPercent = totalSeconds > 0 ? ((totalSeconds - timeLeft) / totalSeconds) * 100 : 0;
  const radius = 135;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  const themeStyles = useMemo(() => {
    if (mode === 'focus') {
      return {
        accent: 'text-indigo-600 dark:text-indigo-400',
        bgGlow: 'from-indigo-500/10 via-purple-500/5 to-transparent',
        border: 'border-indigo-500/30',
        ringStroke: 'stroke-indigo-600 dark:stroke-indigo-400',
        trackStroke: 'stroke-slate-200 dark:stroke-slate-800',
        chipActive: 'bg-indigo-600 text-white shadow-indigo-500/25',
        label: t.pomoFocus,
        icon: '🎯'
      };
    }
    return {
      accent: 'text-emerald-600 dark:text-emerald-400',
      bgGlow: 'from-emerald-500/10 via-teal-500/5 to-transparent',
      border: 'border-emerald-500/30',
      ringStroke: 'stroke-emerald-500 dark:stroke-emerald-400',
      trackStroke: 'stroke-slate-200 dark:stroke-slate-800',
      chipActive: 'bg-emerald-600 text-white shadow-emerald-500/25',
      label: t.pomoBreak,
      icon: '☕'
    };
  }, [mode, t]);

  if (!isOpen) return null;

  const hasWallpaperScene = scene !== 'none';
  const isYouTubeVideo = youtubeMode === 'video' && Boolean(activeYouTubeId);
  const isYouTubeAudio = youtubeMode === 'audio' && Boolean(activeYouTubeId);

  const pomodoroCard = (
      <div
        className={`relative z-10 w-full max-w-md shrink-0 ${
          hasWallpaperScene
            ? 'bg-[var(--card)]/85 dark:bg-[var(--card)]/80 border-white/25 dark:border-white/15'
            : `bg-[var(--card)] border-[var(--line)] ${themeStyles.border}`
        } border rounded-3xl p-4 sm:p-5 shadow-2xl backdrop-blur-xl flex flex-col items-center transition-all duration-300 animate-in zoom-in-95`}
      >
        <PomodoroHeader
          sessionCount={sessionCount}
          mode={mode}
          isRunning={isRunning}
          notifyEnabled={notifyEnabled}
          onToggleNotify={handleToggleNotify}
          ambientSound={ambientSound}
          showAmbientMenu={showAmbientMenu}
          isPreviewingSound={isPreviewingSound}
          onToggleAmbientMenu={toggleAmbientMenu}
          onSelectSound={handleSelectSound}
          onCloseAmbientMenu={closeAmbientMenu}
          isMuted={isMuted}
          onToggleMute={toggleMute}
          volume={volume}
          onVolumeChange={handleVolumeChange}
          themeMode={themeMode}
          isDarkEffective={isDarkEffective}
          onCycleThemeMode={onCycleThemeMode}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          onExitOrMinimize={() => {
            setShowAmbientMenu(false);
            setShowSceneMenu(false);
            pauseYouTubeVideo();
            if (!isRunning) {
              stopPreviewAudio();
            }
            onClose();
          }}
          scene={scene}
          youtubeMode={youtubeMode}
          showSceneMenu={showSceneMenu}
          onToggleSceneMenu={toggleSceneMenu}
          onCloseSceneMenu={() => setShowSceneMenu(false)}
          onSelectScene={handleSelectScene}
          onChangeYouTubeMode={handleChangeYouTubeMode}
          activeYouTubeId={activeYouTubeId}
          savedYouTubeVideos={savedYouTubeVideos}
          onApplyYouTube={handleApplyYouTube}
          onStopYouTube={handleStopYouTube}
          onRemoveSavedYouTube={handleRemoveSavedYouTube}
          lang={lang}
        />

        {/* Mode Selector Tabs (Focus / Unified Break) */}
        <div className="w-full bg-[var(--bg)] p-1 rounded-2xl border border-[var(--line)] flex items-center justify-between gap-1 mb-2.5">
          <button
            type="button"
            onClick={() => handleSwitchMode('focus')}
            className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              mode === 'focus'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-[var(--ink-soft)] hover:text-[var(--ink)] hover:bg-[var(--card)]'
            }`}
          >
            <span>🎯</span>
            <span className="truncate">{t.pomoFocus}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchMode('break')}
            className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              mode === 'break'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-[var(--ink-soft)] hover:text-[var(--ink)] hover:bg-[var(--card)]'
            }`}
          >
            <span>☕</span>
            <span className="truncate">{t.pomoBreak}</span>
          </button>
        </div>

        {/* Quick Duration Presets & Custom Input */}
        <div className="w-full h-7 flex items-center justify-center mb-1.5 shrink-0">
          <div className="flex items-center gap-1.5">
            {PRESET_DURATIONS[mode].map((mins) => {
              const isSelected = activeDurationMin === mins && !isEditingCustomMin;
              const selectedClasses =
                mode === 'focus'
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-200 shadow-2xs'
                  : 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-200 shadow-2xs';
              const hoverBorder = mode === 'focus' ? 'hover:border-indigo-400' : 'hover:border-emerald-400';

              return (
                <button
                  key={`${mode}-${mins}`}
                  type="button"
                  disabled={isRunning}
                  onClick={() => {
                    if (isRunning) return;
                    handleSwitchMode(mode, mins);
                  }}
                  className={`px-2.5 py-0.5 rounded-lg text-[11px] font-mono font-bold transition-all border ${
                    isSelected
                      ? selectedClasses
                      : isRunning
                        ? 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-faint)] cursor-not-allowed opacity-50'
                        : `border-[var(--line)] bg-[var(--bg)] text-[var(--ink-soft)] hover:text-[var(--ink)] ${hoverBorder} cursor-pointer`
                  }`}
                >
                  {mins}m
                </button>
              );
            })}

            {isEditingCustomMin && !isRunning ? (
              <div
                className={`flex items-center gap-1 bg-[var(--bg)] border rounded-lg px-1.5 py-0.5 shadow-2xs ${
                  mode === 'focus' ? 'border-indigo-500' : 'border-emerald-500'
                }`}
              >
                <input
                  type="number"
                  min={1}
                  max={240}
                  autoFocus
                  value={customMinInput}
                  onChange={(e) => setCustomMinInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleApplyCustomMinutes();
                    } else if (e.key === 'Escape') {
                      e.stopPropagation();
                      setIsEditingCustomMin(false);
                    }
                  }}
                  onBlur={handleApplyCustomMinutes}
                  placeholder={mode === 'focus' ? '30' : '10'}
                  className="w-10 text-center text-[11px] font-mono font-bold bg-transparent text-[var(--ink)] outline-hidden"
                />
                <span className="text-[10px] font-mono text-[var(--ink-soft)]">m</span>
              </div>
            ) : (
              <button
                type="button"
                disabled={isRunning}
                onClick={() => {
                  if (isRunning) return;
                  setCustomMinInput(String(activeDurationMin));
                  setIsEditingCustomMin(true);
                }}
                title={
                  lang === 'ar'
                    ? 'إدخال مدة مخصصة بالدقائق (1 - 240 دقيقة)'
                    : 'Enter custom duration in minutes (1 - 240m)'
                }
                className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold transition-all border flex items-center gap-1 ${
                  !PRESET_DURATIONS[mode].includes(activeDurationMin)
                    ? mode === 'focus'
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-200 shadow-2xs font-mono'
                      : 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-200 shadow-2xs font-mono'
                    : isRunning
                      ? 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-faint)] cursor-not-allowed opacity-50'
                      : `border-[var(--line)] bg-[var(--bg)] text-[var(--ink-soft)] hover:text-[var(--ink)] ${
                          mode === 'focus' ? 'hover:border-indigo-400' : 'hover:border-emerald-400'
                        } cursor-pointer`
                }`}
              >
                <span>✏️</span>
                <span>
                  {!PRESET_DURATIONS[mode].includes(activeDurationMin)
                    ? `${activeDurationMin}m`
                    : lang === 'ar'
                      ? 'مخصص'
                      : 'Custom'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Circular Animated Progress Countdown Timer */}
        <div className="relative flex items-center justify-center my-1">
          <svg className="w-52 h-52 sm:w-56 sm:h-56 -rotate-90 transform" viewBox="0 0 320 320">
            <circle
              cx="160"
              cy="160"
              r={radius}
              className={`${themeStyles.trackStroke} transition-all`}
              strokeWidth="9"
              fill="transparent"
            />
            <circle
              cx="160"
              cy="160"
              r={radius}
              className={`${themeStyles.ringStroke} transition-all duration-500`}
              strokeWidth="9"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          <div className="absolute flex flex-col items-center justify-center text-center px-4">
            <span
              onClick={() => {
                if (!isRunning) {
                  setCustomMinInput(String(activeDurationMin));
                  setIsEditingCustomMin(true);
                }
              }}
              title={
                !isRunning
                  ? lang === 'ar'
                    ? 'انقر لتحديد مدة مخصصة بالدقائق'
                    : 'Click to set custom minutes'
                  : undefined
              }
              className={`text-4xl sm:text-5xl font-black font-mono tracking-tight text-[var(--ink)] drop-shadow-2xs ${
                !isRunning
                  ? `cursor-pointer transition-colors ${
                      mode === 'focus'
                        ? 'hover:text-indigo-600 dark:hover:text-indigo-400'
                        : 'hover:text-emerald-600 dark:hover:text-emerald-400'
                    }`
                  : ''
              }`}
            >
              {timeFormatted}
            </span>

            <span className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--ink-soft)] bg-[var(--bg)] border border-[var(--line)] px-2.5 py-0.5 rounded-full shadow-2xs">
              <span className="animate-pulse">{themeStyles.icon}</span>
              <span>{themeStyles.label}</span>
              {isRunning && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping ms-0.5" />}
            </span>
          </div>
        </div>

        {/* #48: the task this timer is linked to */}
        {linkedTask && (
          <div className="w-full mt-2 px-2.5 py-1.5 rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30 flex items-center gap-2 text-[11px]">
            <span className="shrink-0">🔗</span>
            <span className="font-semibold text-[var(--ink)] truncate flex-1 min-w-0" title={linkedTask.label}>
              {lang === 'ar' ? 'تعمل على: ' : 'Working on: '}
              {linkedTask.label}
            </span>
            <TaskTimeBadge
              spentMins={linkedTask.spentMins}
              estimateMins={linkedTask.estimateMins}
              lang={lang}
              onSetEstimate={onSetLinkedEstimate}
              showWhenEmpty
            />
            {onUnlinkTask && (
              <button
                type="button"
                onClick={onUnlinkTask}
                className="shrink-0 p-0.5 rounded-md text-[var(--ink-soft)] hover:text-rose-600 cursor-pointer"
                title={
                  lang === 'ar'
                    ? 'فك الربط — الجلسة لن تُضاف للمهمة'
                    : 'Unlink — the session will not be added to the task'
                }
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Focus Task Note Input / Break Notice */}
        <div className="w-full mt-2">
          {mode === 'focus' ? (
            <input
              type="text"
              value={taskText}
              onChange={(e) => setTaskText(e.target.value)}
              placeholder={t.pomoTaskPlaceholder}
              className="w-full bg-[var(--bg)] border border-[var(--line)] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-[var(--ink)] placeholder-[var(--ink-faint)] text-xs px-3.5 py-2 rounded-xl transition-all text-center focus:text-start outline-hidden"
            />
          ) : (
            <div className="w-full bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-xs font-medium px-3.5 py-2 rounded-xl text-center flex items-center justify-center gap-1.5">
              <span>☕</span>
              <span>
                {lang === 'ar'
                  ? 'وقت استراحة وتجديد النشاط — لا يتم تسجيل الاستراحة في ساعات اليوم'
                  : 'Refresh & recharge break — breaks are not logged to hours'}
              </span>
            </div>
          )}
        </div>

        {/* YouTube Audio-Only compact strip (preserves Time Log design & offline scene) */}
        {isYouTubeAudio && (
          <div className="w-full mt-2 px-2.5 py-1.5 rounded-xl border border-rose-200/80 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30 flex items-center justify-between gap-2 text-[11px]">
            <span className="font-bold text-rose-700 dark:text-rose-200 flex items-center gap-1.5 truncate">
              <Headphones className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'ar' ? 'صوت يوتيوب شغّال' : 'YouTube audio active'}</span>
            </span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleChangeYouTubeMode('video')}
                className="px-2 py-0.5 rounded-md border border-[var(--line)] bg-[var(--card)] hover:border-indigo-400 text-[10px] font-semibold text-[var(--ink)] cursor-pointer"
                title={lang === 'ar' ? 'التبديل لعرض الفيديو' : 'Switch to video'}
              >
                🎬 {lang === 'ar' ? 'فيديو' : 'Video'}
              </button>
              <button
                type="button"
                onClick={() => setShowAudioMiniPlayer((prev) => !prev)}
                className="p-1 rounded-md border border-[var(--line)] bg-[var(--card)] hover:border-indigo-400 text-[var(--ink-soft)] hover:text-[var(--ink)] cursor-pointer"
                title={lang === 'ar' ? 'إظهار/إخفاء المشغّل المصغّر' : 'Toggle mini player'}
              >
                <Eye className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={handleStopYouTube}
                className="p-1 rounded-md text-rose-600 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 cursor-pointer"
                title={lang === 'ar' ? 'إيقاف اليوتيوب' : 'Stop YouTube'}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {/* Primary Controls */}
        <div className="flex items-center justify-center gap-2 mt-3.5 w-full">
          <button
            type="button"
            onClick={handleDiscardSession}
            className={`p-2.5 rounded-2xl border transition-all cursor-pointer shadow-xs hover:scale-105 active:scale-95 ${
              timeLeft < totalSeconds || isRunning
                ? 'bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/60 border-amber-200 dark:border-amber-800/60 text-amber-600 dark:text-amber-300 hover:text-amber-700 dark:hover:text-amber-100'
                : 'bg-[var(--bg)] hover:bg-[var(--card)] border-[var(--line)] text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}
            title={
              timeLeft < totalSeconds || isRunning
                ? lang === 'ar'
                  ? 'إلغاء وإعادة ضبط المؤقت دون تسجيل'
                  : 'Cancel & reset timer without saving'
                : t.pomoReset
            }
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleTogglePlayPause}
            className={`flex-1 max-w-[170px] py-2.5 rounded-2xl font-black text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md hover:scale-105 active:scale-95 ${
              isRunning
                ? 'bg-amber-600 hover:bg-amber-500 text-white ring-4 ring-amber-500/20'
                : mode === 'break'
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white ring-4 ring-emerald-500/30'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white ring-4 ring-indigo-500/30'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-4 h-4 fill-current" />
                <span>{t.pomoPause}</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {timeLeft < totalSeconds ? t.pomoResume : mode === 'break' ? t.pomoStartBreak : t.pomoStart}
                </span>
              </>
            )}
          </button>

          {mode === 'focus' && (
            <button
              type="button"
              onClick={handleEndSession}
              className="p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800/60 text-rose-600 dark:text-rose-300 hover:text-rose-700 dark:hover:text-rose-100 transition-all cursor-pointer shadow-xs hover:scale-105 active:scale-95"
              title={lang === 'ar' ? 'إنهاء وحفظ الجلسة الآن في الساعة' : 'Finish & Save Session to Hour'}
            >
              <Square className="w-4 h-4 fill-current text-rose-500" />
            </button>
          )}

          <button
            type="button"
            onClick={handleSkipMode}
            className="p-2.5 rounded-2xl bg-[var(--bg)] hover:bg-[var(--card)] border border-[var(--line)] text-[var(--ink-soft)] hover:text-[var(--ink)] transition-all cursor-pointer shadow-xs hover:scale-105 active:scale-95"
            title={t.pomoSkip}
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* BOTTOM FOOTER: Keyboard shortcuts hint */}
        <footer className="w-full flex items-center justify-between text-[10px] text-[var(--ink-faint)] pt-3 mt-3 border-t border-[var(--line)]">
          <div className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg)] border border-[var(--line)] text-[var(--ink-soft)] font-mono text-[9px]">
              Space
            </kbd>
            <span>{lang === 'ar' ? 'تشغيل / إيقاف' : 'Play / Pause'}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg)] border border-[var(--line)] text-[var(--ink-soft)] font-mono text-[9px]">
              Esc
            </kbd>
            <span>{lang === 'ar' ? 'إغلاق' : 'Close'}</span>
          </div>
        </footer>
      </div>
  );

  return (
    <div
      ref={containerRef}
      onMouseMove={isFullscreen ? bumpFsControls : undefined}
      onTouchStart={isFullscreen ? bumpFsControls : undefined}
      className="fixed inset-0 z-50 bg-black/60 dark:bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 select-none font-sans overflow-hidden animate-in fade-in duration-200"
    >
      {!(isYouTubeVideo && isFullscreen) && (
        scene !== 'none' ? (
          <PomodoroSceneBackdrop scene={scene} />
        ) : (
          <div
            className={`absolute inset-0 bg-radial ${themeStyles.bgGlow} pointer-events-none transition-all duration-700`}
          />
        )
      )}

      {/* Clickable backdrop layer behind content (only when video isn't full-bleed) */}
      {!(isYouTubeVideo && isFullscreen) && (
        <div
          className="absolute inset-0"
          onClick={(e) => {
            if (e.target === e.currentTarget && !showCompletedPrompt) {
              setShowAmbientMenu(false);
              setShowSceneMenu(false);
              pauseYouTubeVideo();
              if (!isRunning) {
                stopPreviewAudio();
              }
              onClose();
            }
          }}
        />
      )}

      {/* YouTube Audio-Only hidden/mini player (never display:none so audio stays active) */}
      {isYouTubeAudio && activeYouTubeId && (
        <div
          className={
            showAudioMiniPlayer
              ? 'fixed bottom-4 start-4 z-40 w-64 sm:w-72 rounded-2xl overflow-hidden border border-white/20 bg-black shadow-2xl flex flex-col'
              : 'fixed bottom-2 start-2 w-[200px] h-[112px] opacity-0 pointer-events-none -z-10'
          }
        >
          {showAudioMiniPlayer && (
            <div className="flex items-center justify-between px-2.5 py-1 bg-slate-900 text-white text-[10px] font-semibold">
              <span>🎧 {lang === 'ar' ? 'مشغّل صوت يوتيوب' : 'YouTube Audio Player'}</span>
              <button
                type="button"
                onClick={() => setShowAudioMiniPlayer(false)}
                className="p-0.5 hover:text-rose-400 cursor-pointer"
                aria-label={lang === 'ar' ? 'تصغير' : 'Minimize'}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          <div className={showAudioMiniPlayer ? 'aspect-video w-full' : 'w-full h-full'}>
            <iframe
              ref={youtubeIframeRef}
              onLoad={handleYouTubeIframeLoad}
              src={buildYouTubeEmbedUrl(activeYouTubeId)}
              title="Study With Me Audio"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              className="w-full h-full border-0"
            />
          </div>
        </div>
      )}

      {/* Single persistent YouTube Video Player across normal cinema & fullscreen (zero reload/pause on toggle) */}
      {isYouTubeVideo && activeYouTubeId && (
        <div
          className={
            isFullscreen
              ? 'fixed inset-0 z-0'
              : 'relative z-10 w-full max-w-5xl flex flex-col lg:flex-row items-center justify-center gap-4 max-h-full overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-1 py-1'
          }
        >
          <div className={isFullscreen ? 'w-full h-full' : 'w-full flex-1 min-w-0 flex flex-col gap-2'}>
            <div
              className={
                isFullscreen
                  ? 'w-full h-full bg-black'
                  : 'aspect-video w-full rounded-2xl overflow-hidden border border-white/15 bg-black shadow-2xl'
              }
            >
              <iframe
                ref={youtubeIframeRef}
                onLoad={handleYouTubeIframeLoad}
                src={buildYouTubeEmbedUrl(activeYouTubeId)}
                title="Study With Me"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="w-full h-full border-0"
              />
            </div>

            {!isFullscreen && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-[var(--card)]/90 border border-[var(--line)] backdrop-blur-xl text-[11px] shadow-md">
                <span className="font-bold text-[var(--ink)] flex items-center gap-1.5">
                  <span aria-hidden="true">▶️</span>
                  <span>Study With Me</span>
                </span>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'ملء الشاشة فوق الفيديو' : 'Fullscreen Overlay'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleChangeYouTubeMode('audio')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--card)] text-[var(--ink-soft)] hover:text-[var(--ink)] font-semibold transition-colors cursor-pointer"
                  >
                    <Headphones className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{lang === 'ar' ? 'صوت فقط' : 'Audio only'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleYouTubeMute}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--card)] text-[var(--ink-soft)] hover:text-[var(--ink)] font-semibold transition-colors cursor-pointer"
                  >
                    {youtubeMuted ? (
                      <VolumeX className="w-3.5 h-3.5 text-rose-500" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 text-indigo-500" />
                    )}
                    <span>{youtubeMuted ? (lang === 'ar' ? 'تشغيل الصوت' : 'Unmute') : (lang === 'ar' ? 'كتم' : 'Mute')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleSceneMenu}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--card)] text-[var(--ink-soft)] hover:text-[var(--ink)] font-semibold transition-colors cursor-pointer"
                  >
                    <Link2 className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{lang === 'ar' ? 'تغيير الرابط' : 'Change'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleStopYouTube}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 font-semibold transition-colors cursor-pointer"
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'إخفاء' : 'Hide'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {!isFullscreen && pomodoroCard}
        </div>
      )}

      {isFullscreen ? (
        <PomodoroFullscreenHud
          layout={fsLayout}
          onChangeLayout={setFsLayout}
          controlsVisible={fsControlsVisible}
          onUserActivity={bumpFsControls}
          sessionCount={sessionCount}
          mode={mode}
          isRunning={isRunning}
          timeFormatted={timeFormatted}
          progressPercent={progressPercent}
          taskLabel={linkedTask?.label || taskText.trim()}
          isBreak={mode === 'break'}
          onTogglePlayPause={handleTogglePlayPause}
          onEndSession={handleEndSession}
          onDiscardSession={handleDiscardSession}
          onSkipMode={handleSkipMode}
          onExitFullscreen={toggleFullscreen}
          onClosePomodoro={() => {
            setShowAmbientMenu(false);
            setShowSceneMenu(false);
            pauseYouTubeVideo();
            if (!isRunning) {
              stopPreviewAudio();
            }
            onClose();
          }}
          ambientSound={ambientSound}
          showAmbientMenu={showAmbientMenu}
          isPreviewingSound={isPreviewingSound}
          onToggleAmbientMenu={toggleAmbientMenu}
          onSelectSound={handleSelectSound}
          onCloseAmbientMenu={closeAmbientMenu}
          isMuted={isMuted}
          onToggleMute={toggleMute}
          volume={volume}
          onVolumeChange={handleVolumeChange}
          scene={scene}
          youtubeMode={youtubeMode}
          showSceneMenu={showSceneMenu}
          onToggleSceneMenu={toggleSceneMenu}
          onCloseSceneMenu={() => setShowSceneMenu(false)}
          onSelectScene={handleSelectScene}
          onChangeYouTubeMode={handleChangeYouTubeMode}
          activeYouTubeId={activeYouTubeId}
          savedYouTubeVideos={savedYouTubeVideos}
          onApplyYouTube={handleApplyYouTube}
          onStopYouTube={handleStopYouTube}
          onRemoveSavedYouTube={handleRemoveSavedYouTube}
          youtubeMuted={youtubeMuted}
          onToggleYouTubeMute={handleToggleYouTubeMute}
          onToggleMiniPlayer={() => setShowAudioMiniPlayer((prev) => !prev)}
          lang={lang}
        />
      ) : !(isYouTubeVideo && activeYouTubeId) ? (
        pomodoroCard
      ) : null}

      {showCompletedPrompt && (
        <PomodoroCompletionModal
          lastCompletedMins={lastCompletedMins}
          pendingSplits={pendingSplits}
          linkedTask={linkedTask}
          taskFinished={taskFinished}
          onChangeTaskFinished={setTaskFinished}
          selectedTag={selectedTag}
          onSelectTag={setSelectedTag}
          showDiscardConfirm={showDiscardConfirm}
          onChangeShowDiscardConfirm={setShowDiscardConfirm}
          onConfirmAndSave={handleConfirmAndSaveSession}
          onDiscardCompleted={handleDiscardCompletedSession}
          lang={lang}
        />
      )}
    </div>
  );
};
