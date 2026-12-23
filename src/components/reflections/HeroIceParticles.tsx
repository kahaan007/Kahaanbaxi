"use client";

import { useEffect, useRef } from "react";

type IceParticle = {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  baseAlpha: number;
  twinkleSpeed: number;
  windSensitivity: number;
  tint: string;
};

const TINTS = ["#e0f2fe", "#bae6fd", "#f8fafc", "#ddd6fe"] as const;

function createParticle(width: number, height: number, randomY: boolean): IceParticle {
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -8 - Math.random() * 24,
    r: 0.85 + Math.random() * 1.35,
    vy: 18 + Math.random() * 24,
    vx: (Math.random() - 0.5) * 6,
    swayAmp: 5 + Math.random() * 9,
    swayFreq: 0.7 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    baseAlpha: 0.22 + Math.random() * 0.36,
    twinkleSpeed: 1.5 + Math.random() * 2.5,
    windSensitivity: 0.65 + Math.random() * 0.75,
    tint: TINTS[Math.floor(Math.random() * TINTS.length)],
  };
}

/**
 * Lightweight Canvas ice-particle overlay for the hero section.
 * Responds to horizontal cursor movement anywhere on the viewport with smoothly
 * interpolated wind forces, and falls back to a gentle autonomous breeze on touch
 * devices or when idle.
 */
export function HeroIceParticles({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles: IceParticle[] = [];
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    // Variable wind state (px/s)
    let wind = 0;
    let cursorWind = 0;
    let lastPointerX: number | null = null;
    let lastPointerTime = 0;

    const measureCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      const targetCount = width < 640 ? 16 : 26;
      if (particles.length !== targetCount) {
        particles = Array.from({ length: targetCount }, () =>
          createParticle(width, height, true),
        );
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const now = performance.now();
      const posOffset = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 28;
      let velBoost = 0;

      if (lastPointerX !== null && now - lastPointerTime > 0 && now - lastPointerTime < 120) {
        const dx = event.clientX - lastPointerX;
        const dtSec = (now - lastPointerTime) / 1000;
        velBoost = Math.max(-75, Math.min(75, (dx / dtSec) * 0.09));
      }

      cursorWind = posOffset + velBoost;
      lastPointerX = event.clientX;
      lastPointerTime = now;
    };

    measureCanvasSize();
    window.addEventListener("resize", measureCanvasSize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);

      if (document.visibilityState === "hidden" || window.scrollY > window.innerHeight * 1.1) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      // Gently settle cursor wind back toward 0 after the cursor stops moving.
      const idleMs = now - lastPointerTime;
      if (idleMs > 140) {
        cursorWind *= Math.exp(-dt * 2.2);
      }

      // Subtle autonomous breeze (active on touch devices and when idle).
      const ambientWind = Math.sin(elapsed * 0.35) * 10 + Math.sin(elapsed * 0.16) * 6;
      const targetWind = ambientWind + cursorWind;
      wind += (targetWind - wind) * (1 - Math.exp(-dt * 4.5));

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.y += p.vy * dt;
        const sway = Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp;
        p.x += (p.vx + sway + wind * p.windSensitivity) * dt;

        if (p.y > height + 10) {
          Object.assign(p, createParticle(width, height, false));
          continue;
        }
        if (p.x < -14) p.x = width + 10;
        if (p.x > width + 14) p.x = -10;

        const twinkle = 0.72 + 0.28 * Math.sin(elapsed * p.twinkleSpeed + p.phase);
        const alpha = Math.min(0.95, p.baseAlpha * twinkle);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.tint;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        if (p.r > 1.75) {
          const arm = p.r * 2.1;
          ctx.strokeStyle = "#f0f9ff";
          ctx.lineWidth = 0.6;
          ctx.globalAlpha = alpha * 0.55;
          ctx.beginPath();
          ctx.moveTo(p.x - arm, p.y);
          ctx.lineTo(p.x + arm, p.y);
          ctx.moveTo(p.x, p.y - arm);
          ctx.lineTo(p.x, p.y + arm);
          ctx.stroke();
        }
        ctx.restore();
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", measureCanvasSize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
