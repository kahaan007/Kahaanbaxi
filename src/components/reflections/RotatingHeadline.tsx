"use client";

import { useEffect, useState } from "react";
import {
  preloadHeroBurstAudio,
  unlockAndPlayHeroBurst,
} from "./heroBurstSound";
import styles from "./RotatingHeadline.module.css";

type Props = {
  /** The lines to cycle through, in order. Comes from the content source, never hard-coded here. */
  lines: { id: string; text: string }[];
  /** Milliseconds each line stays in focus. */
  interval?: number;
  className?: string;
  style?: React.CSSProperties;
};

/**
 * The page's h1, cycling through lines with a blur-out, blur-in transition.
 * Every line sits in the same grid cell, so the heading keeps the height of the
 * longest one and nothing below it moves. On initial load, the first line plays
 * a one-shot AI-inspired radial mesh gradient burst synchronized with a 560ms
 * electronic thump + crystalline shimmer before returning to its original colour.
 */
export function RotatingHeadline({ lines, interval = 10_000, className, style }: Props) {
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [burstRun, setBurstRun] = useState(0);

  const running = lines.length > 1 && !held && !hidden;

  // Preload audio buffer, run the burst at 350ms, and if browser autoplay blocked
  // initial sound, synchronize a single unlocked audio+visual burst on first gesture.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    preloadHeroBurstAudio();

    let unlocked = false;
    const triggerSyncedBurst = async () => {
      if (unlocked) return;
      const played = await unlockAndPlayHeroBurst(false);
      if (played) {
        unlocked = true;
        setBurstRun((n) => n + 1);
        cleanupListeners();
      }
    };

    const onGesture = () => {
      void triggerSyncedBurst();
    };

    const cleanupListeners = () => {
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("touchend", onGesture);
      window.removeEventListener("keydown", onGesture);
    };

    window.addEventListener("pointerdown", onGesture, { passive: true });
    window.addEventListener("touchend", onGesture, { passive: true });
    window.addEventListener("keydown", onGesture, { passive: true });

    const burstTimer = window.setTimeout(async () => {
      setBurstRun(1);
      const played = await unlockAndPlayHeroBurst(false);
      if (played) {
        unlocked = true;
        cleanupListeners();
      }
    }, 350);

    return () => {
      window.clearTimeout(burstTimer);
      cleanupListeners();
    };
  }, []);

  useEffect(() => {
    const onVisibility = () => setHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % lines.length), interval);
    return () => window.clearTimeout(timer);
  }, [running, index, interval, lines.length]);

  if (lines.length === 0) return null;
  const current = lines[index % lines.length];

  return (
    <div className={[styles.root, className].filter(Boolean).join(" ")} style={style}>
      <h1
        key={burstRun > 0 ? `burst-${burstRun}` : "idle"}
        className={styles.headline}
        data-testid="rotating-headline"
        data-burst-active={burstRun > 0 ? "true" : undefined}
        onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
        onPointerLeave={(event) => event.pointerType === "mouse" && setHeld(false)}
      >
        {lines.map((line, i) => {
          const active = line.id === current.id;
          return (
            <span
              key={line.id}
              className={styles.line}
              data-state={active ? "active" : "idle"}
              data-text={line.text}
              data-burst={burstRun > 0 && i === 0 ? "true" : undefined}
              aria-hidden={active ? undefined : true}
            >
              {line.text}
            </span>
          );
        })}
      </h1>
    </div>
  );
}
