import type { ComponentType } from "react";
import Home from "./Home";
import About from "./About";
import Projects from "./Projects";
import Music from "./Music";
import Resume from "./Resume";
import NotFound from "./NotFound";

/** Every page, keyed by its HTML file name (without .html). Used by the build time prerender. */
export const pages: Record<string, ComponentType> = {
  index: Home,
  about: About,
  projects: Projects,
  music: Music,
  resume: Resume,
  "404": NotFound
};
