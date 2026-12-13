import { hrefOf, type PageId } from "../data/site";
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
}

export const buildings: Building[] = [
  { id: "library", name: "LIBRARY", x: 3, y: 3, w: 6, h: 5, door: [5, 7], page: "library", wall2: "#6d453b", art: libraryArt,
    say: "The Library. Waterloo and OTU banners out front, and every job and degree is a book on the shelf. Press Enter to go in." },
  { id: "workshop", name: "WORKSHOP", x: 21, y: 3, w: 6, h: 5, door: [22, 7], page: "workshop", wall2: "#594666", art: workshopArt,
    say: "The Workshop. Monitors, a PC, a PS5 and a lot of RGB. Projects are on the desk: research, full stack apps, a Discord bot and two games. Press Enter to browse." },
  { id: "post", name: "POST OFFICE", x: 3, y: 10, w: 6, h: 6, door: [6, 15], page: "resume", wall2: "#89403d", art: postArt,
    say: "The Post Office, broadcasting on all frequencies. Grab my resume, or send me a message (email works too). Press Enter to go in." },
  { id: "music", name: "MUSIC HALL", x: 22, y: 10, w: 6, h: 6, door: [25, 15], page: "music", wall2: "#3f5a3c", art: musicArt,
    say: "The Music Hall, an open air stage. What I listen to, what I play, and what I do when I'm not at a keyboard. Press Enter to go in." }
];

/** Things to look at but not go into. Bumping into one gets a line from Jonathan. */
export interface Landmark {
  id: string;
  x: number; y: number; w: number; h: number;
  art: string;
  say: string;
}

export const landmarks: Landmark[] = [
  { id: "gym", x: 9, y: 12, w: 4, h: 4, art: gymArt,
    say: "The gym. Squat rack, a barbell and some dumbbells. This is where the weight training happens." },
  { id: "court", x: 16, y: 12, w: 5, h: 4, art: courtArt,
    say: "The volleyball court. I play middle and outside hitter, not setter." }
];

/** The CN Tower on the skyline, centred on this x in pixels: I'm from Toronto. */
export const tower = { x: 240, art: towerArt };

export const hrefFor = (b: Building) => hrefOf(b.page);
export const byId = Object.fromEntries(buildings.map((b) => [b.id, b])) as Record<BuildingId, Building>;

export type Kind = "g" | "sky" | "hedge" | "p" | "b" | "door" | "tree" | "lamp" | "sign" | "mark";

export const trees: Tile[] = [[1, 4], [1, 7], [10, 4], [12, 6], [18, 4], [19, 6], [28, 4], [28, 7], [1, 12], [1, 16], [28, 17], [13, 17]];
export const lamps: Tile[] = [[13, 7], [16, 10], [8, 7], [21, 7]];
export const sign: Tile = [16, 6];
export const flowers: Tile[] = [[11, 5], [17, 5], [2, 9], [27, 9], [10, 17], [19, 17], [2, 14], [29, 13]];
export const start: Tile = [14, 9];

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
  for (let x = 0; x < W; x++) { set(x, 8, "p", false); set(x, 9, "p", false); }
  for (let y = 3; y < H; y++) { set(14, y, "p", false); set(15, y, "p", false); }
  for (let x = 6; x < 26; x++) set(x, 16, "p", false);
  for (const b of buildings) {
    for (let yy = b.y; yy < b.y + b.h; yy++) for (let xx = b.x; xx < b.x + b.w; xx++) set(xx, yy, "b", true);
    set(b.door[0], b.door[1], "door", false);
  }
  for (const m of landmarks) {
    for (let yy = m.y; yy < m.y + m.h; yy++) for (let xx = m.x; xx < m.x + m.w; xx++) set(xx, yy, "mark", true);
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

/** Which building covers this tile, if any, counting a roof that pokes into the hedge row above. */
export function buildingAt(x: number, y: number): Building | null {
  const over = (b: Building) => y >= b.y || (y === b.y - 1 && !walkable(x, y));
  return buildings.find((b) => x >= b.x && x < b.x + b.w && y < b.y + b.h && over(b)) ?? null;
}

export function buildingAtDoor(x: number, y: number): Building | null {
  return buildings.find((b) => b.door[0] === x && b.door[1] === y) ?? null;
}

export function landmarkAt(x: number, y: number): Landmark | null {
  return landmarks.find((m) => x >= m.x && x < m.x + m.w && y >= m.y && y < m.y + m.h) ?? null;
}

/** Title case a sign name: "MUSIC HALL" to "Music Hall". */
export const prettyName = (b: Building) => b.name.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
