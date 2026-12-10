import React, { useEffect, useRef } from 'react';
import { POMODORO_SCENE_OPTIONS, PomodoroBackgroundScene } from '../../utils/pomodoroScenes';

type BuiltInScene = Exclude<PomodoroBackgroundScene, 'none'>;

interface PomodoroSceneBackdropProps {
  scene: BuiltInScene;
}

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
  const count = scene === 'rain' ? 110 : scene === 'forest' ? 85 : scene === 'stars' ? 95 : 42;
  return Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx:
      scene === 'rain'
        ? -1.6
        : scene === 'forest'
          ? (Math.random() - 0.5) * 0.65
          : (Math.random() - 0.5) * 0.18,
    vy:
      scene === 'rain'
        ? 8 + Math.random() * 5
        : scene === 'forest'
          ? 0.65 + Math.random() * 1.15
          : scene === 'aurora'
            ? -0.15 - Math.random() * 0.25
            : 0.02,
    size:
      scene === 'rain'
        ? 14 + Math.random() * 16
        : scene === 'forest'
          ? 1.2 + Math.random() * 2.4
          : scene === 'aurora'
            ? 1.5 + Math.random() * 2.5
            : 0.9 + Math.random() * 1.8,
    alpha: 0.3 + Math.random() * 0.6,
    phase: Math.random() * Math.PI * 2
  }));
}

/** High-res offline atmospheric wallpaper + live Canvas rain/snow/motes/stars. */
export const PomodoroSceneBackdrop: React.FC<PomodoroSceneBackdropProps> = ({ scene }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneMeta = POMODORO_SCENE_OPTIONS.find((o) => o.id === scene);

  useEffect(() => {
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
          if (scene === 'forest') {
            p.x += p.vx + Math.sin(timeMs * 0.001 + p.phase) * 0.28;
          } else {
            p.x += p.vx;
          }
          p.y += p.vy;

          if (scene === 'rain') {
            if (p.y > height + 24 || p.x < -24) {
              p.x = Math.random() * (width + 90);
              p.y = -24;
            }
          } else {
            if (p.y < -12) p.y = height + 12;
            if (p.y > height + 12) p.y = -12;
            if (p.x < -12) p.x = width + 12;
            if (p.x > width + 12) p.x = -12;
          }
        }

        if (scene === 'rain') {
          ctx.strokeStyle = `rgba(219, 234, 254, ${p.alpha * 0.62})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 4, p.y + p.size);
          ctx.stroke();
        } else if (scene === 'forest') {
          ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * 0.78})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (scene === 'aurora') {
          const glow = animate ? 0.5 + 0.5 * Math.sin(timeMs * 0.0018 + p.phase) : 0.75;
          ctx.fillStyle = `rgba(253, 224, 155, ${p.alpha * glow * 0.65})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const twinkle = animate ? 0.5 + 0.5 * Math.sin(timeMs * 0.0018 + p.phase) : 0.85;
          ctx.fillStyle = `rgba(226, 232, 240, ${p.alpha * twinkle * 0.85})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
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
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden bg-slate-950">
      <style>{`
        @keyframes pomoKenBurns {
          0%, 100% { transform: scale(1) translate3d(0, 0, 0); }
          50% { transform: scale(1.08) translate3d(-1.2%, -0.8%, 0); }
        }
        .pomo-ken-burns {
          animation: pomoKenBurns 32s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .pomo-ken-burns { animation: none !important; }
        }
      `}</style>

      {sceneMeta?.image && (
        <img
          src={sceneMeta.image}
          alt=""
          className="absolute inset-0 w-full h-full object-cover pomo-ken-burns"
        />
      )}

      {/* Soft dark vignette for crisp readability */}
      <div className="absolute inset-0 bg-slate-950/35" />

      {/* Live animated weather/atmosphere overlay */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
    </div>
  );
};
