/*
 * Spotify stats API for the Music Hall.
 *
 * A static site can't hold the Spotify secret, so this tiny service does it. It keeps the
 * client secret and a refresh token, trades them for short lived access tokens, and exposes
 * only two public, read only, cached endpoints:
 *
 *   GET /now   what I'm playing right now (or my last track)
 *   GET /top   top artists and tracks for three time ranges, plus recent plays
 *
 * It uses only the standard fetch, Request and Response types, so the same code runs on
 * Cloudflare Workers (worker.ts) and in Docker or plain Node (server.ts).
 */

export interface Env {
  SPOTIFY_CLIENT_ID: string;
  SPOTIFY_CLIENT_SECRET: string;
  SPOTIFY_REFRESH_TOKEN: string;
  /** Origins allowed to call the API from a browser, comma separated. Defaults to the live site. */
  ALLOWED_ORIGINS?: string;
}

export interface NowPlaying {
  /** true while a track is playing, false when it is the last track I played */
  live: boolean;
  title: string;
  artists: string;
  album: string;
  image: string | null;
  url: string;
  progressMs: number;
  durationMs: number;
  /** When progressMs was true, so the page can keep the bar moving between polls. */
  asOf: number;
}

export interface TopArtist { name: string; url: string; image: string | null }
export interface TopTrack { title: string; artists: string; url: string; image: string | null }
export type Range = "short" | "medium" | "long";
export interface TopStats {
  artists: Record<Range, TopArtist[]>;
  tracks: Record<Range, TopTrack[]>;
  recent: TopTrack[];
}

const TOKEN_URL = "https://accounts.spotify.com/api/token";
const API = "https://api.spotify.com/v1";
const RANGES: Record<Range, string> = { short: "short_term", medium: "medium_term", long: "long_term" };
const DEFAULT_ORIGINS = ["https://jonzhu.ca", "https://www.jonzhu.ca"];
/* Seconds to cache each endpoint: the same answer is shared by every visitor. */
export const NOW_TTL = 15;
export const TOP_TTL = 3600;

interface Cached<T> { value: T; expires: number }
let accessToken: Cached<string> | null = null;
const cache = new Map<string, Cached<unknown>>();

/** Forget everything cached in memory. Tests use this. */
export function resetCaches(): void {
  accessToken = null;
  cache.clear();
}

export class SpotifyError extends Error {
  /* Plain fields, not constructor parameter properties, so Node can run this file directly. */
  readonly status: number;
  readonly reauth: boolean;
  constructor(message: string, status: number, reauth = false) {
    super(message);
    this.status = status;
    this.reauth = reauth;
  }
}

async function getAccessToken(env: Env, now: number): Promise<string> {
  if (accessToken && accessToken.expires > now + 30_000) return accessToken.value;
  const basic = btoa(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`);
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: env.SPOTIFY_REFRESH_TOKEN })
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    /* invalid_grant means the refresh token expired or was revoked: sign in again (npm run spotify:auth). */
    throw new SpotifyError(`Spotify token refresh failed: ${body.error ?? res.status}`, 502, body.error === "invalid_grant");
  }
  const data = (await res.json()) as { access_token: string; expires_in: number };
  accessToken = { value: data.access_token, expires: now + data.expires_in * 1000 };
  return data.access_token;
}

async function spotify<T>(env: Env, path: string, now: number): Promise<T | null> {
  const token = await getAccessToken(env, now);
  const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${token}` } });
  if (res.status === 204) return null;
  if (res.status === 401) accessToken = null;
  if (!res.ok) throw new SpotifyError(`Spotify ${path} failed: ${res.status}`, 502);
  return (await res.json()) as T;
}

/* Only the fields of Spotify's responses that we read. */
interface SpImage { url: string; width: number | null }
interface SpArtist { name: string; external_urls?: { spotify?: string }; images?: SpImage[] }
interface SpTrack {
  name: string;
  duration_ms: number;
  artists: SpArtist[];
  album: { name: string; images: SpImage[] };
  external_urls?: { spotify?: string };
  type?: string;
}

/** A small image (around 64 to 300px), since the page only shows thumbnails. */
function pickImage(images: SpImage[] | undefined): string | null {
  if (!images?.length) return null;
  const sorted = [...images].sort((a, b) => (b.width ?? 0) - (a.width ?? 0));
  return (sorted.find((i) => (i.width ?? 0) <= 320) ?? sorted[sorted.length - 1]).url;
}
const names = (artists: SpArtist[]) => artists.map((a) => a.name).join(", ");

function toTrack(t: SpTrack): TopTrack {
  return { title: t.name, artists: names(t.artists), url: t.external_urls?.spotify ?? "", image: pickImage(t.album.images) };
}

