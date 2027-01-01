import { rideableArt } from "./rideables";
import type { Palette } from "./palette";
import { T, S, W, H, areas, buildings, tower, type Area, type Building, type Landmark } from "./map";
import { fullCamera, type Camera } from "./camera";
import { drawFx, note } from "./fx";
import { drawStage, type StageLook } from "./stage";
import { winterArt } from "./winterArt";
import { courtArt, drawCourtFront, drawCourtGround, multiplied } from "./court";
import meSheet from "./sprites/me.png";
import treeArt from "./sprites/tree.png";
import lampArt from "./sprites/lamp.png";
import signArt from "./sprites/sign.png";
import grassArt from "./sprites/grass.png";
import pathArt from "./sprites/path.png";
import libraryArt from "./sprites/library.png";
import workshopArt from "./sprites/workshop.png";
import postArt from "./sprites/post.png";
import musicArt from "./sprites/music.png";
import gymArt from "./sprites/gym.png";
import libraryDayArt from "./sprites/library-day.png";
import workshopDayArt from "./sprites/workshop-day.png";
import postDayArt from "./sprites/post-day.png";
import musicDayArt from "./sprites/music-day.png";
import gymDayArt from "./sprites/gym-day.png";
import foodArt from "./sprites/food.png";
import foodDayArt from "./sprites/food-day.png";
import lampDayArt from "./sprites/lamp-day.png";
import cherryArt from "./sprites/cherry.png";
import mapleArt from "./sprites/maple.png";
import pineArt from "./sprites/pine.png";
import dogArt from "./sprites/dog.png";


/** Daytime versions, with dark glass instead of lit windows (made by scripts/make-day-sprites.py). */
const dayArt: Record<string, string> = {
  [libraryArt]: libraryDayArt, [workshopArt]: workshopDayArt, [postArt]: postDayArt,
  [musicArt]: musicDayArt, [gymArt]: gymDayArt, [foodArt]: foodDayArt, [lampArt]: lampDayArt
};

/** Decor that is drawn every frame, swaying, instead of being part of the still background.
    The number is how far the top moves, in art pixels. */
export const SWAY: Record<string, number> = { [cherryArt]: 2, [mapleArt]: 2, [pineArt]: 1.5 };

/** The part of the dog's sprite that wags: left, top, width, height. */
export const DOG_TAIL = { art: dogArt, x: 43, y: 33, w: 8, h: 9 };

/** Deterministic pseudo random number in [0, 1), so the grass looks the same every visit. */
const rnd = (i: number) => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); };

type Ctx = CanvasRenderingContext2D;

/** The pixel art, keyed by its URL. Empty until the images load. */
export type Art = Map<string, HTMLImageElement>;

/** In winter each picture is swapped for its snowy one, under the same key. */
export function loadArt(winter = false): Promise<Art> {
  const marks = Object.values(areas).flatMap((a) => a.landmarks.flatMap((m) => (m.art ? [m.art] : [])));
  const decor = Object.values(areas).flatMap((a) => (a.decor ?? []).map((d) => d.art));
  const urls = [...decor, ...buildings.map((b) => b.art), ...marks, ...courtArt, tower.art, meSheet, ...rideableArt, treeArt, lampArt, signArt, grassArt, pathArt, ...Object.values(dayArt)];
  return Promise.all(urls.map((u) => new Promise<[string, HTMLImageElement]>((ok, fail) => {
    const img = new Image();
    img.onload = () => ok([u, img]);
    img.onerror = fail;
    img.src = (winter && winterArt[u]) || u;
  }))).then((pairs) => new Map(pairs));
}

/** Snap to the canvas's real pixels, so art never lands between two of them. */
const snap = (v: number) => Math.round(v * S) / S;

/** Draw an image at one real pixel per image pixel, centred on cx and standing on bottom. */
function stand(g: Ctx, img: HTMLImageElement | HTMLCanvasElement, cx: number, bottom: number) {
  const w = img.width / S, h = img.height / S;
  g.drawImage(img, snap(cx - w / 2), snap(bottom - h), w, h);
}

