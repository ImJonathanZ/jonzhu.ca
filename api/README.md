# Spotify stats API

A static site can't keep the Spotify secret, so this small service does. It signs in to Spotify with a refresh token and serves two public, read only, cached endpoints to the Music Hall:

| Endpoint | What it returns | Cached for |
| --- | --- | --- |
| `GET /now` | The track playing right now, or the last one played | 15 seconds |
| `GET /top` | Top artists and tracks (4 weeks, 6 months, all time) and recent plays | 1 hour |

Every visitor shares the cache, so Spotify sees a handful of requests no matter how busy the site is. Only my site (and `localhost` for development) may call it from a browser. Spotify errors are logged but never shown to visitors, and the page falls back to a friendly message.

The code is `handler.ts`. It uses only the standard `fetch`, `Request` and `Response`, so the same file runs as a **Cloudflare Worker** (`worker.ts`) or in **Docker or plain Node** (`server.ts`).

## Spotify's 2026 rules to know

* A developer app needs its owner to have **Spotify Premium**, and is limited to a few test users. This is a personal app with one user, so that is fine.
* Refresh tokens now **expire 6 months** after you sign in. When that happens `/now` returns `{"error":"reauth"}`. Run the sign in again (below) and replace the secret.

## One time setup

1. Create an app at <https://developer.spotify.com/dashboard>. Add `http://127.0.0.1:8888/callback` as a Redirect URI.
2. Get a refresh token: `SPOTIFY_CLIENT_ID=... SPOTIFY_CLIENT_SECRET=... node scripts/spotify-auth.mjs`, open the link it prints, approve, and copy the `SPOTIFY_REFRESH_TOKEN` it prints. It also prints the date to sign in again.
3. Host the API, either way:

**Cloudflare Worker (free, always on, no server).**

```sh
npx wrangler secret put SPOTIFY_CLIENT_ID --config api/wrangler.toml
npx wrangler secret put SPOTIFY_CLIENT_SECRET --config api/wrangler.toml
npx wrangler secret put SPOTIFY_REFRESH_TOKEN --config api/wrangler.toml
npx wrangler deploy --config api/wrangler.toml
```

**Docker (any machine or container host).** Put the three values in `api/.env`, then `docker compose -f api/compose.yaml up --build`. It listens on port 8787.

4. Put the API's address in `site.spotifyApi` in `src/data/site.ts` (no trailing slash). It also lets the site's Content Security Policy call it. Leave it empty to keep the placeholder.

## Try it locally

Run the API (`node api/server.ts` with the three values as environment variables, or Docker as above), then `VITE_SPOTIFY_API=http://localhost:8787 npm run dev` and open `/music`.

Secrets live only in Cloudflare or `api/.env`, which is git ignored. They are never in this repo or the browser.
