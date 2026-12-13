import { StrictMode, type ComponentType } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./styles/global.css";

/** Attach React to a page: hydrate the prerendered HTML in production, render fresh in dev. */
export function mount(Page: ComponentType) {
  const root = document.getElementById("root")!;
  const app = <StrictMode><Page /></StrictMode>;
  if (root.hasChildNodes() && root.firstElementChild) hydrateRoot(root, app);
  else createRoot(root).render(app);
}
