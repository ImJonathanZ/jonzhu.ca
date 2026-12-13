import { StrictMode, type ComponentType } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./styles/global.css";

/** Old links like /about.html still work; tidy the address bar to /about. */
function tidyUrl() {
  const { pathname, search, hash } = window.location;
  if (!pathname.endsWith(".html")) return;
  const clean = pathname === "/index.html" ? "/" : pathname.slice(0, -5);
  if (clean !== "/404") window.history.replaceState(null, "", clean + search + hash);
}

/** Attach React to a page: hydrate the prerendered HTML in production, render fresh in dev. */
export function mount(Page: ComponentType) {
  tidyUrl();
  const root = document.getElementById("root")!;
  const app = <StrictMode><Page /></StrictMode>;
  if (root.hasChildNodes() && root.firstElementChild) hydrateRoot(root, app);
  else createRoot(root).render(app);
}
