/* One time sign in to get the Spotify refresh token the API needs.
   Run:  SPOTIFY_CLIENT_ID=... SPOTIFY_CLIENT_SECRET=... node scripts/spotify-auth.mjs
   It opens nothing by itself: copy the link it prints into your browser, approve, and the
   token is printed here. Never commit the token. Spotify tokens last 6 months from this
   sign in, so run it again before then (the date is printed). */
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";

const id = process.env.SPOTIFY_CLIENT_ID;
const secret = process.env.SPOTIFY_CLIENT_SECRET;
if (!id || !secret) {
  console.error("Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET first.");
  process.exit(1);
}
const port = 8888;
const redirect = `http://127.0.0.1:${port}/callback`;
const scope = "user-read-currently-playing user-read-recently-played user-top-read";
const state = randomBytes(16).toString("hex");

const link = "https://accounts.spotify.com/authorize?" + new URLSearchParams({
  client_id: id, response_type: "code", redirect_uri: redirect, scope, state
});
console.log(`Make sure ${redirect} is a Redirect URI in your Spotify app settings, then open:\n\n${link}\n`);

const server = createServer(async (req, res) => {
  const url = new URL(req.url, redirect);
  if (url.pathname !== "/callback") { res.writeHead(404).end(); return; }
  if (url.searchParams.get("state") !== state || !url.searchParams.get("code")) {
    res.writeHead(400).end("Bad request. Run the script again.");
    return;
  }
  const r = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "authorization_code", code: url.searchParams.get("code"), redirect_uri: redirect })
  });
  const data = await r.json();
  if (!r.ok) {
    res.writeHead(500).end("Spotify said no. See the terminal.");
    console.error(data);
  } else {
    res.end("Done. You can close this tab and go back to the terminal.");
    const expires = new Date(); expires.setMonth(expires.getMonth() + 6);
    console.log(`SPOTIFY_REFRESH_TOKEN=${data.refresh_token}\n\nSigned in today. Sign in again before ${expires.toDateString()}.`);
  }
  server.close();
});
server.listen(port, "127.0.0.1");
