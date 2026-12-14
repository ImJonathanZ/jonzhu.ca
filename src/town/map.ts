import { hrefOf, type PageId } from "../data/site";
import type { Fx } from "./fx";
import libraryArt from "./sprites/library.png";
import workshopArt from "./sprites/workshop.png";
import postArt from "./sprites/post.png";
import musicArt from "./sprites/music.png";
import gymArt from "./sprites/gym.png";
import courtArt from "./sprites/court.png";
import towerArt from "./sprites/cntower.png";

/* The town grid: 30 x 18 tiles of 16 px. The canvas is drawn at S times that
   (960 x 576), so the pixel art keeps every one of its pixels. */
export const T = 16;
export const S = 2;
export const W = 30;
export const H = 18;

export type Tile = [number, number];
export type AreaId = "town" | "park";
export type BuildingId = "library" | "workshop" | "music" | "post";

export interface Building {
  id: BuildingId;
  name: string;
  /** Position and size in tiles. Solid ground, so you never walk behind the art. */
  x: number; y: number; w: number; h: number;
  /** The tile you step onto to go inside */
  door: Tile;
  page: PageId;
  /** The building's main colour. Its nav tab and place button are filled with it. */
  wall2: string;
  /** The pixel art, drawn centred on the footprint and standing on its bottom edge */
  art: string;
  /** What Jonathan says when you stand at the door */
  say: string;
  /** The animation that plays on hover (see fx.ts and config.ts) */
  fx: Fx;
  /** How far down the art the name plate sits, in art pixels (for a mast that sticks up) */
  plateDrop?: number;
}

export const buildings: Building[] = [
  { id: "library", name: "LIBRARY", x: 3, y: 3, w: 5, h: 5, door: [5, 7], page: "library", wall2: "#6d453b", art: libraryArt,
    fx: { kind: "books", at: [60, 128] },
    say: "The Library. Waterloo and OTU banners with their crests out front, and every job and degree is a book on the shelf. Press Enter to go in." },
  { id: "workshop", name: "WORKSHOP", x: 21, y: 3, w: 5, h: 5, door: [24, 7], page: "workshop", wall2: "#594666", art: workshopArt,
    fx: { kind: "screens", screens: [[30, 118, 15, 10], [47, 118, 16, 10], [18, 131, 11, 7]] },
    say: "The Workshop. Monitors, a PC, a laptop and a PS5. Projects are on the desk: research, full stack apps, a Discord bot and two games. Press Enter to browse." },
  { id: "post", name: "POST OFFICE", x: 3, y: 11, w: 5, h: 5, door: [5, 15], page: "resume", wall2: "#89403d", art: postArt,
    fx: { kind: "signal", at: [50, 3] }, plateDrop: 40,
    say: "The Post Office and radio station, broadcasting on all frequencies. Grab my resume, or send me a message (email works too). Press Enter to go in." },
  { id: "music", name: "MUSIC HALL", x: 22, y: 11, w: 5, h: 5, door: [24, 15], page: "music", wall2: "#3f5a3c", art: musicArt,
    fx: { kind: "notes", at: [56, 112] },
    say: "The Music Hall, with a little stage out front. What I listen to, what I play, and what I do when I'm not at a keyboard. Press Enter to go in." }
];

/** Things to look at but not go into. Bumping into one gets a line from Jonathan. */
export interface Landmark {
  id: string;
  name: string;
  x: number; y: number; w: number; h: number;
  art: string;
  say: string;
}

/** A signpost. One with `to` points the way to another area: tapping it walks you there. */
export interface Sign { at: Tile; say: string; to?: AreaId }

/** Walking off the map on this side, along one of these rows, takes you to another area. */
export interface Exit { side: "l" | "r"; rows: number[]; to: AreaId; say: string }

export type Kind = "g" | "sky" | "hedge" | "p" | "b" | "door" | "tree" | "lamp" | "sign" | "mark";

interface AreaDef {
  id: AreaId;
  buildings: Building[];
  landmarks: Landmark[];
  trees: Tile[];
  lamps: Tile[];
  flowers: Tile[];
  signs: Sign[];
  /** Where a crossroads plaza sits (top left tile), if there is one */
  plaza: Tile | null;
  /** Lays the paths onto the grid */
  paths: (road: (x: number, y: number) => void) => void;
  exits: Exit[];
  start: Tile;
}