/** Where a building's or landmark's art starts at the/** A copy of a picture with a rectangle of it rubbed out. */
function without(img: HTMLImageElement, box: { x: number; y: number; w: number; h: number }): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = img.width; c.height = img.height;
  const k = c.getContext("2d")!;
  k.drawImage(img, 0, 0);
  k.clearRect(box.x, box.y, box.w, box.h);
  return c;
}

/** Where a building's or landmark's art starts at the top, in pixels. */
export function artTop(b: Building | Landmark, art: Art): number {
  const img = b.art ? art.get(b.art) : undefined;
  return img ? (b.y + b.h) * T - img.height / S : b.y * T;
}

/** A texture that repeats at one real pixel per texture pixel, or a flat colour until it loads. */
function fill(g: Ctx, img: HTMLImageElement | undefined, flat: string): string | CanvasPattern {
  const pat = img && g.createPattern(img, "repeat");
  if (!pat) return flat;
  pat.setTransform(new DOMMatrix().scale(1 / S));
  return pat;
}

/** Everything that never moves in an area, drawn once onto an offscreen canvas (already scaled by S).
    With `live` scenery, the things that move are left out for drawAmbient to draw every frame. */
export function drawStatic(g: Ctx, C: Palette, art: Art, area: Area, live: boolean) {
  const r = (c: string | CanvasPattern, x: number, y: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const { kind } = area;
  const u = 1 / S;
  /* the same sprite with its lights off, when the scene calls for it */
  const pick = (url: string) => art.get((C.lightsOff && dayArt[url]) || url);
  const grass = fill(g, art.get(grassArt), C.grass), dirt = fill(g, art.get(pathArt), C.path);
  r(grass, 0, 0, W * T, H * T);
  /* sky, sun or moon, clouds and the Toronto skyline over a low hedge */
  const bands = C.sky.length;
  C.sky.forEach((c, i) => { const y0 = Math.round((i * SKY) / bands), y1 = Math.round(((i + 1) * SKY) / bands); r(c, 0, y0, W * T, y1 - y0); });
  drawBody(r, C);
  if (!live) drawClouds(r, C);
  drawSkyline(r, C);
  const cn = art.get(tower.art);
  if (cn) stand(g, C.tint ? multiplied(cn, C.tint) : cn, tower.x, SKY + 1);
  /* hedge: only the bottom half of its row, so the sky has room for the whole tower */
  for (let x = 0; x < W; x++) { r(C.hedge, x * T, SKY, T, 3 * T - SKY); if (C.winter) { r(C.hedge2, x * T, SKY, T, 3); r(C.hedge2, x * T + 2, SKY + 3, 5, 1); r(C.hedge2, x * T + 10, SKY + 3, 4, 2); } else { r(C.hedge2, x * T + 2, SKY + 2, 5, 3); r(C.hedge2, x * T + 9, SKY + 4, 5, 3); } }
  r("rgba(0,0,0,.25)", 0, 3 * T, W * T, 2);
  /* paths, with a ragged grass edge so they sit in the lawn instead of on it */
  const isPath = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && (kind[y][x] === "p" || kind[y][x] === "door");
  const offMap = (x: number) => x < 0 || x >= W;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (isPath(x, y)) r(dirt, x * T, y * T, T, T);
  for (let y = 3; y < H; y++) for (let x = 0; x < W; x++) {
    if (!isPath(x, y)) continue;
    const sides: [number, number, boolean][] = [[0, -1, true], [0, 1, true], [-1, 0, false], [1, 0, false]];
    for (const [dx, dy, horiz] of sides) {
      const nx = x + dx, ny = y + dy;
      if (isPath(nx, ny) || offMap(nx) || ny < 3) continue;
      for (let i = 0; i < T * S; i++) {
        const n = rnd(x * 977 + y * 131 + i * 7 + dx * 3 + dy * 5);
        const depth = (1 + Math.floor(n * 3)) * u;
        const shade = n > 0.8 ? 2 * u : u;
        const a = i * u;
        if (horiz) {
          const ey = dy < 0 ? y * T : (y + 1) * T - depth;
          r("rgba(0,0,0,.28)", x * T + a, dy < 0 ? ey + depth : ey - shade, u, shade);
          r(grass, x * T + a, ey, u, depth);
        } else {
          const ex = dx < 0 ? x * T : (x + 1) * T - depth;
          r("rgba(0,0,0,.28)", dx < 0 ? ex + depth : ex - shade, y * T + a, shade, u);
          r(grass, ex, y * T + a, depth, u);
        }
      }
    }
  }
  /* flowers */
  if (!C.winter) area.flowers.forEach(([fx, fy], n) => {
    const c = ["#d9a65c", "#c97b8a", "#9cc5a1", "#e9e4d4"][n % 4];
    r(c, fx * T + 4, fy * T + 5, 1, 1); r(c, fx * T + 10, fy * T + 9, 1, 1); r(c, fx * T + 6, fy * T + 11, 1, 1);
    r(c, fx * T + 12, fy * T + 4, 1, 1);
  });
  if (area.court) drawCourtGround(g, art.get(grassArt), art.get(pathArt), C.winter);
  /* snow takes the colour of the sky's light */
  if (C.snowShade) {
    g.save();
    g.globalCompositeOperation = "multiply";
    r(C.snowShade, 0, SKY, W * T, H * T - SKY);
    g.restore();
  }
  /* buildings, landmarks, trees, lamps and signs, back to front */
  const things: [number, () => void][] = [];
  for (const b of [...area.buildings, ...area.landmarks]) {
    if (!b.art) continue;
    const img = pick(b.art);
    const cx = (b.x + b.w / 2) * T, base = (b.y + b.h) * T;
    things.push([base, () => {
      /* a soft contact shadow, so the art sits on the grass */
      const w = img ? img.width / S : b.w * T;
      const sh = g.createRadialGradient(cx, base - 4, 2, cx, base - 4, w * 0.55);
      sh.addColorStop(0, "rgba(0,0,0,.42)"); sh.addColorStop(1, "rgba(0,0,0,0)");
      g.save(); g.translate(cx, base - 4); g.scale(1, 0.32); g.translate(-cx, -(base - 4));
      g.fillStyle = sh; g.fillRect(cx - w * 0.6, base - 4 - w * 0.6, w * 1.2, w * 1.2);
      g.restore();
      if (img) stand(g, img, cx, base + 1);
      else placeholder(r, b, C);
    }]);
  }
  for (const d of area.decor ?? []) {
    const img = art.get(d.art), base = (d.y + d.h) * T;
    if (!img || (live && SWAY[d.art])) continue;
    const still = live && d.art === DOG_TAIL.art ? without(img, DOG_TAIL) : img;
    things.push([base, () => stand(g, still, (d.x + d.w / 2) * T, base)]);
  }
  const tree = art.get(treeArt), lamp = pick(lampArt), post = art.get(signArt);
  for (const [tx, ty] of area.trees) things.push([ty * T + T, () => {
    const px = tx * T, py = ty * T;
    if (tree) { if (!live) stand(g, tree, px + T / 2, py + T); return; }
    r(C.shadow, px + 1, py + 12, 14, 4);
    r(C.trunk, px + 6, py + 10, 4, 6);
    r(C.tree, px + 1, py - 4, 14, 14);
    r(C.tree2, px + 3, py - 6, 9, 9);
  }]);
  for (const [tx, ty] of area.lamps) things.push([ty * T + T, () => {
    if (lamp) stand(g, lamp, tx * T + T / 2, ty * T + T);
  }]);
  for (const sg of area.signs) things.push([sg.at[1] * T + T, () => {
    const sx = sg.at[0] * T, sy = sg.at[1] * T;
    if (post) { stand(g, post, sx + T / 2, sy + T); return; }
    r(C.trunk, sx + 7, sy + 6, 2, 10);
    r("#7a5b43", sx + 1, sy + 1, 14, 8);
  }]);
  things.sort((a, b) => a[0] - b[0]).forEach(([, draw]) => draw());
  grade(g, C);
}

/** What stands in front of Jonathan in an area, on its own see-through canvas, in the same light. */
export function drawFront(g: Ctx, C: Palette, art: Art, area: Area, live: boolean) {
  if (!area.court) return;
  drawCourtFront(g, art, C.showStars ? "#c4bcd0" : null, live, C.winter);
  if (!C.tint && !C.lift) return;
  const before = document.createElement("canvas");
  before.width = g.canvas.width; before.height = g.canvas.height;
  before.getContext("2d")!.drawImage(g.canvas, 0, 0);
  grade(g, C);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "destination-in";
  g.drawImage(before, 0, 0);
  g.restore();
}

/** The light of the hour over the ground, buildings and trees (not the sky, which has its own colours). */
function grade(g: Ctx, C: Palette) {
  if (!C.tint && !C.lift) return;
  g.save();
  g.beginPath(); g.rect(0, SKY, W * T, H * T - SKY); g.clip();
  if (C.tint) { g.globalCompositeOperation = "multiply"; g.fillStyle = C.tint; g.fillRect(0, SKY, W * T, H * T - SKY); }
  if (C.lift) { g.globalCompositeOperation = "screen"; g.fillStyle = C.lift; g.fillRect(0, SKY, W * T, H * T - SKY); }
  g.restore();
}

/** A plain block in the art's place, for the moment before the images arrive. */
function placeholder(r: (c: string, x: number, y: number, w: number, h: number) => void, b: { x: number; y: number; w: number; h: number }, C: Palette) {
  r(C.deep, b.x * T + 6, b.y * T + 8, b.w * T - 12, b.h * T - 12);
}

/** Where the sky ends and the hedge starts, in pixels: halfway down the hedge row. */
const SKY = 2 * T + 8;
/** How far the skyline reaches either side of the CN Tower, in pixels */
const CITY = 86;

type Rect = (c: string, x: number, y: number, w: number, h: number) => void;

/** The moon (a crescent) or the sun (a disc with a soft halo), one real pixel at a time. */
function drawBody(r: Rect, C: Palette) {
  const u = 1 / S, [bx, by] = C.bodyAt;
  if (C.body === "moon") {
    for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) {
      const lit = i * i + j * j <= 196, bite = (i - 6) * (i - 6) + (j + 4) * (j + 4) <= 150;
      if (lit && !bite) r(i * i + j * j > 150 ? C.bodyShade : C.bodyColor, bx + i * u, by + j * u, u, u);
    }
    return;
  }
  if (C.halo) for (let i = -48; i <= 48; i++) for (let j = -48; j <= 48; j++) {
    const d = Math.sqrt(i * i + j * j);
    if (d > 24 && d <= 46 && (i + j) % 2 === 0) r(`${C.halo}${(0.16 * (1 - (d - 24) / 22)).toFixed(3)})`, bx + i * u, by + j * u, u, u);
  }
  for (let i = -22; i <= 22; i++) for (let j = -22; j <= 22; j++) {
    const d = i * i + j * j;
    if (d <= 484) r(d > 400 ? C.bodyShade : C.bodyColor, bx + i * u, by + j * u, u, u);
  }
}

