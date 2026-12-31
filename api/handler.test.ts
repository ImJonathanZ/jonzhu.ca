import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handle, resetCaches, type Env } from "./handler";

const env: Env = { SPOTIFY_CLIENT_ID: "id", SPOTIFY_CLIENT_SECRET: "secret", SPOTIFY_REFRESH_TOKEN: "refresh" };
const img = [{ url: "https://i.scdn.co/big", width: 640 }, { url: "https://i.scdn.co/small", width: 300 }, { url: "https://i.scdn.co/tiny", width: 64 }];
const track = { name: "Song", duration_ms: 200000, artists: [{ name: "A" }, { name: "B" }], album: { name: "Album", images: img }, external_urls: { spotify: "https://open.spotify.com/track/1" }, type: "track" };
const ask = (path: string, origin = "https://jonzhu.ca", method = "GET") => handle(new Request(`https://api.test${path}`, { method, headers: { Origin: origin } }), env, 1_000_000);

function mockSpotify(routes: Record<string, () => Response>) {
  const calls: string[] = [];
  vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    calls.push(url);
    if (url.includes("accounts.spotify.com")) return Response.json({ access_token: "tok", expires_in: 3600 });
    const route = Object.entries(routes).find(([p]) => url.includes(p));
    return route ? route[1]() : new Response("nope", { status: 404 });
  }));
  return calls;
}

beforeEach(() => { resetCaches(); vi.spyOn(console, "error").mockImplementation(() => {}); });
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("spotify stats api", () => {
  it("reports the track playing right now with a small image", async () => {
    mockSpotify({ "currently-playing": () => Response.json({ is_playing: true, progress_ms: 5000, item: track }) });
    const body = await (await ask("/now")).json();
    expect(body.now).toMatchObject({ live: true, title: "Song", artists: "A, B", album: "Album", image: "https://i.scdn.co/small", progressMs: 5000, durationMs: 200000 });
  });

  it("falls back to the last played track when nothing is playing", async () => {
    mockSpotify({ "currently-playing": () => new Response(null, { status: 204 }), "recently-played": () => Response.json({ items: [{ track }] }) });
    const body = await (await ask("/now")).json();
    expect(body.now).toMatchObject({ live: false, title: "Song", progressMs: 0 });
  });

  it("ignores podcast episodes", async () => {
    mockSpotify({ "currently-playing": () => Response.json({ is_playing: true, progress_ms: 1, item: { ...track, type: "episode" } }), "recently-played": () => Response.json({ items: [{ track }] }) });
    expect((await (await ask("/now")).json()).now.live).toBe(false);
  });

  it("caches so many visitors cost one Spotify call", async () => {
    const calls = mockSpotify({ "currently-playing": () => Response.json({ is_playing: true, progress_ms: 0, item: track }) });
    await ask("/now"); await ask("/now"); await ask("/now");
    expect(calls.filter((c) => c.includes("currently-playing"))).toHaveLength(1);
    expect(calls.filter((c) => c.includes("accounts.spotify.com"))).toHaveLength(1);
  });

  it("returns top artists, tracks and recent plays for three ranges", async () => {
    mockSpotify({
      "top/artists": () => Response.json({ items: [{ name: "Artist", external_urls: { spotify: "https://open.spotify.com/artist/1" }, images: img }] }),
      "top/tracks": () => Response.json({ items: [track] }),
      "recently-played": () => Response.json({ items: [{ track }] })
    });
    const top = await (await ask("/top")).json();
    expect(Object.keys(top.artists)).toEqual(["short", "medium", "long"]);
    expect(top.artists.long[0]).toEqual({ name: "Artist", url: "https://open.spotify.com/artist/1", image: "https://i.scdn.co/small" });
    expect(top.tracks.short[0].title).toBe("Song");
    expect(top.recent).toHaveLength(1);
  });

  it("asks for a new sign in when the refresh token has expired, without leaking details", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ error: "invalid_grant" }, { status: 400 })));
    const res = await ask("/now");
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: "reauth" });
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });

  it("only allows my site and local dev servers to call it from a browser", async () => {
    mockSpotify({ "currently-playing": () => new Response(null, { status: 204 }), "recently-played": () => Response.json({ items: [] }) });
    expect((await ask("/now", "https://jonzhu.ca")).headers.get("Access-Control-Allow-Origin")).toBe("https://jonzhu.ca");
    expect((await ask("/now", "http://localhost:5173")).headers.get("Access-Control-Allow-Origin")).toBe("http://localhost:5173");
    expect((await ask("/now", "https://evil.example")).headers.get("Access-Control-Allow-Origin")).toBeNull();
  });

  it("is read only and 404s unknown paths", async () => {
    mockSpotify({});
    expect((await ask("/now", "https://jonzhu.ca", "POST")).status).toBe(405);
    expect((await ask("/secrets")).status).toBe(404);
    expect((await ask("/health")).status).toBe(200);
  });
});
