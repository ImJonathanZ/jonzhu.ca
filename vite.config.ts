/// <reference types="vitest/config" />
import { resolve } from "node:path";
import { defineConfig, type Connect, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { site } from "./src/data/site";

/* Multi page build: every page keeps its own .html URL (jonzhu.ca/about.html and so on),
   so old links keep working on GitHub Pages without any SPA redirect tricks. */
const pages = ["index", "about", "projects", "music", "resume", "404"];

/* GitHub Pages serves /about from about.html. Do the same locally in dev and preview. */
const rewrite: Connect.NextHandleFunction = (req, _res, next) => {
  const [path, query = ""] = (req.url ?? "/").split("?");
  const page = path.replace(/^\/|\/$/g, "");
  if (pages.includes(page) && page !== "index") req.url = `/${page}.html${query ? `?${query}` : ""}`;
  next();
};
const cleanUrls: Plugin = {
  name: "clean-urls",
  configureServer: (server) => { server.middlewares.use(rewrite); },
  configurePreviewServer: (server) => { server.middlewares.use(rewrite); }
};

/* Content Security Policy: browsers only load scripts, styles, fonts, frames and requests
   from the places listed here, so an injected script has nowhere to run or send data.
   Added to the built pages only, because the dev server needs inline scripts for hot reload.
   Style attributes are allowed inline because React renders a few style="" props. */
/* The Spotify stats API (api/README.md) and Spotify's album art CDN. */
const spotifyOrigin = site.spotifyApi ? ` ${new URL(site.spotifyApi).origin}` : "";
const counter = site.goatcounter ? ` https://${site.goatcounter}.goatcounter.com` : "";
const csp = [
  "default-src 'self'",
  `script-src 'self'${counter && " https://gc.zgo.at"}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  `img-src 'self' data: https://i.scdn.co${counter}`,
  `connect-src 'self'${spotifyOrigin}${counter}`,
  "frame-src https://www.youtube-nocookie.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "upgrade-insecure-requests"
].join("; ");
const contentSecurityPolicy: Plugin = {
  name: "content-security-policy",
  apply: "build",
  transformIndexHtml: () => [
    { tag: "meta", attrs: { "http-equiv": "Content-Security-Policy", content: csp }, injectTo: "head-prepend" }
  ]
};

export default defineConfig({
  plugins: [react(), cleanUrls, contentSecurityPolicy],
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, resolve(import.meta.dirname, `${p}.html`)]))
    }
  },
  test: {
    environment: "node"
  }
});