/** Flat pixel clouds, in the same places on every visit. Shaded underneath. */
export function drawClouds(r: Rect, C: Palette) {
  for (let i = 0; i < C.clouds; i++) {
    const x = 20 + ((i * 83 + Math.floor(rnd(i + 20) * 40)) % (W * T - 60)), y = 5 + Math.floor(rnd(i + 70) * 18);
    if (Math.abs(x + 12 - tower.x) < 22) continue;
    const w = 18 + Math.floor(rnd(i + 120) * 16);
    r(C.cloud, x + 3, y, w - 6, 2); r(C.cloud, x, y + 2, w, 2);
    r(C.cloud, x + 6, y - 2, 6 + Math.floor(rnd(i) * 4), 2);
    r(C.cloudShade, x + 1, y + 3, w - 2, 1);
  }
}

/** Office towers and condos either side of the CN Tower, one real pixel of window at a time.
    Taller near the tower, shorter out to the edges, the same on every visit. */
function drawSkyline(r: Rect, C: Palette) {
  const u = 1 / S;
  let x = tower.x - CITY, i = 0;
  while (x < tower.x + CITY) {
    const w = 4 + Math.floor(rnd(i + 300) * 6);
    const near = 1 - Math.min(1, Math.abs(x + w / 2 - tower.x) / CITY);
    /* kept low right behind the tower, so its own little skyline and the dome stay in front */
    const h = Math.min(Math.abs(x + w / 2 - tower.x) < 22 ? 8 : 99, Math.round(3 + near * 5 + rnd(i + 400) * (2 + near * 5)));
    const top = SKY - h;
    r(i % 2 ? C.city : C.city2, x, top, w, h);
    r(C.cityEdge, x, top, w, u);
    /* a few lit windows */
    for (let wy = top + 2; wy < SKY - 1; wy += 2) for (let wx = x + 1; wx < x + w - 1; wx += 1.5) {
      const k = rnd(i * 97 + wy * 13 + wx * 7);
      if (k < 0.16 * C.cityLit) r(k < 0.05 * C.cityLit ? C.cityCool : C.windowLit, snap(wx), wy, u, u);
    }
    x += w + (rnd(i + 500) < 0.3 ? 1 : 0);
    i++;
  }
}

