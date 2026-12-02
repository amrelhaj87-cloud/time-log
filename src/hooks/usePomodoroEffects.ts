import React, { useEffect, useRef } from 'react';
import { PomodoroMode } from '../utils/pomodoroHelpers';

interface UsePomodoroTimerTickParams {
  isRunning: boolean;
  isOpen: boolean;
  timeLeft: number;
  setTimeLeft: React.Dispatch<React.SetStateAction<number>>;
  endTimeRef: React.MutableRefObject<number | null>;
  timerRef: React.MutableRefObject<number | null>;
  onFinish: () => void;
}

/**
 * Wall-clock countdown with an inline Web Worker + visibilitychange/focus resync
 * so the Pomodoro timer stays accurate even when the browser tab is throttled.
 */
export function usePomodoroTimerTick({
  isRunning,
  isOpen,
  timeLeft,
  setTimeLeft,
  endTimeRef,
  timerRef,
  onFinish
}: UsePomodoroTimerTickParams): void {
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  useEffect(() => {
    if (!isRunning) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    if (!endTimeRef.current) {
      endTimeRef.current = Date.now() + timeLeft * 1000;
    }

    const syncRemaining = () => {
      if (!endTimeRef.current) return;
      const remaining = Math.max(0, Math.round((endTimeRef.current - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining <= 0) {
        endTimeRef.current = null;
        onFinishRef.current();
      }
    };

    syncRemaining();
    timerRef.current = window.setInterval(syncRemaining, 1000);

    let worker: Worker | null = null;
    try {
      const blob = new Blob(
        [
          `let t=null;self.onmessage=function(e){if(e.data==='start'){if(t)clearInterval(t);t=setInterval(function(){self.postMessage('tick')},1000)}else if(e.data==='stop'){if(t)clearInterval(t);t=null}}`
        ],
        { type: 'application/javascript' }
      );
      const workerUrl = URL.createObjectURL(blob);
      worker = new Worker(workerUrl);
      URL.revokeObjectURL(workerUrl);
      worker.onmessage = () => {
        syncRemaining();
      };
      worker.postMessage('start');
    } catch {
      // Fallback to standard setInterval + visibilitychange
    }

    const handleSync = () => syncRemaining();
    document.addEventListener('visibilitychange', handleSync);
    window.addEventListener('focus', handleSync);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (worker) {
        worker.postMessage('stop');
        worker.terminate();
      }
      document.removeEventListener('visibilitychange', handleSync);
      window.removeEventListener('focus', handleSync);
    };
  }, [isRunning, isOpen]); // eslint-disable-line react-hooks/exhaustive-deps -- timeLeft seeds endTimeRef once on start; depending on it would recreate the 1s interval & Worker every tick
}

interface UsePomodoroTabTitleParams {
  isRunning: boolean;
  timeFormatted: string;
  mode: PomodoroMode;
  isAlertFlashing: boolean;
  setIsAlertFlashing: React.Dispatch<React.SetStateAction<boolean>>;
  lang: 'ar' | 'en';
}

/**
 * Updates `document.title` with the live countdown while running, and flashes
 * an alert title if a session finished while the tab was hidden.
 */
export function usePomodoroTabTitle({
  isRunning,
  timeFormatted,
  mode,
  isAlertFlashing,
  setIsAlertFlashing,
  lang
}: UsePomodoroTabTitleParams): void {
  useEffect(() => {
    const originalTitle = document.title;
    if (isRunning) {
      const modeIcon = mode === 'focus' ? '🎯' : '☕';
      document.title = `(${timeFormatted}) ${modeIcon} Time Log`;
    }
    return () => {
      document.title = originalTitle;
    };
  }, [isRunning, timeFormatted, mode]);

  useEffect(() => {
    if (!isAlertFlashing) return;
    const originalTitle = document.title.startsWith('🔔') ? 'Time Log' : document.title;
    const alertTitle = lang === 'ar' ? '🔔 انتهى الوقت! — Time Log' : '🔔 Time is up! — Time Log';
    let on = false;
    const id = window.setInterval(() => {
      on = !on;
      document.title = on ? alertTitle : originalTitle;
    }, 900);
    const stop = () => {
      if (!document.hidden && document.hasFocus()) setIsAlertFlashing(false);
    };
    document.addEventListener('visibilitychange', stop);
    window.addEventListener('focus', stop);
    return () => {
      window.clearInterval(id);
      document.title = originalTitle;
      document.removeEventListener('visibilitychange', stop);
      window.removeEventListener('focus', stop);
    };
  }, [isAlertFlashing, setIsAlertFlashing, lang]);
}
