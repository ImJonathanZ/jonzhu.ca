/*
 * Colours for the town scene, one set per time of day: sunrise, day, sunset and night.
 * The town reads its palette through getPalette(), and pickScene() chooses which one from
 * the visitor's own clock (or from townConfig.scene, or ?time=sunset in the address bar).
 */
import { townConfig } from "./config";

export type TimeOfDay = "sunrise" | "day" | "sunset" | "night";
export const scenes: TimeOfDay[] = ["sunrise", "day", "sunset", "night"];

/** "regular" is the art as drawn; winter puts snow on everything. */
export type Season = "regular" | "winter";

export interface Palette {
  /** snow on the ground and roofs, frozen water, falling snow */
  winter: boolean;
  /** colour multiplied over the snowy ground only, so it isn't glaring at night */
  snowShade: string | null;
  /** the sky from the top down, one flat band each, so it stays pixel art */
  sky: string[];
  star: string;
  /** the moon or sun, and its darker edge. halo is an rgba prefix like "rgba(255,200,120," */
  body: "moon" | "sun"; bodyAt: [number, number]; bodyColor: string; bodyShade: string; halo: string | null;
  /** cloud colour, its shaded underside, and how many to draw (0 for none) */
  cloud: string; cloudShade: string; clouds: number;
  grass: string; grass2: string; grass3: string;
  path: string; path2: string; edge: string;
  hedge: string; hedge2: string;
  /** the skyline behind the hedge: two building shades, a lit roof edge and cool window light */
  city: string; city2: string; cityEdge: string; cityCool: string;
  /** how many skyline windows are lit, 0 to 1 */
  cityLit: number;
  tree: string; tree2: string; treeLight: string; trunk: string;
  ink: string; gold: string; deep: string;
  /** rgba prefix for warm light, e.g. "rgba(217,166,92," */
  glow: string;
  /** how bright the street lamps glow, 0 (off) to 1 */
  lamps: number;
  windowLit: string;
  /** draw the houses and lamps with their daytime art: dark glass, no lit windows */
  lightsOff: boolean;
  shadow: string;
  showStars: boolean;
  /** colour multiplied over the ground and buildings (light and shade), and one screened on top */
  tint: string | null; lift: string | null;
}

const common = {
  winter: false, snowShade: null,
  star: "233,228,212",
  ink: "#e9e4d4", gold: "#d9a65c", deep: "#0d1020",
  glow: "rgba(217,166,92,",
  windowLit: "#f2c879",
  tree: "#1d3a2b", tree2: "#28503a", treeLight: "#336348", trunk: "#4a3526"
};

const night: Palette = {
  ...common,
  sky: ["#0e1226", "#10142a", "#12172e", "#151a33"],
  body: "moon", bodyAt: [360, 14], bodyColor: "#efe6c8", bodyShade: "#d8cfae", halo: null,
  cloud: "#1c2143", cloudShade: "#151a33", clouds: 0,
  grass: "#1f2a24", grass2: "#25332b", grass3: "#2b3b31",
  path: "#4a4236", path2: "#544a3c", edge: "#3a3329",
  hedge: "#18241d", hedge2: "#22332a",
  city: "#1c2143", city2: "#21274e", cityEdge: "#353e78", cityCool: "#9fb4ff", cityLit: 1,
  lamps: 1,
  shadow: "rgba(0,0,0,.35)",
  lightsOff: false,
  showStars: true,
  tint: null, lift: null
};

const day: Palette = {
  ...common,
  sky: ["#4f9fe0", "#63adea", "#7cbdf0", "#9ccdf4"],
  body: "sun", bodyAt: [330, 17], bodyColor: "#fff4b0", bodyShade: "#ffd95e", halo: "rgba(255,244,176,",
  cloud: "#ffffff", cloudShade: "#d3e4f5", clouds: 6,
  grass: "#3d5f33", grass2: "#47703a", grass3: "#52803f",
  path: "#7a6a55", path2: "#857560", edge: "#5d5040",
  hedge: "#2f5a35", hedge2: "#3b6e42",
  city: "#8197b8", city2: "#8ea3c2", cityEdge: "#bccbe0", cityCool: "#dbe9ff", cityLit: 0,
  lamps: 0,
  shadow: "rgba(20,30,10,.3)",
  lightsOff: true,
  showStars: false,
  tint: null, lift: "rgba(90,180,40,.24)"
};

const sunset: Palette = {
  ...common,
  sky: ["#2a2a5e", "#5a3a7a", "#a14e7c", "#e0705a", "#f89a4c", "#ffc46a"],
  body: "sun", bodyAt: [412, 33], bodyColor: "#ffe59a", bodyShade: "#ffb347", halo: "rgba(255,170,90,",
  cloud: "#ff9a78", cloudShade: "#c24f6a", clouds: 4,
  grass: "#2b3b2a", grass2: "#33472f", grass3: "#3b5334",
  path: "#6a5240", path2: "#755b47", edge: "#4a3a2e",
  hedge: "#243628", hedge2: "#2e4631",
  city: "#3a2f5c", city2: "#43366a", cityEdge: "#d27a6e", cityCool: "#ffd0a0", cityLit: 0.5,
  lamps: 0.6,
  shadow: "rgba(30,10,30,.4)",
  lightsOff: false,
  showStars: false,
  tint: "#ffd2ac", lift: "rgba(255,130,70,.15)"
};