/** Snow coming down over the whole map: the same flakes on every visit, drifting as they fall. */
export function drawSnowfall(ctx: Ctx, now: number) {
  const height = H * T + 8, width = W * T;
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 150; i++) {
    const near = i % 5 === 0;
    const speed = (near ? 26 : 13) + rnd(i + 600) * 8;
    const y = ((rnd(i + 700) * height + (now / 1000) * speed) % height) - 4;
    const drift = Math.sin(now / 1400 + i) * (near ? 5 : 3) + (now / 1000) * 3;
    const x = (((rnd(i + 800) * width + drift) % width) + width) % width;
    const s = near ? 1.5 : rnd(i + 900) < 0.5 ? 1 : 0.5;
    ctx.globalAlpha = near ? 0.95 : 0.7;
    ctx.fillRect(snap(x), snap(y), s, s);
  }
  ctx.globalAlpha = 1;
}

export interface Star { x: number; y: number; phase: number }

/* Stars stay out of the CN Tower's way, and above the skyline. */
export const stars: Star[] = Array.from({ length: 46 }, (_, s) => ({
  x: Math.floor(rnd(s + 50) * W * T), y: 2 + Math.floor(rnd(s + 90) * 24), phase: rnd(s + 3) * 6.28
})).filter((st) => Math.abs(st.x - tower.x) > 26 && (Math.abs(st.x - tower.x) > CITY || st.y < SKY - 26));

