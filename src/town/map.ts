import { hrefOf, type PageId } from "../data/site";
import type { Fx } from "./fx";
import libraryArt from "./sprites/library.png";
import workshopArt from "./sprites/workshop.png";
import postArt from "./sprites/post.png";
import musicArt from "./sprites/music.png";
import gymArt from "./sprites/gym.png";
import foodArt from "./sprites/food.png";
import classArt from "./sprites/class.png";
import hotdogArt from "./sprites/hotdog.png";
import pondArt from "./sprites/pond.png";
import fountainArt from "./sprites/fountain.png";
import picnicArt from "./sprites/picnic.png";
import dogArt from "./sprites/dog.png";
import bikeArt from "./sprites/bike.png";
import mapleArt from "./sprites/maple.png";
import cherryArt from "./sprites/cherry.png";
import pineArt from "./sprites/pine.png";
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
  /** Top of the name plate, in pixels, if it shouldn't sit just above the art */
  plateTop?: number;
}

export const buildings: Building[] = [
  { id: "library", name: "LIBRARY", x: 2, y: 3, w: 7, h: 5, door: [5, 7], page: "library", wall2: "#6d453b", art: libraryArt,
    fx: { kind: "books", at: [104, 130] },
    say: "The Library. Waterloo and OTU banners with their crests out front, and every job and degree is a book on the shelf. Press Enter to go in." },
  { id: "workshop", name: "WORKSHOP", x: 20, y: 3, w: 7, h: 5, door: [25, 7], page: "workshop", wall2: "#594666", art: workshopArt,
    fx: { kind: "screens", screens: [[73, 137, 18, 11], [94, 137, 18, 11], [61, 151, 11, 8]] },
    say: "The Workshop. Monitors, a PC, a laptop and a PS5. Projects are on the desk: research, full stack apps, a Discord bot and two games. Press Enter to browse." },
  { id: "post", name: "POST OFFICE", x: 2, y: 11, w: 7, h: 5, door: [5, 15], page: "resume", wall2: "#89403d", art: postArt,
    fx: { kind: "signal", at: [107, 4] }, plateTop: 170,
    say: "The Post Office and radio station, broadcasting on all frequencies. Grab my resume, or send me a message (email works too). Press Enter to go in." },
  { id: "music", name: "MUSIC HALL", x: 21, y: 11, w: 7, h: 5, door: [24, 15], page: "music", wall2: "#3f5a3c", art: musicArt,
    fx: { kind: "notes", at: [103, 135] }, plateTop: 170,
    say: "The Music Hall, with a little stage out front. What I listen to, what I play, and what I do when I'm not at a keyboard. Press Enter to go in." }
];

/** Things to look at but not go into. Bumping into one gets a line from Jonathan. */
export interface Landmark {
  id: string;
  name: string;
  x: number; y: number; w: number; h: number;
  /** Left out when the thing is drawn in code, like the court */
  art?: string;
  say: string;
  /** Where Jonathan walks to when it's clicked: a tile just outside it */
  spot: Tile;
  /** What he calls it on the way there */
  called: string;
  /** Centre and top of the name plate, in pixels, if it shouldn't sit just above the art */
  plate?: [number, number];
}

/** Scenery standing on a block of solid tiles, centred on it. */
export interface Decor { art: string; x: number; y: number; w: number; h: number }

/** A signpost. One with `to` points the way to another area: tapping it walks you there. */
export interface Sign { at: Tile; say: string; to?: AreaId }

/** The dog by its house: somewhere to tap, and where Jonathan stands to pet it. */
export interface Dog {
  /** What counts as clicking it, in tiles: a little bigger than the art, for thumbs */
  x: number; y: number; w: number; h: number;
  spot: Tile;
}

/** Walking off the map on this side, along one of these rows, takes you to another area. */
export interface Exit { side: "l" | "r"; rows: number[]; to: AreaId; say: string }

export type Kind = "g" | "sky" | "hedge" | "p" | "b" | "door" | "tree" | "lamp" | "sign" | "mark";

