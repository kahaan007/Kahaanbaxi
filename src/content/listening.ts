/**
 * The playlist that plays while visitors browse.
 *
 * Paste the playlist's share link from Spotify (Share > Copy link to playlist)
 * into PLAYLIST_URL. Leave it empty to hide the player everywhere.
 * NEXT_PUBLIC_SPOTIFY_PLAYLIST_URL, if set at build time, overrides it (used by tests).
 */
const PLAYLIST_URL = "https://open.spotify.com/playlist/7aFRfYmQp5GX56ieHxymng";
const PLAYLIST_NAME = "Kahaan's playlist";

export const listening = {
  playlistUrl: process.env.NEXT_PUBLIC_SPOTIFY_PLAYLIST_URL || PLAYLIST_URL,
  playlistName: process.env.NEXT_PUBLIC_SPOTIFY_PLAYLIST_NAME || PLAYLIST_NAME,
};

/** The playlist's ID, if the URL is a Spotify playlist link. */
export function playlistIdFrom(url: string): string | null {
  const match = url.match(/^https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?playlist\/([A-Za-z0-9]{22})/);
  return match ? match[1] : null;
}
