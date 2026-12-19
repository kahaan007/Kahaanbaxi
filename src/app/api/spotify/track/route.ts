import { NextResponse } from "next/server";

/**
 * Track title for the floating player, from Spotify's public oEmbed endpoint
 * (no keys needed). The Embed tells the page which track is playing, but not
 * its name, so the player asks here.
 */
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!/^[A-Za-z0-9]{22}$/.test(id)) {
    return NextResponse.json({ error: "invalid id" }, { status: 400 });
  }
  try {
    const target = `https://open.spotify.com/oembed?url=${encodeURIComponent(`https://open.spotify.com/track/${id}`)}`;
    const response = await fetch(target, { next: { revalidate: 86_400 } });
    if (!response.ok) throw new Error(String(response.status));
    const data = (await response.json()) as { title?: unknown };
    const title = typeof data.title === "string" ? data.title.slice(0, 200) : null;
    if (!title) throw new Error("no title");
    return NextResponse.json({ title }, { headers: { "Cache-Control": "public, max-age=86400, s-maxage=86400" } });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 502 });
  }
}
