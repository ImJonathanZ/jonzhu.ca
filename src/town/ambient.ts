/*
 * The scenery's animations: trees swaying, petals and leaves falling, water, steam,
 * smoke, a duck, a butterfly, a bird, the dog's tail and the drifting clouds.
 * They always play, unless townConfig.animateScenery is off or the visitor asks for
 * reduced motion.
 *
 * Points are in the sprite's own pixels (one real canvas pixel each), counted from its
 * top left corner, so they stay put if the thing moves on the map.
 */
import type { Palette } from "./palette";
import { S, T, W, type Area } from "./map";
import { DOG_TAIL, SWAY, drawClouds, type Art } from "./draw";
import { drawCourtMoving, multiplied } from "./court";
import treeArt from "./sprites/tree.png";
import cherryArt from "./sprites/cherry.png";
import mapleArt from "./sprites/maple.png";
import dogArt from "./sprites/dog.png";
import classArt from "./sprites/class.png";
import hotdogArt from "./sprites/hotdog.png";
import pondArt from "./sprites/pond.png";
import fountainArt from "./sprites/fountain.png";
import picnicArt from "./sprites/picnic.png";
import bikeArt from "./sprites/bike.png";
import foodArt from "./sprites/food.png";
import gymArt from "./sprites/gym.png";

type Ctx = CanvasRenderingContext2D;
type Pic = HTMLImageElement | HTMLCanvasElement;
const u = 1 / S;
const snap = (v: number) => Math.round(v * S) / S;
const rnd = (i: number) => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); };
/** 0 to 1 over and over, every `ms`, starting `shift` of the way in */
const loop = (now: number, ms: number, shift = 0) => (now / ms + shift) % 1;

/* The background is tinted for the hour once. Things drawn every frame need the same light. */
const lit = new Map<string, Pic>();
function inLight(C: Palette, img: HTMLImageElement): Pic {
  if (!C.tint && !C.lift) return img;
  const key = `${C.tint}|${C.lift}|${img.src}`;
  let out = lit.get(key);
  if (!out) {
    const c = C.tint ? multiplied(img, C.tint) : multiplied(img, "#ffffff");
    if (C.lift) {
      const g = c.getContext("2d")!;
      g.globalCompositeOperation = "screen"; g.fillStyle = C.lift; g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = "destination-in"; g.drawImage(img, 0, 0);
    }
    lit.set(key, (out = c));
  }
  return out;
}

/** The ball and banner on the court. They go on top of the court's front layer. */
export function drawAmbientFront(ctx: Ctx, C: Palette, art: Art, area: Area, now: number) {
  if (area.court) drawCourtMoving(ctx, art, (img) => inLight(C, img), now, C.winter);
}

/** A square of art pixels. */
function dot(ctx: Ctx, x: number, y: number, c: string, a = 1, w = 1, h = w) {
  ctx.globalAlpha = Math.max(0, Math.min(1, a));
  ctx.fillStyle = c;
  ctx.fillRect(snap(x), snap(y), w * u, h * u);
  ctx.globalAlpha = 1;
}

/** A picture swaying in the breeze: the top moves, the foot stays planted. */
function sway(ctx: Ctx, img: Pic, x: number, y: number, amp: number, now: number, phase: number) {
  const step = 4, root = img.height * 0.75;
  const lean = Math.sin(now / 900 + phase) * 0.7 + Math.sin(now / 370 + phase * 2) * 0.3;
  for (let sy = 0; sy < img.height; sy += step) {
    const h = Math.min(step, img.height - sy);
    const dx = Math.round(lean * amp * Math.max(0, (root - sy) / root));
    ctx.drawImage(img, 0, sy, img.width, h, x + dx * u, y + sy * u, img.width * u, h * u);
  }
}

/** Petals or leaves letting go of a tree and fluttering to the ground. */
function fall(ctx: Ctx, x: number, y: number, w: number, h: number, colours: string[], count: number, now: number, seed: number) {
  for (let i = 0; i < count; i++) {
    const t = loop(now, 4200 + rnd(seed + i) * 2000, rnd(seed + i + 9));
    const px = x + (8 + rnd(seed + i + 3) * (w - 16)) * u + (Math.sin(t * 11 + i) * 4 + t * 10) * u;
    const py = y + (h * 0.35 + t * h * 0.68) * u;
    const flat = Math.sin(t * 23 + i) > 0;
    dot(ctx, px, py, colours[i % colours.length], t < 0.1 ? t * 10 : (1 - t) * 3, flat ? 3 : 2, flat ? 2 : 3);
  }
}

