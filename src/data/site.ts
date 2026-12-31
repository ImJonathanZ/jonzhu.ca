/* Site wide facts: one place to change contact details and page links. */
export const site = {
  name: "Jonathan Zhu",
  domain: "jonzhu.ca",
  email: "jonathanzhu25@gmail.com",
  linkedin: "https://www.linkedin.com/in/jonathan-zhu25/",
  github: "https://github.com/ImJonathanZ",
  /** GoatCounter site code: visits are counted at https://<code>.goatcounter.com. Empty turns analytics off. */
  goatcounter: "jonzhu",
  /** Base URL of the Spotify stats API (see api/README.md). Empty keeps the Music Hall on its placeholder. */
  spotifyApi: "https://jonzhu-spotify.jonzhu.workers.dev"
} as const;

export type PageId = "town" | "library" | "workshop" | "music" | "resume";

export interface NavItem {
  id: PageId;
  label: string;
  href: string;
}

export const nav: NavItem[] = [
  { id: "town", label: "Town", href: "/" },
  { id: "library", label: "Library", href: "/about" },
  { id: "workshop", label: "Workshop", href: "/projects" },
  { id: "resume", label: "Resume", href: "/resume" },
  { id: "music", label: "Music Hall", href: "/music" }
];

export const hrefOf = (id: PageId) => nav.find((n) => n.id === id)!.href;
