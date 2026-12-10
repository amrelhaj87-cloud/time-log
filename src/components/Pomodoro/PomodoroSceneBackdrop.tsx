import React, { useEffect, useRef } from 'react';
import { PomodoroSceneId } from '../../utils/pomodoroScenes';

type BuiltInScene = Exclude<PomodoroSceneId, 'none' | 'youtube'>;

interface PomodoroSceneBackdropProps {
  scene: BuiltInScene;
}

const SCENE_BG_CLASS: Record<BuiltInScene, string> = {
  rain: 'bg-gradient-to-b from-[#0b1120] via-[#131d36] to-[#1a2642]',
  stars: 'bg-[radial-gradient(ellipse_at_top,#1b2347_0%,#0b1022_60%,#060913_100%)]',
  aurora: 'bg-gradient-to-br from-[#0f172a] via-[#171c3a] to-[#0c2329]',
  forest: 'bg-gradient-to-b from-[#081715] via-[#0e241f] to-[#132d25]'
};

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

function createParticles(scene: BuiltInScene, w: number, h: number): Particle[] {
  const count = scene === 'stars' ? 90 : scene === 'rain' ? 75 : 38;
  return Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: scene === 'rain' ? -1.4 : (Math.random() - 0.5) * 0.25,
    vy: scene === 'rain' ? 7 + Math.random() * 5 : scene === 'forest' ? -0.15 - Math.random() * 0.25 : 0.03,
    size: scene === 'rain' ? 12 + Math.random() * 14 : 1 + Math.random() * 2.1,
    alpha: 0.2 + Math.random() * 0.65,
    phase: Math.random() * Math.PI * 2
  }));
}

/** Lightweight, offline animated canvas/CSS backdrop for Pomodoro Focus Mode. */
export const PomodoroSceneBackdrop: React.FC<PomodoroSceneBackdropProps> = ({ scene }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (scene === 'aurora') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles: Particle[] = [];
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = createParticles(scene, width, height);
    };

    const drawFrame = (timeMs: number, animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (animate) {
          p.x += p.vx;
          p.y += p.vy;
          if (scene === 'rain') {
            if (p.y > height + 20 || p.x < -20) {
              p.x = Math.random() * (width + 80);
              p.y = -20;
            }
          } else {
            if (p.y < -10) p.y = height + 10;
            if (p.y > height + 10) p.y = -10;
            if (p.x < -10) p.x = width + 10;
            if (p.x > width + 10) p.x = -10;
          }
        }

        if (scene === 'rain') {
          ctx.strokeStyle = `rgba(191, 219, 254, ${p.alpha * 0.45})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 3.5, p.y + p.size);
          ctx.stroke();
        } else if (scene === 'stars') {
          const twinkle = animate ? 0.55 + 0.45 * Math.sin(timeMs * 0.0016 + p.phase) : 0.85;
          ctx.fillStyle = `rgba(226, 232, 240, ${p.alpha * twinkle})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.75, 0, Math.PI * 2);
          ctx.fill();
        } else if (scene === 'forest') {
          const glow = animate ? 0.45 + 0.55 * Math.sin(timeMs * 0.002 + p.phase) : 0.7;
          ctx.fillStyle = `rgba(167, 243, 208, ${p.alpha * glow * 0.65})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    resize();

    if (reduceMotion) {
      drawFrame(0, false);
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }

    const tick = (now: number) => {
      if (!document.hidden) {
        drawFrame(now, true);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('resize', resize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [scene]);

  return (
    <div aria-hidden="true" className={`absolute inset-0 pointer-events-none overflow-hidden ${SCENE_BG_CLASS[scene]}`}>
      {scene === 'aurora' ? (
        <>
          <style>{`
            @keyframes pomoAuroraDriftA {
              0%, 100% { transform: translate3d(-6%, -4%, 0) scale(1); opacity: 0.45; }
              50% { transform: translate3d(8%, 6%, 0) scale(1.12); opacity: 0.7; }
            }
            @keyframes pomoAuroraDriftB {
              0%, 100% { transform: translate3d(6%, 4%, 0) scale(1.05); opacity: 0.4; }
              50% { transform: translate3d(-8%, -6%, 0) scale(0.95); opacity: 0.65; }
            }
            @media (prefers-reduced-motion: reduce) {
              .pomo-aurora-orb { animation: none !important; }
            }
          `}</style>
          <div
            className="pomo-aurora-orb absolute -top-24 -start-24 w-[65vw] h-[65vw] max-w-[680px] max-h-[680px] rounded-full bg-indigo-500/30 blur-3xl"
            style={{ animation: 'pomoAuroraDriftA 18s ease-in-out infinite' }}
          />
          <div
            className="pomo-aurora-orb absolute -bottom-28 -end-20 w-[60vw] h-[60vw] max-w-[640px] max-h-[640px] rounded-full bg-emerald-500/25 blur-3xl"
            style={{ animation: 'pomoAuroraDriftB 22s ease-in-out infinite' }}
          />
          <div
            className="pomo-aurora-orb absolute top-1/3 left-1/3 w-[45vw] h-[45vw] max-w-[500px] max-h-[500px] rounded-full bg-purple-500/20 blur-3xl"
            style={{ animation: 'pomoAuroraDriftA 26s ease-in-out infinite reverse' }}
          />
        </>
      ) : (
        <canvas ref={canvasRef} className="w-full h-full block" />
      )}
      {scene === 'rain' && (
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-950/60 to-transparent" />
      )}
    </div>
  );
};
