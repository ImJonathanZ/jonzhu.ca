/// <reference types="vitest/config" />
import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/* Multi page build: every page keeps its own .html URL (jonzhu.ca/about.html and so on),
   so old links keep working on GitHub Pages without any SPA redirect tricks. */
const pages = ["index", "about", "projects", "music", "resume", "404"];

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, resolve(import.meta.dirname, `${p}.html`)]))
    }
  },
  test: {
    environment: "node"
  }
});