export interface FrameState {
  now: number;
  reduce: boolean;
  art: Art;
  area: Area;
  /** Buildings that should glow: the hovered one and the one you're standing at */
  lit: (b: Building) => boolean;
  /** How far each building's animation has faded in, 0 to 1 */
  play: (b: Building) => number;
  /** How the Music Hall stage should look right now, or null before the Spotify answer is in */
  stage?: (b: Building) => StageLook | null;
}

/** Animated parts: twinkling stars, door arrows and lamps. */
export function drawLights(ctx: Ctx, C: Palette, { now, reduce, art, area, lit, play, stage }: FrameState) {
  if (C.showStars) for (const st of stars) {
    const a = reduce ? 0.7 : 0.45 + 0.45 * Math.sin(now / 700 + st.phase);
    ctx.fillStyle = `rgba(${C.star},${a.toFixed(2)})`;
    ctx.fillRect(st.x, st.y, 1, 1);
  }
  /* Chevrons at the edge of the road, so it's clear you can walk (or tap) your way off the map */
  for (const e of area.exits) {
    const cy = Math.round(((e.rows[0] + e.rows[e.rows.length - 1]) / 2) * T + T / 2);
    const nudge = reduce ? 0 : Math.round(Math.sin(now / 220) * 1.5);
    const dir = e.side === "r" ? 1 : -1;
    const tip = e.side === "r" ? W * T - 3 + nudge : 2 - nudge;
    ctx.fillStyle = C.gold;
    ctx.globalAlpha = reduce ? 0.85 : 0.6 + 0.3 * Math.sin(now / 300);
    for (const back of [0, 7]) {
      for (let i = 0; i < 6; i++) {
        const x = tip - dir * (back + 5 - i) - (dir > 0 ? 2 : 0);
        ctx.fillRect(x, cy - 6 + i, 3, 1);
        ctx.fillRect(x, cy + 5 - i, 3, 1);
      }
    }
    ctx.globalAlpha = 1;
  }
  if (C.lamps > 0) area.lamps.forEach(([tx, ty], i) => {
    const lx = tx * T, ly = ty * T;
    const f = C.lamps * (reduce ? 0.2 : 0.17 + 0.04 * Math.sin(now / 300 + i));
    const gr = ctx.createRadialGradient(lx + 8, ly - 2, 1, lx + 8, ly - 2, 26);
    gr.addColorStop(0, `${C.glow}${f.toFixed(2)})`); gr.addColorStop(1, `${C.glow}0)`);
    ctx.fillStyle = gr; ctx.fillRect(lx - 20, ly - 24, 56, 56);
  });
  for (const b of area.buildings) {
    drawFx(ctx, C, b, art.get(b.art), play(b), now);
    const look = stage?.(b);
    if (look) drawStage(ctx, b, art.get(b.art), art.get(meSheet), look, now, reduce);
  }
  for (const b of area.buildings) {
    const on = lit(b);
    if (on) {
      /* warm light spilling out of the door */
      const dx = b.door[0] * T + 8, dy = b.door[1] * T + 12;
      const gr = ctx.createRadialGradient(dx, dy, 2, dx, dy, 30);
      gr.addColorStop(0, `${C.glow}0.35)`); gr.addColorStop(1, `${C.glow}0)`);
      ctx.fillStyle = gr; ctx.fillRect(dx - 30, dy - 30, 60, 60);
    }
    if (on) {
      /* bouncing arrow under the door */
      const ax = b.door[0] * T + 5, ay = b.door[1] * T + 18 + (reduce ? 0 : Math.round(Math.sin(now / 160)));
      ctx.fillStyle = C.gold;
      ctx.fillRect(ax + 2, ay, 2, 2); ctx.fillRect(ax + 1, ay + 2, 4, 2); ctx.fillRect(ax, ay + 4, 6, 2);
    }
  }
}

