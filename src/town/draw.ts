import type { Palette } from "./palette";
import { T, W, H, buildings, grid, trees, lamps, sign, flowers, windowsOf, type Building } from "./map";

/** Deterministic pseudo random number in [0, 1), so the grass looks the same every visit. */
const rnd = (i: number) => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); };

type Ctx = CanvasRenderingContext2D;

/** Everything that never moves, drawn once onto an offscreen canvas. */
export function drawStatic(g: Ctx, C: Palette) {
  const r = (c: string, x: number, y: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const { kind } = grid;
  r(C.grass, 0, 0, W * T, H * T);
  for (let i = 0; i < 520; i++) {
    const gx = Math.floor(rnd(i) * W * T), gy = 3 * T + Math.floor(rnd(i + 999) * (H - 3) * T);
    r(rnd(i + 7) > 0.5 ? C.grass2 : C.grass3, gx, gy, 2, 2);
  }
  /* sky and moon */
  r(C.sky, 0, 0, W * T, 2 * T);
  r(C.sky2, 0, 2 * T - 6, W * T, 6);
  r(C.moonShade, 318, 6, 12, 12); r(C.moon, 318, 8, 12, 8); r(C.sky, 325, 5, 8, 9);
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
    if (y > 0 && kind[y - 1][x] === "g") r(C.edge, x * T, y * T, T, 2);
    if (y < H - 1 && kind[y + 1][x] === "g") r(C.edge, x * T, y * T + T - 2, T, 2);
    if (x > 0 && kind[y][x - 1] === "g") r(C.edge, x * T, y * T, 2, T);
    if (x < W - 1 && kind[y][x + 1] === "g") r(C.edge, x * T + T - 2, y * T, 2, T);
  }
  /* plaza */
  r(C.path2, 13 * T + 8, 9 * T + 8, 3 * T, 3 * T);
  r(C.path, 13 * T + 10, 9 * T + 10, 3 * T - 4, 3 * T - 4);
  /* flowers */
  flowers.forEach(([fx, fy], n) => {
    const c = ["#d9a65c", "#c97b8a", "#9cc5a1", "#e9e4d4"][n % 4];
    r(c, fx * T + 4, fy * T + 5, 2, 2); r(c, fx * T + 10, fy * T + 9, 2, 2); r(c, fx * T + 6, fy * T + 11, 2, 2);
  });
  buildings.forEach((b) => drawBuilding(r, b, C));
  for (const [tx, ty] of trees) {
    const px = tx * T, py = ty * T;
    r(C.shadow, px + 2, py + 12, 13, 4);
    r(C.trunk, px + 6, py + 10, 4, 6);
    r(C.tree, px + 1, py - 4, 14, 14);
    r(C.tree2, px + 3, py - 6, 9, 9);
    r(C.tree, px + 4, py + 7, 8, 4);
    r(C.treeLight, px + 5, py - 4, 3, 3);
  }
  /* sign post */
  const sx = sign[0] * T, sy = sign[1] * T;
  r(C.trunk, sx + 7, sy + 6, 2, 10);
  r("#7a5b43", sx + 1, sy + 1, 14, 8); r("#8d6b4f", sx + 2, sy + 2, 12, 2);
  r(C.ink, sx + 4, sy + 5, 8, 1);
}

function drawBuilding(r: (c: string, x: number, y: number, w: number, h: number) => void, b: Building, C: Palette) {
  const px = b.x * T, py = b.y * T, pw = b.w * T, ph = b.h * T;
  r(C.shadow, px + 4, py + ph - 2, pw, 6);
  /* walls */
  r(b.wall, px, py + T, pw, ph - T);
  for (let row = py + T + 3; row < py + ph; row += 6) r(b.wall2, px, row, pw, 1);
  /* roof with overhang */
  r(b.roof, px - 3, py - 4, pw + 6, T + 6);
  r(b.roof2, px - 3, py - 4, pw + 6, 3);
  for (let sx = px; sx < px + pw; sx += 8) r(b.roof2, sx, py + 3, 4, 2);
  r(C.deep, px - 3, py + T + 1, pw + 6, 2);
  /* door */
  const dx = b.door[0] * T, dy = b.door[1] * T;
  r("#2a1c14", dx + 3, dy + 3, 10, 13); r(C.gold, dx + 10, dy + 9, 2, 2);
  /* window frames; the glass is lit every frame */
  for (const [wx, wy] of windowsOf(b)) r(C.deep, wx - 1, wy - 1, 12, 10);
}

export interface Star { x: number; y: number; phase: number }

export const stars: Star[] = Array.from({ length: 46 }, (_, s) => ({
  x: Math.floor(rnd(s + 50) * W * T), y: 2 + Math.floor(rnd(s + 90) * 24), phase: rnd(s + 3) * 6.28
}));

export interface FrameState {
  now: number;
  reduce: boolean;
  /** Buildings that should glow: the hovered one and the one you're standing at */
  lit: (b: Building) => boolean;
}

