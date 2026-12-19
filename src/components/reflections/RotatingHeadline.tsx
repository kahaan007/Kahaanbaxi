"use client";

import { useEffect, useState } from "react";
import { analyticsAttrs } from "@/lib/analytics";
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
 * longest one and nothing below it moves. Only opacity and filter animate.
 * Rotation pauses on hover or focus, while the tab is hidden, and with the
 * pause button (WCAG 2.2.2). Reduced motion swaps the blur for a short fade.
 */
export function RotatingHeadline({ lines, interval = 10_000, className, style }: Props) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [hidden, setHidden] = useState(false);
  const running = lines.length > 1 && !paused && !held && !hidden;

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
    <div
      className={[styles.root, className].filter(Boolean).join(" ")}
      style={style}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && setHeld(false)}
    >
      <h1 className={styles.headline} data-testid="rotating-headline">
        {lines.map((line) => {
          const active = line.id === current.id;
          return (
            <span
              key={line.id}
              className={styles.line}
              data-state={active ? "active" : "idle"}
              aria-hidden={active ? undefined : true}
            >
              {line.text}
            </span>
          );
        })}
      </h1>
      {lines.length > 1 ? (
        <button
          type="button"
          className={styles.toggle}
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
          {...analyticsAttrs("interactive_engagement", { component: "reflections", action: paused ? "play" : "pause" })}
          onFocus={() => setHeld(true)}
          onBlur={() => setHeld(false)}
        >
          {paused ? "Play reflections" : "Pause reflections"}
        </button>
      ) : null}
    </div>
  );
}