export async function fetchNow(env: Env, now = Date.now()): Promise<NowPlaying | null> {
  const playing = await spotify<{ is_playing: boolean; progress_ms: number | null; item: SpTrack | null }>(
    env, "/me/player/currently-playing", now
  );
  /* Podcast episodes and ads have no track item: treat them as nothing playing. */
  if (playing?.item && playing.item.type !== "episode" && playing.is_playing) {
    const t = playing.item;
    return {
      live: true, title: t.name, artists: names(t.artists), album: t.album.name, image: pickImage(t.album.images),
      url: t.external_urls?.spotify ?? "", progressMs: playing.progress_ms ?? 0, durationMs: t.duration_ms, asOf: now
    };
  }
  const recent = await spotify<{ items: { track: SpTrack }[] }>(env, "/me/player/recently-played?limit=1", now);
  const t = recent?.items[0]?.track;
  if (!t) return null;
  return {
    live: false, title: t.name, artists: names(t.artists), album: t.album.name, image: pickImage(t.album.images),
    url: t.external_urls?.spotify ?? "", progressMs: 0, durationMs: t.duration_ms, asOf: now
  };
}

export async function fetchTop(env: Env, now = Date.now()): Promise<TopStats> {
  const keys = Object.keys(RANGES) as Range[];
  const [artistLists, trackLists, recent] = await Promise.all([
    Promise.all(keys.map((k) => spotify<{ items: SpArtist[] }>(env, `/me/top/artists?limit=10&time_range=${RANGES[k]}`, now))),
    Promise.all(keys.map((k) => spotify<{ items: SpTrack[] }>(env, `/me/top/tracks?limit=10&time_range=${RANGES[k]}`, now))),
    spotify<{ items: { track: SpTrack }[] }>(env, "/me/player/recently-played?limit=10", now)
  ]);
  const artists = {} as Record<Range, TopArtist[]>;
  const tracks = {} as Record<Range, TopTrack[]>;
  keys.forEach((k, i) => {
    artists[k] = (artistLists[i]?.items ?? []).map((a) => ({ name: a.name, url: a.external_urls?.spotify ?? "", image: pickImage(a.images) }));
    tracks[k] = (trackLists[i]?.items ?? []).map(toTrack);
  });
  return { artists, tracks, recent: (recent?.items ?? []).map((i) => toTrack(i.track)) };
}

function corsHeaders(request: Request, env: Env): Record<string, string> {
  const allowed = env.ALLOWED_ORIGINS ? env.ALLOWED_ORIGINS.split(",").map((s) => s.trim()) : DEFAULT_ORIGINS;
  const origin = request.headers.get("Origin") ?? "";
  /* Local dev servers may call it too, so the page can be tried before it ships. */
  const local = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  const headers: Record<string, string> = { Vary: "Origin" };
  if (allowed.includes(origin) || local) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

function json(body: unknown, status: number, ttl: number, cors: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": ttl > 0 ? `public, max-age=${ttl}` : "no-store",
      "X-Content-Type-Options": "nosniff",
      ...cors
    }
  });
}

async function cached<T>(key: string, ttl: number, now: number, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key) as Cached<T> | undefined;
  if (hit && hit.expires > now) return hit.value;
  const value = await load();
  cache.set(key, { value, expires: now + ttl * 1000 });
  return value;
}

/** The whole API. Pass a standard Request, get a standard Response. */
export async function handle(request: Request, env: Env, now = Date.now()): Promise<Response> {
  const cors = corsHeaders(request, env);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...cors, "Access-Control-Allow-Methods": "GET", "Access-Control-Max-Age": "86400" } });
  if (request.method !== "GET") return json({ error: "method not allowed" }, 405, 0, cors);

  const path = new URL(request.url).pathname.replace(/\/$/, "");
  try {
    if (path === "/now") return json({ now: await cached("now", NOW_TTL, now, () => fetchNow(env, now)) }, 200, NOW_TTL, cors);
    if (path === "/top") return json(await cached("top", TOP_TTL, now, () => fetchTop(env, now)), 200, TOP_TTL, cors);
    if (path === "" || path === "/health") return json({ ok: true }, 200, 0, cors);
    return json({ error: "not found" }, 404, 0, cors);
  } catch (e) {
    const err = e instanceof SpotifyError ? e : new SpotifyError("unexpected error", 500);
    /* Never leak Spotify details to visitors: the page just falls back to its placeholder. */
    console.error(err.message, e instanceof SpotifyError ? "" : e);
    return json({ error: err.reauth ? "reauth" : "unavailable" }, err.status, 0, cors);
  }
}
