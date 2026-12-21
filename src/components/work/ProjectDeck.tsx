"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui";
import { analyticsAttrs } from "@/lib/analytics";
import type { Project } from "@/lib/content";
import { AppIcon } from "./AppIcon";
import { playCardTick, playDeckComplete, unlockDeckAudio } from "./deckSound";
import styles from "./ProjectDeck.module.css";

export type DeckCard =
  | { kind: "project"; project: Project }
  | { kind: "placeholder"; id: string; label: string; title: string; summary: string };

type Props = {
  items: DeckCard[];
  activeIndex?: number;
  onActiveIndexChange?: (index: number) => void;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  scrollControlled?: boolean;
  className?: string;
  style?: React.CSSProperties;
};

const SWIPE_THRESHOLD = 72;
const DRAG_DEADZONE = 8;
const RING_RADIUS = 14;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function cardTitle(item: DeckCard) {
  return item.kind === "project" ? item.project.title : item.title;
}

function cardCompany(item: DeckCard) {
  return item.kind === "project" ? (item.project.client ?? item.project.title) : item.label;
}

function cardKey(item: DeckCard) {
  return item.kind === "project" ? item.project.slug : item.id;
}

/**
 * Interactive stacked deck of case study cards (with optional "Coming soon" slots).
 * Displays a minimal donut progress ring above the stack that completes and vanishes
 * as the last card arrives. On mobile, an "Expand" pill converts the deck into a
 * scrollable list and swaps the donut for a circular back button. Tapping an app icon
 * and name opens a brief info modal for that product, company, or institution.
 */