/** Animated parts: twinkling stars, window light, name plates, door arrows and lamps. */
export function drawLights(ctx: Ctx, C: Palette, { now, reduce, lit }: FrameState) {
  if (C.showStars) for (const st of stars) {
    const a = reduce ? 0.7 : 0.45 + 0.45 * Math.sin(now / 700 + st.phase);
    ctx.fillStyle = `rgba(${C.star},${a.toFixed(2)})`;
    ctx.fillRect(st.x, st.y, 1, 1);
  }
  buildings.forEach((b, n) => {
    const on = lit(b);
    windowsOf(b).forEach(([wx, wy], i) => {
      const f = reduce ? 1 : 0.85 + 0.15 * Math.sin(now / 400 + n * 2 + i);
      ctx.fillStyle = on ? C.windowLit : `${C.glow}${f.toFixed(2)})`;
      ctx.fillRect(wx, wy, 10, 8);
      ctx.fillStyle = "rgba(13,16,32,.55)"; ctx.fillRect(wx + 4, wy, 1, 8); ctx.fillRect(wx, wy + 3, 10, 1);
    });
    /* name plate */
    ctx.font = "8px Silkscreen, monospace";
    const tw = Math.ceil(ctx.measureText(b.name).width) + 8;
    const nx = Math.round(b.x * T + (b.w * T - tw) / 2), ny = b.y * T - 2;
    ctx.fillStyle = on ? C.gold : C.deep; ctx.fillRect(nx, ny, tw, 11);
    ctx.fillStyle = on ? "#14182b" : C.ink; ctx.fillText(b.name, nx + 4, ny + 8);
    if (on) {
      /* bouncing arrow under the door */
      const ax = b.door[0] * T + 5, ay = b.door[1] * T + 18 + (reduce ? 0 : Math.round(Math.sin(now / 160)));
      ctx.fillStyle = C.gold;
      ctx.fillRect(ax + 2, ay, 2, 2); ctx.fillRect(ax + 1, ay + 2, 4, 2); ctx.fillRect(ax, ay + 4, 6, 2);
    }
  });
  lamps.forEach(([tx, ty], i) => {
    const lx = tx * T, ly = ty * T;
    const f = reduce ? 0.2 : 0.17 + 0.04 * Math.sin(now / 300 + i);
    const gr = ctx.createRadialGradient(lx + 8, ly + 2, 1, lx + 8, ly + 2, 26);
    gr.addColorStop(0, `${C.glow}${f.toFixed(2)})`); gr.addColorStop(1, `${C.glow}0)`);
    ctx.fillStyle = gr; ctx.fillRect(lx - 20, ly - 24, 56, 56);
    ctx.fillStyle = "#2b2f40"; ctx.fillRect(lx + 7, ly + 2, 2, 14); ctx.fillRect(lx + 5, ly + 14, 6, 2);
    ctx.fillStyle = C.windowLit; ctx.fillRect(lx + 5, ly - 3, 6, 5);
    ctx.fillStyle = "#2b2f40"; ctx.fillRect(lx + 4, ly - 4, 8, 1);
  });
}

export type Facing = "u" | "d" | "l" | "r";

/** Jonathan's sprite (with headphones), 16 x 16, two step walk cycle. */
export function drawMe(ctx: Ctx, C: Palette, px: number, py: number, dir: Facing, moving: boolean, frame: number) {
  const p = (c: string, x: number, y: number, w: number, h: number) => { ctx.fillStyle = c; ctx.fillRect(px + x, py + y, w, h); };
  const skin = "#e2b98f", hair = "#1b1715", shirt = "#9cc5a1", shirt2 = "#7aa582", pants = "#3b4458", shoe = "#151826";
  p("rgba(0,0,0,.35)", 3, 14, 10, 3);
  const bob = frame ? 1 : 0;
  /* legs */
  if (moving) {
    p(pants, 5, 11, 2, 3 + (frame ? 0 : 1)); p(pants, 9, 11, 2, 3 + (frame ? 1 : 0));
    p(shoe, 5, 13 + (frame ? 0 : 1), 2, 2); p(shoe, 9, 13 + (frame ? 1 : 0), 2, 2);
  } else { p(pants, 5, 11, 2, 3); p(pants, 9, 11, 2, 3); p(shoe, 5, 14, 2, 1); p(shoe, 9, 14, 2, 1); }
  /* body */
  p(shirt, 4, 7 - bob, 8, 5); p(shirt2, 4, 10 - bob, 8, 1);
  p(skin, 3, 8 - bob, 1, 3); p(skin, 12, 8 - bob, 1, 3);
  /* head */
  p(skin, 4, 1 - bob, 8, 6);
  p(hair, 4, 0 - bob, 8, 2);
  if (dir === "u") p(hair, 4, 1 - bob, 8, 5);
  else if (dir === "l") { p(hair, 8, 1 - bob, 4, 3); p("#151826", 5, 3 - bob, 1, 1); }
  else if (dir === "r") { p(hair, 4, 1 - bob, 4, 3); p("#151826", 10, 3 - bob, 1, 1); }
  else { p(hair, 4, 1 - bob, 8, 1); p("#151826", 6, 3 - bob, 1, 1); p("#151826", 9, 3 - bob, 1, 1); }
  /* headphones */
  p(C.gold, 3, 2 - bob, 1, 3); p(C.gold, 12, 2 - bob, 1, 3); p("#a0763a", 4, -1 - bob, 8, 1);
}
