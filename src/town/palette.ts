/*
 * Colours for the town scene. Only "night" exists today. The town reads its palette
 * through getPalette(), so sunrise, day and sunset scenes can be added later as new
 * entries here (picked from the visitor's local time) without touching the drawing code.
 */
export type TimeOfDay = "night";

export interface Palette {
  sky: string; sky2: string; star: string; moon: string; moonShade: string;
  grass: string; grass2: string; grass3: string;
  path: string; path2: string; edge: string;
  hedge: string; hedge2: string;
  /** the skyline behind the hedge: two building shades, a lit roof edge and cool window light */
  city: string; city2: string; cityEdge: string; cityCool: string;
  tree: string; tree2: string; treeLight: string; trunk: string;
  ink: string; gold: string; deep: string;
  /** rgba prefix for warm light, e.g. "rgba(217,166,92," */
  glow: string;
  windowLit: string;
  shadow: string;
  showStars: boolean;
}

const night: Palette = {
  sky: "#10142a", sky2: "#151a33", star: "233,228,212", moon: "#efe6c8", moonShade: "#d8cfae",
  grass: "#1f2a24", grass2: "#25332b", grass3: "#2b3b31",
  path: "#4a4236", path2: "#544a3c", edge: "#3a3329",
  hedge: "#18241d", hedge2: "#22332a",
  city: "#1c2143", city2: "#21274e", cityEdge: "#353e78", cityCool: "#9fb4ff",
  tree: "#1d3a2b", tree2: "#28503a", treeLight: "#336348", trunk: "#4a3526",
  ink: "#e9e4d4", gold: "#d9a65c", deep: "#0d1020",
  glow: "rgba(217,166,92,",
  windowLit: "#f2c879",
  shadow: "rgba(0,0,0,.35)",
  showStars: true
};

const palettes: Record<TimeOfDay, Palette> = { night };

export function getPalette(time: TimeOfDay = "night"): Palette {
  return palettes[time];
}
