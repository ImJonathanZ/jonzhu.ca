import type { Palette } from "./palette";
import { T, S, W, H, buildings, landmarks, tower, grid, trees, lamps, sign, flowers, type Building } from "./map";
import meSheet from "./sprites/me.png";
import treeArt from "./sprites/tree.png";
import lampArt from "./sprites/lamp.png";
import signArt from "./sprites/sign.png";

/** Deterministic pseudo random number in [0, 1), so the grass looks the same every visit. */
const rnd = (i: number) => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); };

type Ctx = CanvasRenderingContext2D;

/** The pixel art, keyed by its URL. Empty until the images load. */
export type Art = Map<string, HTMLImageElement>;

export function loadArt(): Promise<Art> {
  const urls = [...buildings.map((b) => b.art), ...landmarks.map((m) => m.art), tower.art, meSheet, treeArt, lampArt, signArt];
  return Promise.all(urls.map((u) => new Promise<[string, HTMLImageElement]>((ok, fail) => {
    const img = new Image();
    img.onload = () => ok([u, img]);
    img.onerror = fail;
    img.src = u;
  }))).then((pairs) => new Map(pairs));
}

/** Snap to the canvas's real pixels, so art never lands between two of them. */
const snap = (v: number) => Math.round(v * S) / S;

/** Draw an image at one real pixel per image pixel, centred on cx and standing on bottom. */
function stand(g: Ctx, img: HTMLImageElement, cx: number, bottom: number) {
  const w = img.width / S, h = img.height / S;
  g.drawImage(img, snap(cx - w / 2), snap(bottom - h), w, h);
}

/** Where a building's art starts at the top, in pixels. */
export function artTop(b: Building, art: Art): number {
  const img = art.get(b.art);
  return img ? (b.y + b.h) * T - img.height / S : b.y * T;
}

/** Everything that never moves, drawn once onto an offscreen canvas (already scaled by S). */
export function drawStatic(g: Ctx, C: Palette, art: Art) {
  const r = (c: string, x: number, y: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const { kind } = grid;
  r(C.grass, 0, 0, W * T, H * T);
  for (let i = 0; i < 520; i++) {
    const gx = Math.floor(rnd(i) * W * T), gy = 3 * T + Math.floor(rnd(i + 999) * (H - 3) * T);
    r(rnd(i + 7) > 0.5 ? C.grass2 : C.grass3, gx, gy, 2, 2);
  }
  /* sky, moon and the CN Tower peeking over the hedge */
  r(C.sky, 0, 0, W * T, 2 * T);
  r(C.sky2, 0, 2 * T - 6, W * T, 6);
  r(C.moonShade, 352, 6, 12, 12); r(C.moon, 352, 8, 12, 8); r(C.sky, 359, 5, 8, 9);
  const cn = art.get(tower.art);
  if (cn) stand(g, cn, tower.x, 3 * T + 2);
  /* hedge */
  for (let x = 0; x < W; x++) { r(C.hedge, x * T, 2 * T, T, T); r(C.hedge2, x * T + 2, 2 * T + 3, 5, 5); r(C.hedge2, x * T + 9, 2 * T + 7, 5, 5); }
  /* paths */
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = kind[y][x];
    if (k === "p" || k === "door") {
      r(C.path, x * T, y * T, T, T);
      if (rnd(x * 31 + y) > 0.55) r(C.path2, x * T + 3 + Math.floor(rnd(x + y * 7) * 8), y * T + 4 + Math.floor(rnd(x * 3 + y) * 8), 4, 3);
    }
  }
  /* path edges */
  for (let y = 3; y < H; y++) for (let x = 0; x < W; x++) {
    if (kind[y][x] !== "p") continue;
    const grassy = (k: string) => k === "g" || k === "tree" || k === "lamp" || k === "sign";
    if (y > 0 && grassy(kind[y - 1][x])) r(C.edge, x * T, y * T, T, 2);
    if (y < H - 1 && grassy(kind[y + 1][x])) r(C.edge, x * T, y * T + T - 2, T, 2);
    if (x > 0 && grassy(kind[y][x - 1])) r(C.edge, x * T, y * T, 2, T);
    if (x < W - 1 && grassy(kind[y][x + 1])) r(C.edge, x * T + T - 2, y * T, 2, T);
  }
  /* plaza where the two roads cross */
  r(C.path2, 13 * T + 8, 7 * T + 8, 3 * T, 3 * T);
  r(C.path, 13 * T + 10, 7 * T + 10, 3 * T - 4, 3 * T - 4);
  /* flowers */
  flowers.forEach(([fx, fy], n) => {
    const c = ["#d9a65c", "#c97b8a", "#9cc5a1", "#e9e4d4"][n % 4];
    r(c, fx * T + 4, fy * T + 5, 2, 2); r(c, fx * T + 10, fy * T + 9, 2, 2); r(c, fx * T + 6, fy * T + 11, 2, 2);
  });
  /* buildings, landmarks, trees and the sign, back to front */
  const things: [number, () => void][] = [];
  for (const b of [...buildings, ...landmarks]) {
    const img = art.get(b.art);
    if (img) things.push([(b.y + b.h) * T, () => stand(g, img, (b.x + b.w / 2) * T, (b.y + b.h) * T)]);
    else things.push([(b.y + b.h) * T, () => placeholder(r, b, C)]);
  }
  const tree = art.get(treeArt), lamp = art.get(lampArt), post = art.get(signArt);
  for (const [tx, ty] of trees) things.push([ty * T + T, () => {
    const px = tx * T, py = ty * T;
    if (tree) { stand(g, tree, px + T / 2, py + T); return; }
    r(C.shadow, px + 1, py + 12, 14, 4);
    r(C.trunk, px + 6, py + 10, 4, 6);
    r(C.tree, px + 1, py - 4, 14, 14);
    r(C.tree2, px + 3, py - 6, 9, 9);
  }]);
  for (const [tx, ty] of lamps) things.push([ty * T + T, () => {
    if (lamp) stand(g, lamp, tx * T + T / 2, ty * T + T);
  }]);
  things.push([sign[1] * T + T, () => {
    const sx = sign[0] * T, sy = sign[1] * T;
    if (post) { stand(g, post, sx + T / 2, sy + T); return; }
    r(C.trunk, sx + 7, sy + 6, 2, 10);
    r("#7a5b43", sx + 1, sy + 1, 14, 8);
  }]);
  things.sort((a, b) => a[0] - b[0]).forEach(([, draw]) => draw());
}

