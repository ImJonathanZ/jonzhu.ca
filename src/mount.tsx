import { StrictMode, type ComponentType } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./styles/global.css";
import { site } from "./data/site";

/** Old links like /about.html still work; tidy the address bar to /about. */
function tidyUrl() {
  const { pathname, search, hash } = window.location;
  if (!pathname.endsWith(".html")) return;
  const clean = pathname === "/index.html" ? "/" : pathname.slice(0, -5);
  if (clean !== "/404") window.history.replaceState(null, "", clean + search + hash);
}

/** Privacy friendly page counts (no cookies, no personal data), on the live site only. */
function analytics() {
  if (!import.meta.env.PROD || !site.goatcounter || location.hostname !== site.domain) return;
  const s = document.createElement("script");
  s.async = true;
  // A fixed version with an integrity hash: if the file on gc.zgo.at ever changes,
  // the browser refuses to run it. https://www.goatcounter.com/help/countjs-versions
  s.src = "https://gc.zgo.at/count.v5.js";
  s.integrity = "sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ";
  s.crossOrigin = "anonymous";
  s.dataset.goatcounter = `https://${site.goatcounter}.goatcounter.com/count`;
  document.head.appendChild(s);
}

/** Attach React to a page: hydrate the prerendered HTML in production, render fresh in dev. */
export function mount(Page: ComponentType) {
  tidyUrl();
  analytics();
  const root = document.getElementById("root")!;
  const app = <StrictMode><Page /></StrictMode>;
  if (root.hasChildNodes() && root.firstElementChild) hydrateRoot(root, app);
  else createRoot(root).render(app);
}