export const hrefFor = (b: Building) => hrefOf(b.page);
export const byId = Object.fromEntries(buildings.map((b) => [b.id, b])) as Record<BuildingId, Building>;

/** The CN Tower on the skyline, centred on this x in pixels: I'm from Toronto. */
export const tower = { x: 240, art: towerArt };

const town: AreaDef = {
  id: "town",
  buildings,
  landmarks: [],
  trees: [[1, 4], [1, 7], [10, 4], [12, 6], [18, 4], [19, 6], [28, 4], [1, 12], [1, 16], [10, 12], [19, 13], [28, 17], [12, 17]],
  lamps: [[13, 7], [16, 10], [9, 7], [20, 7]],
  flowers: [[11, 5], [17, 5], [2, 9], [11, 14], [18, 11], [20, 15], [2, 14], [29, 13]],
  signs: [
    { at: [16, 6], say: "The sign says: jonzhu.ca, population 1. Open to visitors, recruiters especially." },
    { at: [28, 7], say: "The sign points east: Rec field. Gym and volleyball court.", to: "park" }
  ],
  plaza: [13, 7],
  paths(road) {
    for (let x = 0; x < W; x++) { road(x, 8); road(x, 9); }
    for (let y = 3; y < H; y++) { road(14, y); road(15, y); }
    for (let x = 5; x < 25; x++) road(x, 16);
  },
  exits: [{ side: "r", rows: [8, 9], to: "park", say: "Heading east to the rec field..." }],
  start: [14, 9]
};

const park: AreaDef = {
  id: "park",
  buildings: [],
  landmarks: [
    { id: "gym", name: "GYM", x: 4, y: 3, w: 6, h: 5, art: gymArt,
      say: "The gym. Squat rack, a barbell and some dumbbells. This is where the weight training happens." },
    { id: "court", name: "VOLLEYBALL", x: 16, y: 10, w: 8, h: 6, art: courtArt,
      say: "The volleyball court. I play middle and outside hitter, not setter." }
  ],
  trees: [[1, 4], [12, 4], [15, 6], [24, 4], [27, 6], [2, 12], [6, 14], [10, 16], [13, 12], [26, 12], [28, 16]],
  lamps: [[10, 7], [14, 10], [23, 7]],
  flowers: [[3, 6], [12, 4], [20, 5], [26, 10], [4, 11], [9, 13], [14, 15], [23, 16]],
  signs: [{ at: [2, 7], say: "The sign points west: back to town.", to: "town" }],
  plaza: null,
  paths(road) {
    for (let x = 0; x < 28; x++) { road(x, 8); road(x, 9); }
  },
  exits: [{ side: "l", rows: [8, 9], to: "town", say: "Heading back west to town..." }],
  start: [1, 9]
};

export interface Area extends AreaDef {
  kind: Kind[][];
  walkable(x: number, y: number): boolean;
  /**
   * Shortest walk from one tile to another (breadth first search over the 4 neighbours).
   * Returns the tiles to step through, excluding the start; [] if already there; null if unreachable.
   */
  findPath(from: Tile, to: Tile): Tile[] | null;
  /** Which building covers this tile, counting a roof that pokes into the hedge row above */
  buildingAt(x: number, y: number): Building | null;
  buildingAtDoor(x: number, y: number): Building | null;
  landmarkAt(x: number, y: number): Landmark | null;
  signAt(x: number, y: number): Sign | null;
  /** The exit you take by stepping from x, y off the map by dx */
  exitFrom(x: number, y: number, dx: number): Exit | null;
  /** For a tap at x, y near the edge of the map (or on a sign that points somewhere): the exit,
      and the road tile on the edge to walk to before stepping off. Taps on a phone are rough,
      so anywhere in the last 3 columns, within 2 rows of the road, counts. */
  exitNear(x: number, y: number, to?: AreaId): { exit: Exit; edge: Tile } | null;
}