/** A plain block in the art's place, for the moment before the images arrive. */
function placeholder(r: (c: string, x: number, y: number, w: number, h: number) => void, b: { x: number; y: number; w: number; h: number }, C: Palette) {
  r(C.shadow, b.x * T + 4, (b.y + b.h) * T - 4, b.w * T - 8, 4);
  r(C.deep, b.x * T + 6, b.y * T + 8, b.w * T - 12, b.h * T - 12);
}

export interface Star { x: number; y: number; phase: number }

/* Stars stay out of the CN Tower's way. */
export const stars: Star[] = Array.from({ length: 46 }, (_, s) => ({
  x: Math.floor(rnd(s + 50) * W * T), y: 2 + Math.floor(rnd(s + 90) * 24), phase: rnd(s + 3) * 6.28
})).filter((st) => Math.abs(st.x - tower.x) > 22);

export interface FrameState {
  now: number;
  reduce: boolean;
  art: Art;
  /** Buildings that should glow: the hovered one and the one you're standing at */
  lit: (b: Building) => boolean;
}

/** Animated parts: twinkling stars, name plates, door arrows and lamps. */
export function drawLights(ctx: Ctx, C: Palette, { now, reduce, art, lit }: FrameState) {
  if (C.showStars) for (const st of stars) {
    const a = reduce ? 0.7 : 0.45 + 0.45 * Math.sin(now / 700 + st.phase);
    ctx.fillStyle = `rgba(${C.star},${a.toFixed(2)})`;
    ctx.fillRect(st.x, st.y, 1, 1);
  }
  lamps.forEach(([tx, ty], i) => {
    const lx = tx * T, ly = ty * T;
    const f = reduce ? 0.2 : 0.17 + 0.04 * Math.sin(now / 300 + i);
    const gr = ctx.createRadialGradient(lx + 8, ly - 2, 1, lx + 8, ly - 2, 26);
    gr.addColorStop(0, `${C.glow}${f.toFixed(2)})`); gr.addColorStop(1, `${C.glow}0)`);
    ctx.fillStyle = gr; ctx.fillRect(lx - 20, ly - 24, 56, 56);
  });
  for (const b of buildings) {
    const on = lit(b);
    if (on) {
      /* warm light spilling out of the door */
      const dx = b.door[0] * T + 8, dy = b.door[1] * T + 12;
      const gr = ctx.createRadialGradient(dx, dy, 2, dx, dy, 30);
      gr.addColorStop(0, `${C.glow}0.35)`); gr.addColorStop(1, `${C.glow}0)`);
      ctx.fillStyle = gr; ctx.fillRect(dx - 30, dy - 30, 60, 60);
    }
    /* name plate, just above the art */
    ctx.font = "8px Silkscreen, monospace";
    const tw = Math.ceil(ctx.measureText(b.name).width) + 8;
    const nx = Math.round(b.x * T + (b.w * T - tw) / 2), ny = Math.max(34, Math.round(artTop(b, art)) - 6);
    ctx.fillStyle = on ? C.gold : C.deep; ctx.fillRect(nx, ny, tw, 11);
    ctx.fillStyle = on ? "#14182b" : C.ink; ctx.fillText(b.name, nx + 4, ny + 8);
    if (on) {
      /* bouncing arrow under the door */
      const ax = b.door[0] * T + 5, ay = b.door[1] * T + 18 + (reduce ? 0 : Math.round(Math.sin(now / 160)));
      ctx.fillStyle = C.gold;
      ctx.fillRect(ax + 2, ay, 2, 2); ctx.fillRect(ax + 1, ay + 2, 4, 2); ctx.fillRect(ax, ay + 4, 6, 2);
    }
  }
}