/** Puffs rising, growing and fading: steam and chimney smoke. */
function puffs(ctx: Ctx, x: number, y: number, colour: string, rise: number, strength: number, now: number, seed: number) {
  for (let i = 0; i < 5; i++) {
    const t = loop(now, 2600, i / 5 + rnd(seed));
    const size = 2 + Math.floor(t * 4);
    const px = x + (Math.sin(t * 6 + i + seed) * 3 + t * 6 - size / 2) * u;
    dot(ctx, px, y - t * rise * u, colour, (t < 0.15 ? t / 0.15 : 1 - t) * strength, size);
  }
}

function duck(ctx: Ctx, x: number, y: number, left: boolean, bob: number) {
  /* drawn facing right, then mirrored */
  const p = (px: number, py: number, w: number, h: number, c: string) =>
    dot(ctx, x + (left ? 14 - px - w : px) * u, y + (py + bob) * u, c, 1, w, h);
  p(0, 4, 11, 6, "#0d1020"); p(7, 0, 7, 7, "#0d1020");
  p(1, 5, 9, 4, "#f4efe0"); p(0, 3, 2, 2, "#f4efe0"); p(3, 6, 5, 2, "#cfc7b0");
  p(8, 1, 5, 5, "#f4efe0"); p(11, 2, 1, 1, "#0d1020"); p(13, 3, 3, 2, "#e8892f");
}

function butterfly(ctx: Ctx, x: number, y: number, flap: boolean) {
  const wing = flap ? 3 : 1;
  dot(ctx, x - wing * u, y, "#0d1020", 0.6, wing + 1, 5);
  dot(ctx, x + u, y, "#0d1020", 0.6, wing + 1, 5);
  dot(ctx, x - wing * u, y, "#f2b63c", 1, wing, 4);
  dot(ctx, x + 2 * u, y, "#f2b63c", 1, wing, 4);
  dot(ctx, x, y + u, "#3a2418", 1, 2, 4);
}

function bird(ctx: Ctx, x: number, y: number, peck: boolean) {
  const p = (px: number, py: number, w: number, h: number, c: string) => dot(ctx, x + px * u, y + py * u, c, 1, w, h);
  const head = peck ? 3 : 0;
  /* a soft brown outline, rounded at the corners, then the colours inside it */
  p(2, 2, 6, 6, "#3a2418"); p(1, 3, 8, 4, "#3a2418"); p(6, head, 4, 5, "#3a2418"); p(5, head + 1, 6, 3, "#3a2418");
  p(2, 3, 6, 4, "#a9713f"); p(3, 6, 4, 1, "#e6d3b0"); p(3, 4, 4, 2, "#7a4c2c");
  p(0, 2, 2, 2, "#5c3820"); p(1, 3, 2, 2, "#5c3820");
  p(6, head + 1, 4, 3, "#c08850"); p(8, head + 2, 1, 1, "#0d1020"); p(10, head + 2, 2, 1, "#e8a02f");
  p(4, 8, 1, 2, "#e8a02f"); p(6, 8, 1, 2, "#e8a02f");
}

