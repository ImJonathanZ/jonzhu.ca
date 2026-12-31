/* Plain Node entry, used by the Dockerfile and for trying the API locally. Needs Node 24
   (it runs TypeScript directly). Configure with the same names as the Worker, as env vars. */
import { createServer } from "node:http";
import { handle, type Env } from "./handler.ts";

const env: Env = {
  SPOTIFY_CLIENT_ID: process.env.SPOTIFY_CLIENT_ID ?? "",
  SPOTIFY_CLIENT_SECRET: process.env.SPOTIFY_CLIENT_SECRET ?? "",
  SPOTIFY_REFRESH_TOKEN: process.env.SPOTIFY_REFRESH_TOKEN ?? "",
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS
};
if (!env.SPOTIFY_CLIENT_ID || !env.SPOTIFY_CLIENT_SECRET || !env.SPOTIFY_REFRESH_TOKEN) {
  console.error("Set SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET and SPOTIFY_REFRESH_TOKEN (see api/README.md).");
  process.exit(1);
}

const port = Number(process.env.PORT ?? 8787);
createServer(async (req, res) => {
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k, v);
  const response = await handle(new Request(`http://${req.headers.host ?? "localhost"}${req.url ?? "/"}`, { method: req.method, headers }), env);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(port, () => console.log(`Spotify stats API on http://localhost:${port}`));
