"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HeroIceParticles } from "@/components/reflections/HeroIceParticles";
import { ProjectDeck, type DeckCard } from "./ProjectDeck";
import styles from "./WorkScrollShowcase.module.css";

type Props = {
  hero: React.ReactNode;
  sectionTitle: React.ReactNode;
  items: DeckCard[];
};

const HEADER_HEIGHT = 48;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Scroll choreography for the home page:
 * 1. The hero fills the first viewport fold and stays sticky behind the deck.
 * 2. Scrolling brings the card deck up over the hero as the hero progressively blurs and fades.
 * 3. Once the deck pins in place, vertical scroll cycles cleanly through all cards.
 * Clicking arrows/dots, pressing keys, or swiping horizontally updates the card immediately
 * and syncs scroll position so manual and scroll navigation stay aligned.
 */
export function WorkScrollShowcase({ hero, sectionTitle, items }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);

  const heroInnerRef = useRef<HTMLDivElement>(null);
  const deckTrackRef = useRef<HTMLElement>(null);
  const deckStickyRef = useRef<HTMLDivElement>(null);
  const syncTimerRef = useRef<number | null>(null);
  const syncingScrollRef = useRef(false);
  const activeIndexRef = useRef(0);
  const expandedRef = useRef(false);

  const count = items.length;
  const maxIndex = Math.max(0, count - 1);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    expandedRef.current = expanded;
  }, [expanded]);

  useEffect(() => {
    const heroInner = heroInnerRef.current;
    const deckTrack = deckTrackRef.current;
    const deckSticky = deckStickyRef.current;
    if (!heroInner || !deckTrack || !deckSticky) return;

    const resetHero = () => {
      heroInner.style.setProperty("--hero-progress", "0");
      heroInner.style.setProperty("--hero-blur", "0px");
      heroInner.style.pointerEvents = "auto";
      deckSticky.style.removeProperty("--deck-progress");
      deckSticky.style.removeProperty("--deck-visible");
    };

    if (prefersReducedMotion()) {
      resetHero();
      return;
    }

    let frame = 0;

    const update = () => {
      frame = 0;
      const scrollY = window.scrollY;
      const trackRect = deckTrack.getBoundingClientRect();

      const trackTop = trackRect.top + scrollY;
      const deckStart = Math.max(0, trackTop - HEADER_HEIGHT);

      // Overlap progresses from scrollY = 0 until the deck fully covers the first fold.
      const overlapDistance = Math.max(1, deckStart * 0.92);
      const heroProgress = clamp(scrollY / overlapDistance, 0, 1);
      const heroBlur = (heroProgress * 18).toFixed(2);

      heroInner.style.setProperty("--hero-progress", heroProgress.toFixed(4));
      heroInner.style.setProperty("--hero-blur", `${heroBlur}px`);
      heroInner.style.pointerEvents = heroProgress >= 0.35 ? "none" : "auto";

      // The donut only appears once the deck has stuck to the top of the viewport.
      deckSticky.style.setProperty("--deck-visible", scrollY >= deckStart - 1 ? "1" : "0");

      // Once the user navigates via button/dot/swipe or expands to list view, don't override index from scroll.
      if (expandedRef.current || syncingScrollRef.current || maxIndex === 0) return;

      const maxScrollInTrack = Math.max(0, deckTrack.offsetHeight - (window.innerHeight - HEADER_HEIGHT));
      if (maxScrollInTrack <= 0) return;

      const deckProgress = clamp((scrollY - deckStart) / maxScrollInTrack, 0, 1);
      // Close the donut ring right as the final card arrives so it visibly completes before vanishing.
      const completeThreshold = maxIndex > 0 ? (maxIndex - 0.5) / maxIndex : 1;
      const donutProgress = clamp(deckProgress / completeThreshold, 0, 1);
      deckSticky.style.setProperty("--deck-progress", donutProgress.toFixed(4));

      const nextIndex = Math.round(deckProgress * maxIndex);
      if (nextIndex !== activeIndexRef.current) {
        activeIndexRef.current = nextIndex;
        setActiveIndex(nextIndex);
      }
    };

    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (frame) window.cancelAnimationFrame(frame);
      if (syncTimerRef.current !== null) window.clearTimeout(syncTimerRef.current);
    };
  }, [maxIndex]);

  const handleIndexChange = useCallback(
    (nextIndex: number) => {
      activeIndexRef.current = nextIndex;
      setActiveIndex(nextIndex);

      const deckTrack = deckTrackRef.current;
      if (!deckTrack || maxIndex === 0 || prefersReducedMotion()) return;

      const trackRect = deckTrack.getBoundingClientRect();
      const deckStart = Math.max(0, trackRect.top + window.scrollY - HEADER_HEIGHT);
      const maxScrollInTrack = Math.max(0, deckTrack.offsetHeight - (window.innerHeight - HEADER_HEIGHT));
      if (maxScrollInTrack <= 0) return;

      const deckSticky = deckStickyRef.current;
      if (deckSticky) {
        const completeThreshold = maxIndex > 0 ? (maxIndex - 0.5) / maxIndex : 1;
        const donutProgress = clamp((nextIndex / maxIndex) / completeThreshold, 0, 1);
        deckSticky.style.setProperty("--deck-progress", donutProgress.toFixed(4));
      }

      // Keep page scroll aligned when the visitor is already inside the deck section.
      const inOrPastDeck = window.scrollY >= deckStart - window.innerHeight * 0.35;
      if (!inOrPastDeck) return;

      const targetY = deckStart + (nextIndex / maxIndex) * maxScrollInTrack;
      syncingScrollRef.current = true;
      if (syncTimerRef.current !== null) window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = window.setTimeout(() => {
        syncingScrollRef.current = false;
      }, 500);

      window.scrollTo({ top: targetY, behavior: "smooth" });
    },
    [maxIndex],
  );

  const handleExpandedChange = useCallback(
    (nextExpanded: boolean) => {
      setExpanded(nextExpanded);
      const deckTrack = deckTrackRef.current;
      if (!deckTrack) return;

      const deckStart = Math.max(0, deckTrack.getBoundingClientRect().top + window.scrollY - HEADER_HEIGHT);
      if (nextExpanded) {
        window.scrollTo({ top: deckStart, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      } else {
        const nextIndex = activeIndexRef.current;
        window.requestAnimationFrame(() => {
          const maxScrollInTrack = Math.max(0, deckTrack.offsetHeight - (window.innerHeight - HEADER_HEIGHT));
          const targetY = maxIndex > 0 ? deckStart + (nextIndex / maxIndex) * maxScrollInTrack : deckStart;
          window.scrollTo({ top: targetY, behavior: "auto" });
        });
      }
    },
    [maxIndex],
  );

  return (
    <div
      className={styles.showcase}
      style={{ "--card-count": count } as React.CSSProperties}
    >
      <div
        className={styles.heroWrap}
        data-analytics-section="home_introduction"
      >
        <HeroIceParticles className={styles.iceCanvas} />
        <div ref={heroInnerRef} className={styles.heroInner}>
          {hero}
        </div>
      </div>

      <section
        ref={deckTrackRef}
        className={styles.deckTrack}
        data-expanded={expanded ? "true" : "false"}
        aria-labelledby="selected-work"
        data-analytics-section="home_selected_work"
      >
        <div ref={deckStickyRef} className={styles.deckSticky}>
          {sectionTitle}
          <ProjectDeck
            items={items}
            activeIndex={activeIndex}
            onActiveIndexChange={handleIndexChange}
            expanded={expanded}
            onExpandedChange={handleExpandedChange}
            scrollControlled
          />
        </div>
      </section>
    </div>
  );
}
