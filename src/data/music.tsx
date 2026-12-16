import type { Tile } from "./library";
import { site } from "./site";

export const games = ["Subnautica 2", "Subnautica", "Satisfactory", "Valorant", "GTA VI", "Phantom Blade Zero", "ARC Raiders"];

export const offStage: Tile[] = [
  { label: "Gym", text: "Weight training, usually with headphones on." },
  { label: "Volleyball", text: "Middle and outside hitter." },
  { label: "Say hi", text: <>Want to trade game or music recs? <a href={`mailto:${site.email}`}>Email me</a>.</> }
];
