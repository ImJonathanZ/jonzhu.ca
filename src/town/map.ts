import { hrefOf, type PageId } from "../data/site";

/* The town grid: 30 x 18 tiles of 16 px, drawn on a 480 x 288 canvas. */
export const T = 16;
export const W = 30;
export const H = 18;

export type Tile = [number, number];
export type BuildingId = "library" | "workshop" | "music" | "post";

export interface Building {
  id: BuildingId;
  name: string;
  /** Position and size in tiles */
  x: number; y: number; w: number; h: number;
  /** The tile you step onto to go inside */
  door: Tile;
  page: PageId;
  wall: string; wall2: string; roof: string; roof2: string;
  /** What Jonathan says when you stand at the door */
  say: string;
}

export const buildings: Building[] = [
  { id: "library", name: "LIBRARY", x: 3, y: 3, w: 6, h: 4, door: [6, 6], page: "library",
    wall: "#7a3535", wall2: "#8b3a3a", roof: "#3b2430", roof2: "#4a2d3b",
    say: "The Library. Every job and degree is a book on the shelf, from my first co-op to my MEng. Press Enter to go in." },
  { id: "workshop", name: "WORKSHOP", x: 21, y: 3, w: 6, h: 4, door: [24, 6], page: "workshop",
    wall: "#6b4f3a", wall2: "#7a5b43", roof: "#3d3a46", roof2: "#4b4757",
    say: "The Workshop. Projects are on the shelves: research, full stack apps, a Discord bot and two games. Press Enter to browse." },
  { id: "music", name: "MUSIC HALL", x: 20, y: 12, w: 6, h: 4, door: [23, 15], page: "music",
    wall: "#5c3f5a", wall2: "#6a4a68", roof: "#2c2a3e", roof2: "#383550",
    say: "The Music Hall. What I listen to, what I play, and what I do when I'm not at a keyboard. Press Enter to go in." },
  { id: "post", name: "POST OFFICE", x: 4, y: 13, w: 5, h: 3, door: [6, 15], page: "resume",
    wall: "#4f5a6b", wall2: "#5b6779", roof: "#2a3040", roof2: "#353c50",
    say: "The Post Office. Grab my resume, or send me a letter (email works too). Press Enter to go in." }
];

export const hrefFor = (b: Building) => hrefOf(b.page);
export const byId = Object.fromEntries(buildings.map((b) => [b.id, b])) as Record<BuildingId, Building>;

export type Kind = "g" | "sky" | "hedge" | "p" | "b" | "door" | "tree" | "lamp" | "sign";

export const trees: Tile[] = [[1, 4], [1, 7], [11, 4], [12, 7], [18, 4], [17, 7], [28, 5], [28, 8], [1, 16], [11, 15], [12, 13], [18, 14], [27, 14], [28, 16], [10, 3], [19, 3]];
export const lamps: Tile[] = [[13, 9], [16, 12], [8, 9], [21, 9]];
export const sign: Tile = [16, 8];
export const flowers: Tile[] = [[9, 12], [10, 13], [2, 11], [26, 9], [19, 12], [12, 17], [17, 13], [3, 9]];
export const start: Tile = [14, 10];

/** Build the tile grid: what each tile is and whether you can walk on it. */
function buildGrid() {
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
  for (let x = 0; x < W; x++) { set(x, 10, "p", false); set(x, 11, "p", false); }
  for (let y = 3; y < H; y++) { set(14, y, "p", false); set(15, y, "p", false); }
  for (let y = 7; y < 10; y++) { set(6, y, "p", false); set(24, y, "p", false); }
  for (let x = 6; x < 24; x++) set(x, 16, "p", false);
  for (const b of buildings) {
    for (let yy = b.y; yy < b.y + b.h; yy++) for (let xx = b.x; xx < b.x + b.w; xx++) set(xx, yy, "b", true);
    set(b.door[0], b.door[1], "door", false);
  }
  for (const [x, y] of trees) set(x, y, "tree", true);
  for (const [x, y] of lamps) set(x, y, "lamp", true);
  set(sign[0], sign[1], "sign", true);
  return { kind, solid };
}

export const grid = buildGrid();

export function walkable(x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < W && y < H && !grid.solid[y][x];
}

/**
 * Shortest walk from one tile to another (breadth first search over the 4 neighbours).
 * Returns the tiles to step through, excluding the start; [] if already there; null if unreachable.
 */
export function findPath(from: Tile, to: Tile): Tile[] | null {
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

/** Which building (including its roof sign row) covers this tile, if any. */
export function buildingAt(x: number, y: number): Building | null {
  return buildings.find((b) => x >= b.x && x < b.x + b.w && y >= b.y - 1 && y < b.y + b.h) ?? null;
}

export function buildingAtDoor(x: number, y: number): Building | null {
  return buildings.find((b) => b.door[0] === x && b.door[1] === y) ?? null;
}

/** Window positions in pixels, skipping the spot right above the door. */
export function windowsOf(b: Building): Tile[] {
  const px = b.x * T, pw = b.w * T, dx = b.door[0] * T;
  const wy = b.y * T + T + 5;
  const out: Tile[] = [];
  for (let wx = px + 6; wx < px + pw - 10; wx += 22) {
    if (Math.abs(wx + 5 - (dx + 8)) < 14) continue;
    out.push([wx, wy]);
  }
  return out;
}

/** Title case a sign name: "MUSIC HALL" to "Music Hall". */
export const prettyName = (b: Building) => b.name.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
