import { T, S, W, areas, type Area, type AreaId, type Tile } from "./map";
import type { Facing } from "./draw";
import motoRide from "./sprites/moto-ride.png";
import motoParked from "./sprites/moto-parked.png";

/*
 * Rideables: things Jonathan can get on and ride around the town (press E next to one).
 *
 * To add a new one:
 *   1. Drop two sprite sheets into src/town/sprites/ and import them below.
 *        ride sheet:   Jonathan on it. 4 rows (down, left, right, up), one column per animation frame.
 *        parked sheet: the empty vehicle. Same 4 rows, a single column.
 *      Every cell in a sheet is the same size, any size you like (they are drawn at half size, like
 *      the walking sheet me.png). The picture stands on the bottom edge of its cell, centred.
 *   2. Add an entry to `rideables` at the bottom of this file. That is all: the engine does the
 *      mounting, riding, parking, collision, mobile taps and drawing from this config.
 */
export interface Rideable {
  id: string;
  /** What Jonathan calls it in the dialogue box, like "motorcycle" */
  name: string;
  /** Sheet with Jonathan riding it: rows are down, left, right, up; columns are animation frames */
  ride: string;
  /** Number of animation frames (columns) in the ride sheet. Frame 0 is the standing still one. */
  frames: number;
  /** Sheet with the empty, parked vehicle: the same 4 rows, 1 column */
  parked: string;
  /** Milliseconds per tile while riding. Walking is 130, so lower is faster. */
  stepMs: number;
  /** Milliseconds per animation frame while moving */
  frameMs: number;
  /** Tiles it takes up while parked (nobody can walk through it). Top left is where Jonathan got off. */
  hitbox: { w: number; h: number };
  /** Where it waits at the start */
  spawn: { area: AreaId; at: Tile; dir: Facing };
  /** Lines for the dialogue box */
  say: { near: string; mount: string; dismount: string; noRoom: string };
}

export const rideables: Rideable[] = [
  {
    id: "motorcycle",
    name: "motorcycle",
    ride: motoRide,
    frames: 4,
    parked: motoParked,
    stepMs: 123, /* walking is 130, so 6% faster */
    frameMs: 60,
    hitbox: { w: 1, h: 1 },
    spawn: { area: "town", at: [18, 10], dir: "r" },
    say: {
      near: "A black motorcycle. Press E to ride it.",
      mount: "Vroom! Riding the motorcycle. Press E to get off and park.",
      dismount: "Parked the motorcycle. Press E next to it to ride again.",
      noRoom: "No room to park here. Find a clearer spot."
    }
  }
];

/** Every sheet, for the art loader */
export const rideableArt = rideables.flatMap((r) => [r.ride, r.parked]);

/** A rideable sitting somewhere in the town, with nobody on it. */
export interface Parked { def: Rideable; area: AreaId; x: number; y: number; dir: Facing }

const ROWS: Record<Facing, number> = { d: 0, l: 1, r: 2, u: 3 };
const snap = (v: number) => Math.round(v * S) / S;
type Ctx = CanvasRenderingContext2D;

/** The tiles a parked vehicle covers. */
export function footprint(v: Pick<Parked, "def" | "x" | "y">): Tile[] {
  const out: Tile[] = [];
  for (let j = 0; j < v.def.hitbox.h; j++) for (let i = 0; i < v.def.hitbox.w; i++) out.push([v.x + i, v.y + j]);
  return out;
}

/** Is this tile next to the vehicle, close enough to get on? */
export function isNear(v: Parked, x: number, y: number): boolean {
  return footprint(v).some(([fx, fy]) => Math.abs(fx - x) + Math.abs(fy - y) <= 1);
}

/** Does this tile belong to the vehicle (for taps)? Counts the tile above too, where its head pokes up. */
export function covers(v: Parked, x: number, y: number): boolean {
  return footprint(v).some(([fx, fy]) => fx === x && (fy === y || fy - 1 === y));
}

const STEPS: [Tile, Facing][] = [[[1, 0], "r"], [[-1, 0], "l"], [[0, 1], "d"], [[0, -1], "u"]];

/**
 * Can a vehicle be left with its top left on (x, y)? Returns the tile Jonathan steps off onto,
 * or null when the spot is no good: not clear ground, a doorway, the edge where the road
 * leaves the area, nowhere to stand beside it, or when it would wall off a door or the start.
 * `facing` is the way he was riding; he steps off backwards if he can.
 */