const plateCache = new Map<string, HTMLCanvasElement>();

/**
 * True once Silkscreen itself is usable. The plates are read back one font pixel at a time, so in
 * a stand-in font (a slow phone connection, say) the letters come out as garbage: wait instead.
 */
let silkscreenReady = false;
export function loadPlateFont(): Promise<void> {
  const fonts = document.fonts;
  if (!fonts) { silkscreenReady = true; return Promise.resolve(); }
  return fonts.load("64px Silkscreen", "WORKSHOP").then(
    (faces) => { silkscreenReady = faces.length > 0; },
    () => {}
  );
}

/**
 * A name plate at one pixel per font pixel. Browsers smooth text even in a pixel font (badly
 * enough at 8px to mangle an M or a W), so the name is written eight times too big and the middle
 * of each font pixel is read back.
 */
function plateArt(name: string, back: string, ink: string): HTMLCanvasElement | null {
  if (!silkscreenReady) return null;
  const key = `${name} ${back} ${ink}`, cached = plateCache.get(key);
  if (cached) return cached;
  const Z = 8, font = `${8 * Z}px Silkscreen, monospace`;
  const big = document.createElement("canvas");
  const b = big.getContext("2d", { willReadFrequently: true })!;
  b.font = font;
  const w = Math.ceil(b.measureText(name).width / Z) + 8, h = 11;
  big.width = w * Z; big.height = h * Z;
  b.font = font; b.fillText(name, 4 * Z, 8 * Z);
  const px = b.getImageData(0, 0, big.width, big.height).data;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = back; g.fillRect(0, 0, w, h);
  g.fillStyle = ink;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (px[((y * Z + Z / 2) * big.width + x * Z + Z / 2) * 4 + 3] > 127) g.fillRect(x, y, 1, 1);
  }
  plateCache.set(key, c);
  return c;
}

