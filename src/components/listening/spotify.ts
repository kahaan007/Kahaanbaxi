/**
 * A thin wrapper around Spotify's iFrame API (the Embed), loaded only after the
 * visitor asks to listen. No sign-in, no keys: visitors signed in to Spotify in
 * this browser hear full tracks; everyone else hears 30-second previews.
 * https://developer.spotify.com/documentation/embeds/references/iframe-api
 */
export type PlaybackUpdate = {
  playingURI?: string;
  isPaused: boolean;
  isBuffering: boolean;
  duration: number;
  position: number;
};

export type EmbedController = {
  play(): void;
  pause(): void;
  resume(): void;
  togglePlay(): void;
  destroy(): void;
  addListener(event: "ready", cb: () => void): void;
  addListener(event: "playback_update", cb: (e: { data: PlaybackUpdate }) => void): void;
};

type IFrameAPI = {
  createController(
    element: HTMLElement,
    options: { uri?: string; url?: string; width?: string | number; height?: string | number },
    callback: (controller: EmbedController) => void,
  ): void;
};

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: IFrameAPI) => void;
  }
}

const SCRIPT_SRC = "https://open.spotify.com/embed/iframe-api/v1";
let apiPromise: Promise<IFrameAPI> | null = null;

/** Loads the iFrame API script once. Rejects after `timeout` ms or on a network error. */
export function loadSpotifyApi(timeout = 12_000): Promise<IFrameAPI> {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise<IFrameAPI>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error("Spotify took too long to load")), timeout);
    window.onSpotifyIframeApiReady = (api) => {
      window.clearTimeout(timer);
      resolve(api);
    };
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error("Spotify could not be reached"));
    };
    document.body.appendChild(script);
  }).catch((error: unknown) => {
    apiPromise = null; // allow a retry
    throw error;
  });
  return apiPromise;
}

/** spotify:track:ID from a playingURI, or null. */
export function trackIdFrom(uri: string | undefined): string | null {
  const match = uri?.match(/^spotify:track:([A-Za-z0-9]{22})$/);
  return match ? match[1] : null;
}