/** What each sprite does. x, y is its top left corner on the map. */
const MOVES: Record<string, (ctx: Ctx, C: Palette, img: Pic, x: number, y: number, now: number) => unknown> = {
  [cherryArt]: (ctx, C, img, x, y, now) => C.winter || fall(ctx, x, y, img.width, img.height, ["#f6b9cf", "#ffe0ea", "#e8819f"], 8, now, 11),
  [mapleArt]: (ctx, C, img, x, y, now) => C.winter || fall(ctx, x, y, img.width, img.height, ["#e2492f", "#f08a2a", "#b72c2a"], 7, now, 41),

  [fountainArt]: (ctx, C, _img, x, y, now) => {
    if (C.winter) return; /* frozen solid */
    /* bright water running down the three falls */
    for (const [ax, i] of [[35, 0], [49, 1], [63, 2]]) {
      for (let k = 0; k < 4; k++) {
        const t = loop(now, 700, k / 4 + i * 0.17);
        dot(ctx, x + (ax + (k % 2)) * u, y + (30 + t * 24) * u, "#e4f8ff", 0.95 - t * 0.3, 1, 4);
      }
      /* splash where it lands */
      for (let k = 0; k < 4; k++) {
        const t = loop(now, 600, k / 4 + i * 0.31), side = k % 2 ? 1 : -1;
        dot(ctx, x + (ax + side * (1 + t * 7)) * u, y + (57 - Math.sin(t * Math.PI) * 5) * u, "#e4f8ff", 1 - t, 2);
      }
    }
    /* drops thrown up by the spout */
    for (let k = 0; k < 6; k++) {
      const t = loop(now, 900, k / 6), side = k % 2 ? 1 : -1;
      dot(ctx, x + (49 + side * t * 14) * u, y + (5 - Math.sin(t * Math.PI) * 8 + t * t * 18) * u, "#bfeaff", 1 - t * 0.6, 2);
    }
    /* glints on the basin */
    [[26, 52], [72, 50], [40, 64], [60, 65], [22, 60]].forEach(([gx, gy], i) => {
      const a = Math.sin(now / 350 + i * 1.9);
      if (a > 0.3) dot(ctx, x + gx * u, y + gy * u, "#ffffff", a, 3, 1);
    });
  },

  [pondArt]: (ctx, C, _img, x, y, now) => {
    if (C.winter) return; /* frozen over, and the duck has gone south */
    /* rings spreading where something broke the surface */
    for (const [rx, ry, shift] of [[72, 56, 0], [38, 34, 0.45], [58, 30, 0.75]]) {
      const t = loop(now, 3200, shift), r = 2 + t * 9;
      for (let k = 0; k < 20; k++) {
        const a = (k / 20) * Math.PI * 2;
        dot(ctx, x + (rx + Math.cos(a) * r) * u, y + (ry + Math.sin(a) * r * 0.45) * u, "#a8dcf0", (1 - t) * 0.8);
      }
    }
    /* a duck paddling round the open water */
    const a = now / 2600;
    const dx = x + (55 + Math.cos(a) * 13) * u, dy = y + (38 + Math.sin(a) * 9) * u;
    dot(ctx, dx - 2 * u, dy + 10 * u, "#a8dcf0", 0.7, 18, 1);
    duck(ctx, snap(dx), snap(dy), Math.sin(a) > 0, Math.floor(now / 400) % 2);
    if (C.showStars && Math.sin(now / 800) > 0) dot(ctx, x + 45 * u, y + 46 * u, "#efe6c8", 0.8, 2, 1);
  },

  [hotdogArt]: (ctx, _C, _img, x, y, now) => {
    puffs(ctx, x + 27 * u, y + 50 * u, "#ffffff", 34, 0.95, now, 3);
    puffs(ctx, x + 38 * u, y + 51 * u, "#ffffff", 28, 0.9, now, 8);
  },

  [picnicArt]: (ctx, C, _img, x, y, now) => {
    if (C.winter) return; /* no butterflies */
    const bx = x + (28 + Math.sin(now / 900) * 14 + Math.sin(now / 370) * 4) * u;
    const by = y + (36 + Math.sin(now / 610) * 7 + Math.sin(now / 230) * 2) * u;
    butterfly(ctx, snap(bx), snap(by), Math.floor(now / 110) % 2 === 0);
  },

  [bikeArt]: (ctx, _C, _img, x, y, now) => {
    /* a sparrow on the rail, hopping along and pecking */
    const t = loop(now, 7000);
    const along = t < 0.45 ? 0 : t < 0.5 ? (t - 0.45) / 0.05 : t < 0.95 ? 1 : 1 - (t - 0.95) / 0.05;
    const hop = along > 0 && along < 1 ? Math.sin(along * Math.PI) * 6 : 0;
    const peck = hop === 0 && Math.floor(now / 260) % 7 < 2;
    bird(ctx, snap(x + (4 + along * 24) * u), snap(y + (14 - hop) * u), peck);
  },

  [classArt]: (ctx, _C, _img, x, y, now) => {
    /* chalk tracing the line chart, and the laptop working away */
    const pts = [[63, 40], [69, 34], [74, 37], [81, 30]];
    const t = loop(now, 3000) * 3.6;
    for (let k = 0; k < 4; k++) {
      const s = t - k * 0.09, i = Math.floor(s);
      if (s < 0 || i >= 3) continue;
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1], f = s - i;
      dot(ctx, x + (ax + (bx - ax) * f) * u, y + (ay + (by - ay) * f) * u, "#fff6b0", 1 - k * 0.25, k ? 2 : 3);
    }
    const line = Math.floor(now / 240);
    for (let r = 0; r < 3; r++) {
      dot(ctx, x + 31 * u, y + (66 + r * 2) * u, "#eaf6ff", 0.85, 2 + ((line + r) * 5) % 6, 1);
    }
  },

  [dogArt]: (ctx, _C, img, x, y, now) => {
    /* wags in bursts */
    const wag = loop(now, 3400) < 0.65 && Math.floor(now / 130) % 2 ? -2 : 0;
    const { x: tx, y: ty, w, h } = DOG_TAIL;
    ctx.drawImage(img, tx, ty, w, h, x + tx * u, y + (ty + wag) * u, w * u, h * u);
  },

  [foodArt]: (ctx, C, _img, x, y, now) => {
    puffs(ctx, x + 154 * u, y + 138 * u, "#f4f1ea", 16, 0.8, now, 5);
    puffs(ctx, x + 172 * u, y + 142 * u, "#f4f1ea", 18, 0.8, now, 12);
    puffs(ctx, x + 212 * u, y + 8 * u, "#d8d8e0", 30, 0.55, now, 21);
    /* the lanterns breathe */
    [37, 63, 93, 162, 192, 218].forEach((lx, i) => {
      const a = (C.lightsOff ? 0.1 : 0.28) * (0.7 + 0.3 * Math.sin(now / 420 + i * 1.7));
      const cx = x + lx * u, cy = y + 100 * u;
      const gr = ctx.createRadialGradient(cx, cy, 1, cx, cy, 9);
      gr.addColorStop(0, `rgba(255,150,80,${a.toFixed(2)})`); gr.addColorStop(1, "rgba(255,150,80,0)");
      ctx.fillStyle = gr; ctx.fillRect(cx - 9, cy - 9, 18, 18);
    });
  },

  [gymArt]: (ctx, _C, _img, x, y, now) => puffs(ctx, x + 339 * u, y + 16 * u, "#d8d8e0", 30, 0.55, now, 33)
};

