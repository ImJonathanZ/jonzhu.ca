/// <reference types="vitest/config" />
import { resolve } from "node:path";
import { defineConfig, type Connect, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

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

export default defineConfig({
  plugins: [react(), cleanUrls],
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, resolve(import.meta.dirname, `${p}.html`)]))
    }
  },
  test: {
    environment: "node"
  }
});