export type Facing = "u" | "d" | "l" | "r";

/** Rows of the sprite sheet, one per direction, each a walk cycle of FRAMES frames. */
const ROWS: Record<Facing, number> = { d: 0, l: 1, r: 2, u: 3 };
export const FRAMES = 4;

/** A small eighth note with a dark outline, so it reads against the night sky. */
function note(ctx: Ctx, x: number, y: number, a: number, c: string) {
  const u = 1 / S;
  const shape = (o: number) => {
    ctx.fillRect(x + 3 * u - o, y - o, u + 2 * o, 5 * u + 2 * o);
    ctx.fillRect(x + 4 * u - o, y - o, 2 * u + 2 * o, u + 2 * o);
    ctx.fillRect(x + 5 * u - o, y + u - o, u + 2 * o, u + 2 * o);
    ctx.fillRect(x - o, y + 4 * u - o, 4 * u + 2 * o, 2 * u + 2 * o);
    ctx.fillRect(x + u - o, y + 3 * u - o, 2 * u + 2 * o, 4 * u + 2 * o);
  };
  ctx.globalAlpha = a;
  ctx.fillStyle = "#0d1020"; shape(u);
  ctx.fillStyle = c; shape(0);
  ctx.globalAlpha = 1;
}

/** Little music notes floating up out of the headphones. */
function drawNotes(ctx: Ctx, C: Palette, cx: number, top: number, now: number) {
  const LIFE = 2100;
  for (let i = 0; i < 3; i++) {
    const t = ((now + i * (LIFE / 3)) % LIFE) / LIFE;
    const side = i % 2 ? 1 : -1;
    const x = cx + side * (6 + t * 4) + Math.sin(t * 6 + i) * 1.5;
    const y = top + 2 - t * 18;
    const a = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85;
    note(ctx, snap(x), snap(y), Math.max(0, a), i === 1 ? C.ink : C.gold);
  }
}

/**
 * Jonathan: grey hoodie, black cargos, glasses, headphones. px, py is the tile he
 * stands on; the sprite is taller than a tile, so his head pokes into the tile above.
 */
export function drawMe(ctx: Ctx, C: Palette, art: Art, px: number, py: number, dir: Facing, frame: number, now: number, reduce: boolean) {
  const img = art.get(meSheet);
  const cx = px + T / 2, feet = py + T - 1;
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.fillRect(px + 3, feet - 2, 10, 3);
  if (!img) { ctx.fillStyle = "#8d8f99"; ctx.fillRect(px + 4, py - 4, 8, T + 2); return; }
  const cw = img.width / FRAMES, ch = img.height / 4;
  const w = cw / S, h = ch / S;
  ctx.drawImage(img, frame * cw, ROWS[dir] * ch, cw, ch, snap(cx - w / 2), snap(feet - h), w, h);
  if (!reduce) drawNotes(ctx, C, cx, feet - h, now);
}