export function ProjectDeck({
  items,
  activeIndex: controlledIndex,
  onActiveIndexChange,
  expanded: controlledExpanded,
  onExpandedChange,
  scrollControlled = false,
  className,
  style,
}: Props) {
  const [internalIndex, setInternalIndex] = useState(0);
  const [internalExpanded, setInternalExpanded] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [modalItem, setModalItem] = useState<DeckCard | null>(null);

  const prevActiveRef = useRef<number | null>(null);
  const userToggledSoundRef = useRef(false);
  const pointerIdRef = useRef<number | null>(null);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const startedDragRef = useRef(false);
  const suppressClickRef = useRef(false);
  const lastXRef = useRef(0);
  const lastTimeRef = useRef(0);
  const velocityRef = useRef(0);
  const closeModalButtonRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const count = items.length;
  const rawIndex = controlledIndex ?? internalIndex;
  const safeActive = count > 0 ? ((rawIndex % count) + count) % count : 0;
  const isExpanded = controlledExpanded ?? internalExpanded;

  const setExpanded = (next: boolean) => {
    if (controlledExpanded === undefined) {
      setInternalExpanded(next);
    }
    onExpandedChange?.(next);
  };

  // Unlock Web Audio cleanly on the first user gesture anywhere on the page.
  useEffect(() => {
    if (!soundEnabled) return;
    const unlock = () => unlockDeckAudio();
    window.addEventListener("pointerdown", unlock, { passive: true, once: true });
    window.addEventListener("touchend", unlock, { passive: true, once: true });
    window.addEventListener("keydown", unlock, { passive: true, once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("touchend", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [soundEnabled]);

  // Play a subtle matte card tick on each transition and a soft chime on the last card.
  useEffect(() => {
    if (count === 0) return;
    if (prevActiveRef.current === null) {
      prevActiveRef.current = safeActive;
      return;
    }
    if (prevActiveRef.current === safeActive) return;
    prevActiveRef.current = safeActive;

    if (!soundEnabled || isExpanded) return;
    const reduced =
      !userToggledSoundRef.current &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    if (count > 1 && safeActive === count - 1) {
      playDeckComplete();
    } else {
      playCardTick(safeActive, count);
    }
  }, [safeActive, count, soundEnabled, isExpanded]);

  // Modal focus management, Escape key, and body scroll lock.
  useEffect(() => {
    if (!modalItem) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeModalButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setModalItem(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      lastTriggerRef.current?.focus();
    };
  }, [modalItem]);

  if (count === 0) return null;

  const activeItem = items[safeActive];
  const dragProgress = Math.min(Math.abs(dragX) / 160, 1);
  const isComplete = count > 1 && safeActive === count - 1;
  const fallbackProgress = count > 1 ? safeActive / (count - 1) : 1;

  const toggleSound = () => {
    userToggledSoundRef.current = true;
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        unlockDeckAudio();
        playCardTick(safeActive, count);
      }
      return next;
    });
  };

  const goTo = (index: number) => {
    const next = ((index % count) + count) % count;
    if (controlledIndex === undefined) {
      setInternalIndex(next);
    }
    onActiveIndexChange?.(next);
  };

  const goPrev = () => goTo(safeActive - 1);
  const goNext = () => goTo(safeActive + 1);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (isExpanded) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;
    pointerIdRef.current = event.pointerId;
    startXRef.current = event.clientX;
    startYRef.current = event.clientY;
    lastXRef.current = event.clientX;
    lastTimeRef.current = performance.now();
    velocityRef.current = 0;
    startedDragRef.current = false;
    suppressClickRef.current = false;
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (isExpanded || pointerIdRef.current !== event.pointerId) return;

    const dx = event.clientX - startXRef.current;
    const dy = event.clientY - startYRef.current;

    if (!startedDragRef.current) {
      if (Math.abs(dx) < DRAG_DEADZONE && Math.abs(dy) < DRAG_DEADZONE) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        pointerIdRef.current = null;
        return;
      }
      startedDragRef.current = true;
      setIsDragging(true);
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Ignore if capture is unavailable on the synthetic event.
      }
    }

    const now = performance.now();
    const dt = now - lastTimeRef.current;
    if (dt > 0) {
      velocityRef.current = (event.clientX - lastXRef.current) / dt;
      lastXRef.current = event.clientX;
      lastTimeRef.current = now;
    }

    setDragX(dx);
  };

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    if (pointerIdRef.current !== event.pointerId) return;
    const wasDragging = startedDragRef.current;
    const dx = event.clientX - startXRef.current;
    const velocity = velocityRef.current;

    pointerIdRef.current = null;
    startedDragRef.current = false;
    setIsDragging(false);
    setDragX(0);

    if (!wasDragging) return;
    suppressClickRef.current = true;

    if (cancelled) return;

    const flickLeft = velocity < -0.45 && dx < -24;
    const flickRight = velocity > 0.45 && dx > 24;

    if (dx <= -SWIPE_THRESHOLD || flickLeft) {
      goNext();
    } else if (dx >= SWIPE_THRESHOLD || flickRight) {
      goPrev();
    }
  };

  const handleClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!suppressClickRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClickRef.current = false;
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (isExpanded) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    }
  };

  const rootStyle = scrollControlled
    ? style
    : ({ "--deck-progress": fallbackProgress, ...style } as React.CSSProperties);

  return (
    <div
      className={[styles.root, className].filter(Boolean).join(" ")}
      style={rootStyle}
      role="region"
      aria-roledescription={isExpanded ? undefined : "carousel"}
      aria-label="Selected work deck"
      data-testid="project-deck"
      data-expanded={isExpanded ? "true" : "false"}
      onKeyDown={handleKeyDown}
    >
      <p className="visually-hidden" aria-live="polite" aria-atomic="true">
        {isExpanded ? `Showing all ${count} cards` : `Card ${safeActive + 1} of ${count}: ${cardTitle(activeItem)}`}
      </p>

      <div className={styles.topBar}>
        <span className={styles.topSpacer} aria-hidden="true" />

        {isExpanded ? (
          <button
            type="button"
            className={styles.backButton}
            onClick={() => setExpanded(false)}
            aria-label="Back to card deck"
            data-testid="deck-back-button"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M10 3.5L5.5 8 10 12.5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ) : (
          <div
            className={styles.progressWrap}
            data-complete={isComplete ? "true" : "false"}
            data-testid="deck-progress"
            role="progressbar"
            aria-label="Deck progress"
            aria-valuemin={1}
            aria-valuemax={count}
            aria-valuenow={safeActive + 1}
            aria-hidden={isComplete ? true : undefined}
          >
            <svg className={styles.donut} viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <circle
                className={styles.donutTrack}
                cx="18"
                cy="18"
                r={RING_RADIUS}
                strokeWidth="3"
              />
              <circle
                className={styles.donutFill}
                cx="18"
                cy="18"
                r={RING_RADIUS}
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                style={{ "--ring-circumference": RING_CIRCUMFERENCE } as React.CSSProperties}
              />
            </svg>
          </div>
        )}

        <button
          type="button"
          className={styles.soundToggle}
          onClick={toggleSound}
          aria-label={soundEnabled ? "Mute card sounds" : "Unmute card sounds"}
          data-muted={soundEnabled ? "false" : "true"}
        >
          {soundEnabled ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M7.5 3.5L4.5 6H2.5v4h2l3 2.5v-9z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <path
                d="M10.5 5.5a3.5 3.5 0 0 1 0 5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <path
                d="M12.4 3.6a6.2 6.2 0 0 1 0 8.8"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M7.5 3.5L4.5 6H2.5v4h2l3 2.5v-9z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <path
                d="M10.5 6l3 4m0-4l-3 4"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </div>

      <div
        className={styles.stage}
        data-expanded={isExpanded ? "true" : "false"}
        style={{ "--drag-progress": dragProgress } as React.CSSProperties}
      >
        {items.map((item, index) => {
          const offset = (index - safeActive + count) % count;
          const isActive = offset === 0;
          const isInteractive = isExpanded || isActive;
          const isPlaceholder = item.kind === "placeholder";
          const stackStyle =
            !isExpanded && isActive
              ? ({
                  "--drag-x": `${dragX}px`,
                } as React.CSSProperties)
              : undefined;

          const cardClass = [
            styles.card,
            !isExpanded && isActive && isDragging ? styles.cardDragging : "",
            isPlaceholder ? styles.cardPlaceholder : "",
          ]
            .filter(Boolean)
            .join(" ");

          const companyName = cardCompany(item);

          return (
            <div
              key={cardKey(item)}
              className={cardClass}
              style={stackStyle}
              data-offset={isExpanded ? "list" : offset <= 5 ? offset : "hidden"}
              data-active={isInteractive ? "true" : "false"}
              data-testid={!isExpanded && isActive ? "active-deck-card" : undefined}
              role="group"
              aria-roledescription={isExpanded ? undefined : "slide"}
              aria-label={`${index + 1} of ${count}`}
              aria-hidden={isInteractive ? undefined : true}
              onPointerDown={!isExpanded && isActive ? handlePointerDown : undefined}
              onPointerMove={!isExpanded && isActive ? handlePointerMove : undefined}
              onPointerUp={!isExpanded && isActive ? (e) => finishDrag(e, false) : undefined}
              onPointerCancel={!isExpanded && isActive ? (e) => finishDrag(e, true) : undefined}
              onClickCapture={!isExpanded && isActive ? handleClickCapture : undefined}
            >
              <div className={styles.cardInner}>
                <button
                  type="button"
                  className={styles.companyButton}
                  tabIndex={isInteractive ? undefined : -1}
                  aria-label={`About ${companyName}`}
                  onClick={(event) => {
                    lastTriggerRef.current = event.currentTarget;
                    setModalItem(item);
                  }}
                >
                  <span
                    className={styles.iconWrap}
                    key={!isExpanded && isActive ? `pop-${safeActive}` : "idle"}
                  >
                    <AppIcon
                      slug={item.kind === "project" ? item.project.slug : undefined}
                      className={styles.appIcon}
                    />
                  </span>
                  <span className={styles.company}>{companyName}</span>
                </button>

                {item.kind === "project" ? (
                  <Link
                    href={`/work/${item.project.slug}`}
                    className={styles.cardLink}
                    tabIndex={isInteractive ? undefined : -1}
                    draggable={false}
                    {...analyticsAttrs("project_click", {
                      project_slug: item.project.slug,
                      project_title: item.project.title,
                    })}
                  >
                    <div className={styles.cardBody}>
                      <h3 className={styles.cardTitle}>{item.project.title}</h3>
                      <p className={styles.summary}>{item.project.summary}</p>
                    </div>

                    <div className={styles.cardFooter}>
                      <span className={styles.role}>
                        {[
                          item.project.role ?? "Case study",
                          item.project.duration ?? (item.project.year ? String(item.project.year) : undefined),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                      <span className={styles.cta}>
                        Read case study
                        <svg
                          className={styles.ctaIcon}
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M3.5 8h9m0 0L8.75 4.25M12.5 8l-3.75 3.75"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    </div>
                  </Link>
                ) : (
                  <div className={styles.cardStatic}>
                    <div className={styles.cardBody}>
                      <h3 className={styles.cardTitle}>{item.title}</h3>
                      <p className={styles.summary}>{item.summary}</p>
                    </div>
                    <div className={styles.cardFooter}>
                      <span className={styles.placeholderTag}>Upcoming · Duration TBD</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!isExpanded ? (
        <div className={styles.expandRow}>
          <button
            type="button"
            className={styles.expandButton}
            onClick={() => setExpanded(true)}
            data-testid="deck-expand-button"
          >
            Expand
          </button>
        </div>
      ) : null}

      {modalItem ? (
        <div
          className={styles.modalBackdrop}
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setModalItem(null);
          }}
        >
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="deck-company-modal-title"
          >
            <div className={styles.modalHeader}>
              <div className={styles.modalIdentity}>
                <AppIcon
                  slug={modalItem.kind === "project" ? modalItem.project.slug : undefined}
                  className={styles.modalIcon}
                />
                <div>
                  <h2 id="deck-company-modal-title" className={styles.modalTitle}>
                    {cardCompany(modalItem)}
                  </h2>
                  {modalItem.kind === "project" && modalItem.project.about?.subtitle ? (
                    <p className={styles.modalSubtitle}>{modalItem.project.about.subtitle}</p>
                  ) : null}
                </div>
              </div>

              <button
                ref={closeModalButtonRef}
                type="button"
                className={styles.modalClose}
                aria-label="Close"
                onClick={() => setModalItem(null)}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M4 4l8 8m0-8l-8 8"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <p className={styles.modalBody}>
              {modalItem.kind === "project"
                ? (modalItem.project.about?.description ?? modalItem.project.summary)
                : modalItem.summary}
            </p>

            {modalItem.kind === "project" ? (
              <div className={styles.modalActions}>
                <ButtonLink
                  href={`/work/${modalItem.project.slug}`}
                  onClick={() => setModalItem(null)}
                  {...analyticsAttrs("project_click", {
                    project_slug: modalItem.project.slug,
                    project_title: modalItem.project.title,
                  })}
                >
                  Read case study
                </ButtonLink>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
