"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { analyticsAttrs } from "@/lib/analytics";
import { loadSpotifyApi, trackIdFrom, type EmbedController } from "./spotify";
import styles from "./ListeningPlayer.module.css";

type Props = {
  playlistId: string;
  playlistName: string;
};

type Status = "idle" | "loading" | "ready" | "error";
type Saved = { started: boolean; minimised: boolean; title?: string };

const STORAGE_KEY = "kb-listening";
/** Matches the phone layout in ListeningPlayer.module.css. */
const COMPACT_QUERY = "(max-width: 560px)";

function readSavedRaw(): string | null {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function parseSaved(raw: string | null): Saved | null {
  try {
    return raw ? (JSON.parse(raw) as Saved) : null;
  } catch {
    return null;
  }
}

const noSubscription = () => () => {};

function writeSaved(saved: Saved | null) {
  try {
    if (saved) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    else window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be blocked; the player still works without it.
  }
}

/**
 * Floating player, mounted once in the root layout so it keeps playing while
 * visitors move between pages. Nothing loads from Spotify until the visitor
 * presses Listen, and nothing plays without that press. After a reload the
 * browser needs a new press, so the player offers to resume instead.
 */
export function ListeningPlayer({ playlistId, playlistName }: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const [minimised, setMinimised] = useState(false);
  const [paused, setPaused] = useState(true);
  const [title, setTitle] = useState<string | null>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<EmbedController | null>(null);
  const trackRef = useRef<string | null>(null);
  const titles = useRef(new Map<string, string>());
  const playlistUrl = `https://open.spotify.com/playlist/${playlistId}`;

  // If this tab was listening before a reload, offer to resume. Read from
  // sessionStorage on the client only; the server always renders "Listen".
  const savedRaw = useSyncExternalStore(noSubscription, readSavedRaw, () => null);
  const resumable = status === "idle" && Boolean(parseSaved(savedRaw)?.started);

  // Make room at the bottom of the page so the player never covers content.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.player = (status === "loading" || status === "ready") && !minimised ? "open" : "pill";
    return () => {
      delete root.dataset.player;
    };
  }, [status, minimised]);

  useEffect(() => {
    if (status === "ready") writeSaved({ started: true, minimised, title: title ?? undefined });
  }, [status, minimised, title]);

  const lookUpTitle = useCallback(async (uri: string | undefined) => {
    const id = trackIdFrom(uri);
    if (!id || id === trackRef.current) return;
    trackRef.current = id;
    const known = titles.current.get(id);
    if (known) return setTitle(known);
    try {
      const response = await fetch(`/api/spotify/track?id=${id}`);
      if (!response.ok) return setTitle(null);
      const data = (await response.json()) as { title?: string };
      if (data.title && trackRef.current === id) {
        titles.current.set(id, data.title);
        setTitle(data.title);
      }
    } catch {
      setTitle(null);
    }
  }, []);

  const start = useCallback(async () => {
    if (controllerRef.current) {
      controllerRef.current.togglePlay();
      return;
    }
    setStatus("loading");
    setMinimised(false);
    try {
      const api = await loadSpotifyApi();
      const host = hostRef.current;
      if (!host) throw new Error("player host missing");
      const target = document.createElement("div");
      host.replaceChildren(target);
      // If the Embed never says it's ready, give up gracefully and offer the link instead.
      let ready = false;
      const giveUp = window.setTimeout(() => {
        if (ready) return;
        controllerRef.current?.destroy();
        controllerRef.current = null;
        hostRef.current?.replaceChildren();
        setStatus("error");
      }, 20_000);
      // theme=0 asks for Spotify's dark player instead of one tinted by the cover art.
      const embedUrl = `https://open.spotify.com/playlist/${playlistId}?theme=0`;
      api.createController(target, { url: embedUrl, width: "100%", height: 80 }, (controller) => {
        controllerRef.current = controller;
        controller.addListener("ready", () => {
          ready = true;
          window.clearTimeout(giveUp);
          setStatus("ready");
          controller.play();
        });
        // On phones, fold Spotify's player away once the music starts, leaving the slim control.
        let folded = false;
        controller.addListener("playback_update", ({ data }) => {
          setPaused(data.isPaused);
          void lookUpTitle(data.playingURI);
          if (!folded && !data.isPaused && window.matchMedia(COMPACT_QUERY).matches) {
            folded = true;
            setMinimised(true);
          }
        });
      });
    } catch {
      setStatus("error");
    }
  }, [playlistId, lookUpTitle]);

  const stop = useCallback(() => {
    controllerRef.current?.destroy();
    controllerRef.current = null;
    trackRef.current = null;
    hostRef.current?.replaceChildren();
    setStatus("idle");
    setPaused(true);
    setTitle(null);
    writeSaved(null);
  }, []);

  const label = title ?? playlistName;
  // The Embed has to be on screen while it loads, or Spotify never finishes setting it up.
  const showPanel = (status === "loading" || status === "ready") && !minimised;

  return (
    <aside className={styles.player} aria-label="Music player" data-status={status} data-open={showPanel}>
      <div className={styles.panel} hidden={!showPanel}>
        <div className={styles.panelHead}>
          <p className={styles.playlist}>
            <span className={styles.eyebrow}>Listening to</span> {playlistName}
          </p>
          <div className={styles.actions}>
            <a href={playlistUrl} target="_blank" rel="noopener noreferrer" className={styles.textButton}>
              Open in Spotify<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
            <button type="button" className={styles.textButton} onClick={() => setMinimised(true)}>
              Minimise
            </button>
            <button
              type="button"
              className={styles.textButton}
              onClick={stop}
              {...analyticsAttrs("interactive_engagement", { component: "music_player", action: "stop" })}
            >
              Stop
            </button>
          </div>
        </div>
      </div>
      {/* The Spotify Embed lives here for the whole visit, visible or not, so playback never restarts. */}
      <div ref={hostRef} className={showPanel ? styles.embed : styles.embedHidden} />

      {showPanel ? null : (
        <div className={styles.pill}>
          {status === "error" ? (
            <p className={styles.pillText} role="status">
              Spotify isn&apos;t available right now.{" "}
              <a href={playlistUrl} target="_blank" rel="noopener noreferrer">
                Open the playlist<span className="visually-hidden"> in Spotify (opens in a new tab)</span>
              </a>
            </p>
          ) : (
            <>
              <button
                type="button"
                className={styles.play}
                onClick={start}
                disabled={status === "loading"}
                {...analyticsAttrs("interactive_engagement", {
                  component: "music_player",
                  action: status === "ready" ? (paused ? "play" : "pause") : resumable ? "resume" : "start",
                })}
                aria-label={
                  status === "ready" ? (paused ? `Play ${label}` : `Pause ${label}`) : resumable ? "Resume listening" : "Listen while you browse"
                }
              >
                <span aria-hidden="true" className={status === "ready" && !paused ? styles.iconPause : styles.iconPlay} />
              </button>
              {status === "ready" ? (
                <button type="button" className={styles.pillLabel} onClick={() => setMinimised(false)}>
                  <span className={styles.track}>{label}</span>
                  <span className="visually-hidden">, show player</span>
                </button>
              ) : (
                <span className={styles.pillLabel} aria-hidden="true">
                  {status === "loading" ? (
                    <>
                      <span className={styles.long}>Loading Spotify…</span>
                      <span className={styles.short}>Loading…</span>
                    </>
                  ) : resumable ? (
                    <>
                      <span className={styles.long}>Resume listening</span>
                      <span className={styles.short}>Resume</span>
                    </>
                  ) : (
                    <>
                      <span className={styles.long}>Listen while you browse</span>
                      <span className={styles.short}>Listen</span>
                    </>
                  )}
                </span>
              )}
            </>
          )}
        </div>
      )}
    </aside>
  );
}