/**
 * Name plates, drawn on their own canvas at the screen's real resolution, so the lettering
 * stays sharp however big the map is shown: each font pixel gets a whole number of screen pixels.
 */
export function drawPlates(g: Ctx, C: Palette, { art, area, lit, cam = fullCamera() }: Pick<FrameState, "art" | "area" | "lit"> & { cam?: Camera }) {
  /* screen pixels per town pixel, and per font pixel */
  const k = g.canvas.width / cam.w, n = Math.max(1, Math.floor(k + 0.7));
  g.imageSmoothingEnabled = false;
  /* cx is the middle of the plate and top its top edge, in town pixels; it grows upwards from its foot */
  const plate = (name: string, cx: number, top: number, back: string, ink: string) => {
    const img = plateArt(name, back, ink);
    if (!img) return;
    const w = img.width * n, h = img.height * n;
    g.drawImage(img, Math.round((cx - cam.x) * k - w / 2), Math.round((top + 11 - cam.y) * k) - h, w, h);
  };
  for (const m of area.landmarks) {
    const top = m.plate ? m.plate[1] : Math.max(34, Math.round(artTop(m, art)) - 6);
    plate(m.name, m.plate ? m.plate[0] : (m.x + m.w / 2) * T, top, C.deep, C.ink);
  }
  for (const b of area.buildings) {
    const on = lit(b);
    const top = b.plateTop ?? Math.max(34, Math.round(artTop(b, art)) - 6);
    plate(b.name, (b.x + b.w / 2) * T, top, on ? C.gold : C.deep, on ? "#14182b" : C.ink);
  }
}

export type Facing = "u" | "d" | "l" | "r";

/** Rows of the sprite sheet, one per direction, each a walk cycle of FRAMES frames. */
const ROWS: Record<Facing, number> = { d: 0, l: 1, r: 2, u: 3 };
export const FRAMES = 4;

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
  /* A little oval just under the shoes (the sheet leaves 1.5px below them): wider from the side, narrower from the front or back. */
  const sw = dir === "l" || dir === "r" ? 10 : 8;
  if (C.body === "sun") { /* no sun, no shadow: none at night */
    ctx.fillStyle = C.shadow;
    ctx.fillRect(Math.round(cx - sw / 2) + 1, feet - 3, sw - 2, 1);
    ctx.fillRect(Math.round(cx - sw / 2), feet - 2, sw, 1);
    ctx.fillRect(Math.round(cx - sw / 2) + 1, feet - 1, sw - 2, 1);
  }
  if (!img) { ctx.fillStyle = "#8d8f99"; ctx.fillRect(px + 4, py - 4, 8, T + 2); return; }
  const h = img.height / 4 / S;
  stampMe(ctx, img, px, py, dir, frame);
  if (!reduce) drawNotes(ctx, C, cx, feet - h, now);
}

/** Just the sprite, in town pixels. Also used to rub him out of the name plates he walks past. */
export function stampMe(ctx: Ctx, img: HTMLImageElement, px: number, py: number, dir: Facing, frame: number) {
  const cw = img.width / FRAMES, ch = img.height / 4;
  const w = cw / S, h = ch / S;
  ctx.drawImage(img, frame * cw, ROWS[dir] * ch, cw, ch, snap(px + T / 2 - w / 2), snap(py + T - 1 - h), w, h);
}