/** Everything that moves in an area, drawn over the still background and behind Jonathan. */
export function drawAmbient(ctx: Ctx, C: Palette, art: Art, area: Area, now: number) {
  /* clouds drift east and come back round */
  if (C.clouds) {
    const off = snap((now / 420) % (W * T));
    const rect = (c: string, x: number, y: number, w: number, h: number) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    ctx.save();
    ctx.translate(off, 0); drawClouds(rect, C);
    ctx.translate(-W * T, 0); drawClouds(rect, C);
    ctx.restore();
  }

  const things: { url: string; cx: number; base: number }[] = [
    ...(area.decor ?? []).map((d) => ({ url: d.art, cx: (d.x + d.w / 2) * T, base: (d.y + d.h) * T })),
    ...area.landmarks.flatMap((m) => (m.art ? [{ url: m.art, cx: (m.x + m.w / 2) * T, base: (m.y + m.h) * T + 1 }] : []))
  ];
  /* the small round trees sway too */
  const tree = art.get(treeArt);
  if (tree) area.trees.forEach(([tx, ty]) => {
    sway(ctx, inLight(C, tree), snap(tx * T + T / 2 - tree.width / S / 2), snap(ty * T + T - tree.height / S), 1.5, now, tx * 1.3 + ty);
  });
  things.sort((a, b) => a.base - b.base).forEach(({ url, cx, base }, i) => {
    const raw = art.get(url);
    if (!raw) return;
    const img = inLight(C, raw);
    const x = snap(cx - img.width / S / 2), y = snap(base - img.height / S);
    if (SWAY[url]) sway(ctx, img, x, y, SWAY[url], now, i * 1.7);
    MOVES[url]?.(ctx, C, img, x, y, now);
  });
}