const sunrise: Palette = {
  ...common,
  sky: ["#35346a", "#6b4f8c", "#b8628a", "#ee8f84", "#f8b87c", "#ffdc9a"],
  body: "sun", bodyAt: [142, 38], bodyColor: "#fff0b8", bodyShade: "#ffc86a", halo: "rgba(255,196,140,",
  cloud: "#ffc0b0", cloudShade: "#c0709a", clouds: 4,
  grass: "#2b3d33", grass2: "#33493c", grass3: "#3b5544",
  path: "#6a5848", path2: "#756350", edge: "#4a3e33",
  hedge: "#22362d", hedge2: "#2c463a",
  city: "#464070", city2: "#504a7e", cityEdge: "#e7a0a0", cityCool: "#ffe0c0", cityLit: 0.25,
  lamps: 0.35,
  shadow: "rgba(30,20,40,.38)",
  lightsOff: false,
  showStars: false,
  tint: "#ffe6e0", lift: "rgba(255,170,160,.17)"
};

const palettes: Record<TimeOfDay, Palette> = { sunrise, day, sunset, night };

const snowbound = {
  winter: true,
  grass: "#e4edfa", grass2: "#d6e2f3", grass3: "#c4d3ea",
  path: "#a9b0c2", path2: "#b8bfd0", edge: "#8a90a6",
  hedge: "#31544f", hedge2: "#e4edfa",
  tree: "#2b4a46", tree2: "#3b5f58", treeLight: "#e4edfa",
  cityEdge: "#e4edfa"
};

const winterPalettes: Record<TimeOfDay, Palette> = {
  sunrise: { ...sunrise, ...snowbound, cityEdge: "#ffd9d0", snowShade: "#e6d6e6", lift: "rgba(255,170,160,.10)" },
  day: { ...day, ...snowbound, sky: ["#6ba4d8", "#82b4e0", "#9cc5e8", "#bdd9f0"], shadow: "rgba(40,60,100,.24)", snowShade: null, lift: null },
  sunset: { ...sunset, ...snowbound, cityEdge: "#ffc4b0", snowShade: "#d9c0d6", lift: "rgba(255,130,70,.10)" },
  night: { ...night, ...snowbound, cityEdge: "#aab8ee", snowShade: "#6f7db4" }
};

export function getPalette(time: TimeOfDay = "night", season: Season = "regular"): Palette {
  return (season === "winter" ? winterPalettes : palettes)[time];
}

/** Winter is December through February. townConfig.season or ?season=winter overrides it. */
export function pickSeason(now: Date = new Date()): Season {
  if (townConfig.season !== "auto") return townConfig.season;
  const q = typeof location !== "undefined" ? new URLSearchParams(location.search).get("season") : null;
  if (q === "winter" || q === "regular") return q;
  return [11, 0, 1].includes(now.getMonth()) ? "winter" : "regular";
}

/** What the visitor picked with the Time Stone (the hidden menu); "auto" leaves it to the date and clock. */
export interface Look { time: TimeOfDay | "auto"; season: Season | "auto" }

const LOOK_KEY = "town-look";

/** The pick is kept for this visit only, so it survives walking into a building and back. */
export function readLook(): Look {
  const look: Look = { time: "auto", season: "auto" };
  try {
    const saved = JSON.parse(sessionStorage.getItem(LOOK_KEY) ?? "{}");
    if (scenes.includes(saved.time)) look.time = saved.time;
    if (saved.season === "winter" || saved.season === "regular") look.season = saved.season;
  } catch { /* storage blocked, or nonsense in it */ }
  return look;
}

export function saveLook(look: Look) {
  try { sessionStorage.setItem(LOOK_KEY, JSON.stringify(look)); } catch { /* storage blocked */ }
}

/**
 * Which scene a given moment gets. Sunrise and sunset times are worked out for the date
 * (for Toronto's latitude, on the visitor's own clock), so a winter evening goes dark early
 * and a summer one stays light late.
 */
export function sceneAt(d: Date): TimeOfDay {
  const doy = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5);
  const rad = Math.PI / 180, lat = 43.7 * rad;
  const decl = -23.44 * rad * Math.cos((2 * Math.PI * (doy + 10)) / 365);
  const cosH = (Math.sin(-0.833 * rad) - Math.sin(lat) * Math.sin(decl)) / (Math.cos(lat) * Math.cos(decl));
  const half = (Math.acos(Math.max(-1, Math.min(1, cosH))) / rad / 15) * 60; // half the daylight, in minutes
  const noon = 12 * 60 + 20;
  const now = d.getHours() * 60 + d.getMinutes();
  const rise = noon - half, set = noon + half;
  if (now >= rise - 40 && now < rise + 60) return "sunrise";
  if (now >= rise + 60 && now < set - 60) return "day";
  if (now >= set - 60 && now < set + 40) return "sunset";
  return "night";
}

/** The scene to show now: townConfig.scene, else ?time=sunset in the address, else the clock. */
export function pickScene(now: Date = new Date()): TimeOfDay {
  if (townConfig.scene !== "auto") return townConfig.scene;
  const q = typeof location !== "undefined" ? new URLSearchParams(location.search).get("time") : null;
  const forced = scenes.find((s) => s === q);
  return forced ?? sceneAt(now);
}
