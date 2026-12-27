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
  /** Where the exhaust comes out, per way it faces: an offset in canvas pixels from the middle of the bottom of its tile, and how the puffs drift (pixels a second) */
  exhaust: Record<Facing, { at: [number, number]; drift: [number, number] }>;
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
    frames: 6,
    parked: motoParked,
    stepMs: 110, /* walking is 130, so 18% faster */
    frameMs: 60,
    exhaust: {
      r: { at: [-15, -9], drift: [-9, -9] },
      l: { at: [15, -9], drift: [9, -9] },
      d: { at: [3, -21], drift: [0, -12] },
      u: { at: [-2, -2], drift: [0, 6] }
    },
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
const SHADOW_END = [6, 8, 10, 10, 10, 10, 8, 6];
function shadow(ctx: Ctx, cx: number, bottom: number, dir: Facing, shade: string) {
  const rows = dir === "l" || dir === "r" ? SHADOW_SIDE : SHADOW_END;
  ctx.fillStyle = shade;
  rows.forEach((w, i) => ctx.fillRect(Math.round(cx - w / 2), bottom - rows.length + 1 + i, w, 1));
}

/** How long a puff of exhaust lasts, and how often one comes out while the bike moves and while it idles */
const PUFF_MS = 160, PUFF_EVERY = 55, IDLE_EVERY = 420, MAX_PUFFS = 3;

/**
 * Puffs of exhaust. They stay where they were let go, so the bike leaves a little trail as it rides.
 * One of these lives with each town; it keeps its own list, so it is easy to test.
 */
export function makeExhaust() {
  let puffs: { x: number; y: number; vx: number; vy: number; born: number; idle: boolean }[] = [];
  let last = -1e9, n = 0;
  /* a steady little wobble, no randomness, so the puffs look the same every time */
  const wobble = () => { n++; return ((n * 7) % 5) - 2; };
  return {
    /** Maybe let go of a puff. cx, bottom is the middle of the bottom of the tile it is on. */
    emit(def: Rideable, cx: number, bottom: number, dir: Facing, now: number, moving: boolean) {
      if (now - last < (moving ? PUFF_EVERY : IDLE_EVERY)) return;
      last = now;
      const { at, drift } = def.exhaust[dir];
      puffs.push({ x: cx + at[0], y: bottom + at[1], vx: drift[0] + wobble(), vy: drift[1] + wobble() / 2, born: now, idle: !moving });
      if (puffs.length > MAX_PUFFS) puffs.shift();
    },
    draw(ctx: Ctx, now: number) {
      puffs = puffs.filter((p) => now - p.born < PUFF_MS);
      ctx.fillStyle = "#eef0f5";
      for (const p of puffs) {
        const t = (now - p.born) / PUFF_MS, s = (now - p.born) / 1000;
        const size = 4 + Math.floor(t * (p.idle ? 1.5 : 2.5));
        ctx.globalAlpha = (1 - t * 0.6) * (p.idle ? 0.6 : 0.9);
        const x = Math.round(p.x + p.vx * s - size / 2), y = Math.round(p.y + p.vy * s - size / 2);
        /* a little round blob: a square with its corners nibbled off */
        ctx.fillRect(x + 1, y, size - 2, 1);
        ctx.fillRect(x, y + 1, size, size - 2);
        ctx.fillRect(x + 1, y + size - 1, size - 2, 1);
      }
      ctx.globalAlpha = 1;
    },
    clear() { puffs = []; },
    count: () => puffs.length
  };
}

/** Draw one cell of a sheet, centred on cx and standing on `bottom`, at one sheet pixel per canvas pixel. */
function stamp(ctx: Ctx, img: HTMLImageElement, cols: number, col: number, dir: Facing, cx: number, bottom: number) {
  const cw = img.width / cols, ch = img.height / 4;
  const w = cw / S, h = ch / S;
  ctx.drawImage(img, col * cw, ROWS[dir] * ch, cw, ch, snap(cx - w / 2), snap(bottom - h), w, h);
}

/** The empty vehicle where it was left. `shade` is the shadow colour for this time of day, or false when there is no sun to cast one. */
export function drawParked(ctx: Ctx, img: HTMLImageElement | undefined, v: Parked, shade: string | false = "rgba(0,0,0,.35)") {
  const cx = (v.x + v.def.hitbox.w / 2) * T, bottom = (v.y + v.def.hitbox.h) * T - 1;
  if (shade) shadow(ctx, cx, bottom, v.dir, shade);
  if (img) stamp(ctx, img, 1, 0, v.dir, cx, bottom);
}

/** Jonathan on it. px, py is the tile he is on, as for drawMe. Also used to rub him out of the name plates. */
export function drawRider(ctx: Ctx, img: HTMLImageElement, def: Rideable, px: number, py: number, dir: Facing, now: number, moving: boolean, shade: string | false = "rgba(0,0,0,.35)") {
  const cx = px + T / 2, bottom = py + T - 1;
  if (shade) shadow(ctx, cx, bottom, dir, shade);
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
