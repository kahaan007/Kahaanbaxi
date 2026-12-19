# Home reflections and the music player

## Reflections (rotating home headline)
- Content: `src/content/reflections.ts`, served through `getContentSource().listReflections()`.
- Add, edit, remove or reorder entries in that file; set `enabled: false` to hide one without deleting it.
- Component: `src/components/reflections/RotatingHeadline.tsx`. One line every 10 seconds; the outgoing line blurs and fades (0.9s), the incoming one sharpens in after 0.45s (1.2s). Timing and blur are tokens in `globals.css` (`--duration-reflection-*`, `--blur-reflection`).
- All lines share one grid cell, so the heading keeps the height of the longest line and the page never shifts.
- Accessibility: only the current line is exposed to screen readers, with no live announcements. Rotation pauses on hover, keyboard focus, a hidden tab and the "Pause reflections" button (WCAG 2.2.2). Reduced motion swaps the blur for a short fade.
- The current lines are drafts drawn from Kahaan's Notion write-ups; each entry's `source` says where.

## Music player (Spotify)
- Method: Spotify's Embed with its iFrame API. No sign-in, no API keys, no new dependency. The Web Playback SDK was ruled out: every visitor would need a Spotify Premium login.
- Config: `src/content/listening.ts` (`PLAYLIST_URL`, `PLAYLIST_NAME`). Empty URL hides the player.
- Component: `src/components/listening/ListeningPlayer.tsx`, mounted in the root layout, so it survives navigation and never restarts. Nothing loads from Spotify until the visitor presses Listen.
- Shows: play/pause, current track title (from Spotify's public oEmbed, via `/api/spotify/track`), playlist name, Open in Spotify. The expanded view is Spotify's own compact player, which shows the artist.
- Limits set by Spotify and browsers:
  - Visitors not signed in to Spotify in that browser hear 30-second previews.
  - The Embed offers no volume or mute control.
  - After a reload, browsers need a new press before audio plays; the player offers "Resume listening", which starts the playlist again.
  - The Embed reports the track but not the artist; the artist shows in the expanded player only.
- Failure: if Spotify can't be reached in 12 seconds, the player says so and links to the playlist.
