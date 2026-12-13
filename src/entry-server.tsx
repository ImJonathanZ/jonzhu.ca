import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { pages } from "./pages";

/** Render a page to HTML at build time, so the site reads fine before (or without) JavaScript. */
export function render(name: string): string {
  const Page = pages[name];
  if (!Page) throw new Error(`Unknown page: ${name}`);
  return renderToString(<StrictMode><Page /></StrictMode>);
}
