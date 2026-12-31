/* Spotify stats for the Music Hall. The numbers come from the small API in api/ (it holds the
   Spotify secret, which a static site can't). Types are shared with that API. */
import type { NowPlaying, Range, TopArtist, TopStats, TopTrack } from "../../api/handler";
import { site } from "./site";

export type { NowPlaying, Range, TopArtist, TopStats, TopTrack };

/** The API address. VITE_SPOTIFY_API overrides it, to try a local API with `npm run dev`. */
export const spotifyApi: string = (import.meta.env.VITE_SPOTIFY_API as string | undefined) ?? site.spotifyApi;

export const ranges: { id: Range; label: string }[] = [
  { id: "short", label: "4 weeks" },
  { id: "medium", label: "6 months" },
  { id: "long", label: "All time" }
];

export async function loadNow(signal?: AbortSignal): Promise<NowPlaying | null> {
  const res = await fetch(`${spotifyApi}/now`, { signal });
  if (!res.ok) throw new Error(`now ${res.status}`);
  return ((await res.json()) as { now: NowPlaying | null }).now;
}

export async function loadTop(signal?: AbortSignal): Promise<TopStats> {
  const res = await fetch(`${spotifyApi}/top`, { signal });
  if (!res.ok) throw new Error(`top ${res.status}`);
  return (await res.json()) as TopStats;
}

/** Where the progress bar is "now", given the reading the API took a moment ago. */
export function liveProgress(n: NowPlaying, at: number): number {
  if (!n.live) return 0;
  return Math.min(n.durationMs, Math.max(0, n.progressMs + (at - n.asOf)));
}

export function clock(ms: number): string {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