interface AreaDef {
  id: AreaId;
  buildings: Building[];
  landmarks: Landmark[];
  trees: Tile[];
  decor?: Decor[];
  dog?: Dog;
  lamps: Tile[];
  flowers: Tile[];
  signs: Sign[];
  /** The volleyball court is drawn here (see court.ts) */
  court?: boolean;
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
  trees: [[1, 4], [28, 7], [1, 16], [12, 17]],
  decor: [
    { art: classArt, x: 9, y: 4, w: 4, h: 3 },
    { art: hotdogArt, x: 17, y: 4, w: 3, h: 3 },
    { art: pondArt, x: 9, y: 11, w: 4, h: 2 },
    { art: fountainArt, x: 17, y: 11, w: 3, h: 3 },
    { art: picnicArt, x: 10, y: 14, w: 3, h: 2 },
    { art: dogArt, x: 18, y: 15, w: 2, h: 1 },
    { art: bikeArt, x: 9, y: 7, w: 2, h: 1 },
    { art: cherryArt, x: 28, y: 3, w: 1, h: 2 },
    { art: mapleArt, x: 1, y: 11, w: 1, h: 2 },
    { art: pineArt, x: 28, y: 15, w: 1, h: 2 }
  ],
  dog: { x: 18, y: 14, w: 3, h: 2, spot: [20, 15] },
  lamps: [[13, 7], [16, 10]],
  flowers: [[11, 5], [17, 5], [2, 9], [11, 14], [18, 11], [20, 15], [2, 14], [29, 13]],
  signs: [
    { at: [16, 6], say: "The sign says: jonzhu.ca, population 1. Open to visitors, recruiters especially." },
    { at: [29, 7], say: "The sign points east: Rec field. Gym, volleyball court and food.", to: "park" }
  ],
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
    { id: "food", name: "FOOD", x: 5, y: 3, w: 7, h: 5, art: foodArt, plate: [134, 34], spot: [8, 8], called: "dumpling place",
      say: "The dumpling place. Steamers going all day. I love dumplings." },
    { id: "gym", name: "GYM", x: 17, y: 3, w: 11, h: 5, art: gymArt, plate: [360, 32], spot: [22, 8], called: "gym",
      say: "The gym. Squat rack, a barbell and some dumbbells. This is where the weight training happens." },
    { id: "court", name: "VOLLEYBALL", x: 3, y: 10, w: 24, h: 8, plate: [185, 174], spot: [15, 9], called: "volleyball court",
      say: "The volleyball court. I play middle and outside hitter, not setter." }
  ],
  trees: [[1, 3], [1, 7], [29, 6], [1, 12], [1, 16], [28, 12], [28, 16]],
  lamps: [[13, 7], [2, 10], [27, 10]],
  flowers: [[3, 3], [29, 11], [1, 15], [28, 3], [13, 4], [15, 6]],
  signs: [{ at: [2, 7], say: "The sign points west: back to town.", to: "town" }],
  court: true,
  paths(road) {
    for (let x = 0; x < W; x++) { road(x, 8); road(x, 9); }
  },
  exits: [{ side: "l", rows: [8, 9], to: "town", say: "Heading back west to town..." }],
  start: [1, 9]
};

export interface Area extends AreaDef {
  kind: Kind[][];
  walkable(x: number, y: number): boolean;
  /** Make a block of tiles solid for now (something parked there), or walkable again. */
  block(x: number, y: number, w?: number, h?: number): void;
  unblock(x: number, y: number, w?: number, h?: number): void;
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
  dogAt(x: number, y: number): Dog | null;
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
  for (const d of def.decor ?? []) {
    for (let yy = d.y; yy < d.y + d.h; yy++) for (let xx = d.x; xx < d.x + d.w; xx++) set(xx, yy, "tree", true);
  }
  for (const [x, y] of def.trees) set(x, y, "tree", true);
  for (const [x, y] of def.lamps) set(x, y, "lamp", true);
  for (const sg of def.signs) set(sg.at[0], sg.at[1], "sign", true);

  /* Tiles taken by things that come and go, like a parked motorcycle. */
  const taken = new Set<number>();
  const walkable = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && !solid[y][x] && !taken.has(y * W + x);
  const each = (x: number, y: number, w: number, h: number, f: (i: number) => void) => {
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) f(yy * W + xx);
  };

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
    block: (x, y, w = 1, h = 1) => each(x, y, w, h, (i) => taken.add(i)),
    unblock: (x, y, w = 1, h = 1) => each(x, y, w, h, (i) => taken.delete(i)),
    buildingAt(x, y) {
      const over = (b: Building) => y >= b.y || (y === b.y - 1 && !walkable(x, y));
      return def.buildings.find((b) => x >= b.x && x < b.x + b.w && y < b.y + b.h && over(b)) ?? null;
    },
    buildingAtDoor: (x, y) => def.buildings.find((b) => b.door[0] === x && b.door[1] === y) ?? null,
    landmarkAt(x, y) {
      /* like a building, a roof that pokes into the hedge row counts */
      const over = (m: Landmark) => y >= m.y || (y === m.y - 1 && !walkable(x, y));
      return def.landmarks.find((m) => x >= m.x && x < m.x + m.w && y < m.y + m.h && over(m)) ?? null;
    },
    dogAt(x, y) {
      const d = def.dog;
      return d && x >= d.x && x < d.x + d.w && y >= d.y && y < d.y + d.h ? d : null;
    },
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