function makeArea(def: AreaDef): Area {
  const kind: Kind[][] = [];
  const solid: boolean[][] = [];
  for (let y = 0; y < H; y++) {
    kind.push(Array<Kind>(W).fill("g"));
    solid.push(Array<boolean>(W).fill(false));
  }
  const set = (x: number, y: number, k: Kind, s: boolean) => {
    if (x >= 0 && y >= 0 && x < W && y < H) { kind[y][x] = k; solid[y][x] = s; }
  };
  for (let x = 0; x < W; x++) { set(x, 0, "sky", true); set(x, 1, "sky", true); set(x, 2, "hedge", true); }
  def.paths((x, y) => set(x, y, "p", false));
  for (const b of def.buildings) {
    for (let yy = b.y; yy < b.y + b.h; yy++) for (let xx = b.x; xx < b.x + b.w; xx++) set(xx, yy, "b", true);
    set(b.door[0], b.door[1], "door", false);
  }
  for (const m of def.landmarks) {
    for (let yy = m.y; yy < m.y + m.h; yy++) for (let xx = m.x; xx < m.x + m.w; xx++) set(xx, yy, "mark", true);
  }
  for (const [x, y] of def.trees) set(x, y, "tree", true);
  for (const [x, y] of def.lamps) set(x, y, "lamp", true);
  for (const sg of def.signs) set(sg.at[0], sg.at[1], "sign", true);

  const walkable = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && !solid[y][x];

  function findPath(from: Tile, to: Tile): Tile[] | null {
    const [tx, ty] = to;
    if (!walkable(tx, ty)) return null;
    const key = (x: number, y: number) => `${x},${y}`;
    const prev = new Map<string, string | null>([[key(from[0], from[1]), null]]);
    const queue: Tile[] = [from];
    for (let head = 0; head < queue.length; head++) {
      const [cx, cy] = queue[head];
      if (cx === tx && cy === ty) {
        const out: Tile[] = [];
        let k: string | null | undefined = key(tx, ty);
        while (k && prev.get(k)) {
          out.unshift(k.split(",").map(Number) as Tile);
          k = prev.get(k);
        }
        return out;
      }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy, nk = key(nx, ny);
        if (walkable(nx, ny) && !prev.has(nk)) { prev.set(nk, key(cx, cy)); queue.push([nx, ny]); }
      }
    }
    return null;
  }

  return {
    ...def, kind, walkable, findPath,
    buildingAt(x, y) {
      const over = (b: Building) => y >= b.y || (y === b.y - 1 && !walkable(x, y));
      return def.buildings.find((b) => x >= b.x && x < b.x + b.w && y < b.y + b.h && over(b)) ?? null;
    },
    buildingAtDoor: (x, y) => def.buildings.find((b) => b.door[0] === x && b.door[1] === y) ?? null,
    landmarkAt: (x, y) => def.landmarks.find((m) => x >= m.x && x < m.x + m.w && y >= m.y && y < m.y + m.h) ?? null,
    signAt: (x, y) => def.signs.find((sg) => sg.at[0] === x && sg.at[1] === y) ?? null,
    exitFrom(x, y, dx) {
      const side = x + dx < 0 ? "l" : x + dx >= W ? "r" : null;
      return def.exits.find((e) => e.side === side && e.rows.includes(y)) ?? null;
    },
    exitNear(x, y, to) {
      const side = to ? def.exits.find((e) => e.to === to)?.side : x >= W - 3 ? "r" : x <= 2 ? "l" : null;
      const exit = def.exits.find((e) => e.side === side && (to || e.rows.some((r) => Math.abs(r - y) <= 2)));
      if (!exit) return null;
      const row = exit.rows.reduce((a, r) => (Math.abs(r - y) < Math.abs(a - y) ? r : a));
      return { exit, edge: [exit.side === "r" ? W - 1 : 0, row] };
    }
  };
}

export const areas: Record<AreaId, Area> = { town: makeArea(town), park: makeArea(park) };

/** Where you appear when you arrive through an exit: just inside the opposite edge, same row. */
export function arrival(exit: Exit, y: number): Tile {
  return [exit.side === "r" ? 0 : W - 1, y];
}

/** Title case a sign name: "MUSIC HALL" to "Music Hall". */
export const prettyName = (b: Building) => b.name.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