export function parkingSpot(area: Area, def: Rideable, x: number, y: number, facing: Facing): Tile | null {
  const tiles = footprint({ def, x, y });
  const edge = new Set(area.exits.flatMap((e) => e.rows.map((r) => `${e.side === "r" ? W - 1 : 0},${r}`)));
  if (tiles.some(([tx, ty]) => !area.walkable(tx, ty) || area.kind[ty][tx] === "door" || edge.has(`${tx},${ty}`))) return null;
  const back = STEPS.find(([, f]) => f === facing)!;
  const order = [[[-back[0][0], -back[0][1]], back[1]] as [Tile, Facing], ...STEPS.filter(([, f]) => f !== facing)];
  area.block(x, y, def.hitbox.w, def.hitbox.h);
  try {
    const cand: Tile[] = tiles.flatMap(([tx, ty]) => order.map(([d]): Tile => [tx + d[0], ty + d[1]]));
    const stand = cand.find(([sx, sy]) => area.walkable(sx, sy) && !tiles.some(([tx, ty]) => tx === sx && ty === sy) && !(sx < 0 || sx >= W));
    if (!stand) return null;
    const targets: Tile[] = [area.start, ...area.buildings.map((b) => b.door), ...area.landmarks.map((m) => m.spot)];
    const open = targets.every((t) => !area.walkable(t[0], t[1]) || area.findPath(stand, t) !== null);
    return open ? stand : null;
  } finally {
    area.unblock(x, y, def.hitbox.w, def.hitbox.h);
  }
}

/** Soft shadow under a vehicle. Seen from the side it is long and flat; seen from the front or back the bike is
 *  narrow and long the other way, so the shadow is a short, tall pad instead of a wide bar. Widths are per row, top to bottom. */
const SHADOW_SIDE = [20, 28, 28, 20];
const SHADOW_END = [8, 12, 14, 14, 14, 14, 12, 8];
function shadow(ctx: Ctx, cx: number, bottom: number, dir: Facing) {
  const rows = dir === "l" || dir === "r" ? SHADOW_SIDE : SHADOW_END;
  ctx.fillStyle = "rgba(0,0,0,.35)";
  rows.forEach((w, i) => ctx.fillRect(Math.round(cx - w / 2), bottom - rows.length + 1 + i, w, 1));
}

/** Draw one cell of a sheet, centred on cx and standing on `bottom`, at one sheet pixel per canvas pixel. */
function stamp(ctx: Ctx, img: HTMLImageElement, cols: number, col: number, dir: Facing, cx: number, bottom: number) {
  const cw = img.width / cols, ch = img.height / 4;
  const w = cw / S, h = ch / S;
  ctx.drawImage(img, col * cw, ROWS[dir] * ch, cw, ch, snap(cx - w / 2), snap(bottom - h), w, h);
}

/** The empty vehicle where it was left. */
export function drawParked(ctx: Ctx, img: HTMLImageElement | undefined, v: Parked) {
  const cx = (v.x + v.def.hitbox.w / 2) * T, bottom = (v.y + v.def.hitbox.h) * T - 1;
  shadow(ctx, cx, bottom, v.dir);
  if (img) stamp(ctx, img, 1, 0, v.dir, cx, bottom);
}

/** Jonathan on it. px, py is the tile he is on, as for drawMe. Also used to rub him out of the name plates. */
export function drawRider(ctx: Ctx, img: HTMLImageElement, def: Rideable, px: number, py: number, dir: Facing, now: number, moving: boolean, shadowToo = true) {
  const cx = px + T / 2, bottom = py + T - 1;
  if (shadowToo) shadow(ctx, cx, bottom, dir);
  stamp(ctx, img, def.frames, moving ? Math.floor(now / def.frameMs) % def.frames : 0, dir, cx, bottom);
}

/** A little key cap hovering over something: "E GET ON". It is tappable on a phone, so says TAP there. */
export function drawPrompt(ctx: Ctx, cx: number, bottom: number, label: string, key: string, now: number, still: boolean) {
  const hop = still ? 0 : Math.round(Math.sin(now / 260));
  ctx.save();
  ctx.font = "8px Silkscreen, monospace";
  ctx.textBaseline = "middle";
  const kw = Math.ceil(ctx.measureText(key).width) + 6, lw = Math.ceil(ctx.measureText(label).width);
  const w = kw + lw + 8, h = 13;
  const x = Math.round(cx - w / 2), y = Math.round(bottom - h) + hop;
  ctx.fillStyle = "rgba(13,16,32,.9)";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#ffd25e";
  ctx.fillRect(x + 2, y + 2, kw, h - 4);
  ctx.fillStyle = "#14182b";
  ctx.fillText(key, x + 5, y + h / 2 + 1);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(label, x + kw + 5, y + h / 2 + 1);
  ctx.restore();
}

/** Where the rideables start: parked, one entry per config. */
export function initialFleet(saved?: unknown): Parked[] {
  const keep = new Map<string, { area: AreaId; x: number; y: number; dir: Facing }>();
  if (saved && typeof saved === "object") {
    for (const [id, s] of Object.entries(saved as Record<string, any>)) {
      const def = rideables.find((r) => r.id === id);
      const a = areas[s?.area as AreaId];
      if (def && a && Number.isInteger(s.x) && Number.isInteger(s.y) && "udlr".includes(String(s.dir)) && String(s.dir).length === 1
        && footprint({ def, x: s.x, y: s.y }).every(([x, y]) => a.walkable(x, y))) keep.set(id, s);
    }
  }
  return rideables.map((def) => {
    const s = keep.get(def.id);
    return s ? { def, ...s } : { def, area: def.spawn.area, x: def.spawn.at[0], y: def.spawn.at[1], dir: def.spawn.dir };
  });
}
