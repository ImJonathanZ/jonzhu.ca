import type { Palette } from "./palette";
import { S, T, type Building } from "./map";

/*
 * Each building's little animation: floating books, live screens, radio signal, music notes.
 * Points are in the building art's own pixels (one real canvas pixel each), counted from its
 * top left corner, so they stay put if the building moves on the map.
 */
export type Fx =
  | { kind: "books"; at: [number, number] }
  | { kind: "screens"; screens: [number, number, number, number][] }
  | { kind: "signal"; at: [number, number] }
  | { kind: "notes"; at: [number, number] };

type Ctx = CanvasRenderingContext2D;
const u = 1 / S;

/** Where the art's top left corner lands on the map, in town pixels. */
export function origin(b: Building, img: HTMLImageElement): [number, number] {
  const w = img.width / S, h = img.height / S;
  const x = Math.round(((b.x + b.w / 2) * T - w / 2) * S) / S;
  const y = Math.round(((b.y + b.h) * T + 1 - h) * S) / S;
  return [x, y];
}

const snap = (v: number) => Math.round(v * S) / S;

/** A small eighth note with a dark outline. */
export function note(ctx: Ctx, x: number, y: number, a: number, c: string, size = 1) {
  const u = size / S;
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

/** A small closed book: cover, pages and spine, two real pixels per book pixel. */
function book(ctx: Ctx, x: number, y: number, cover: string, a: number, tilt: number) {
  const p = (px: number, py: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(x + px, y + py + tilt * u, w, h); };
  ctx.globalAlpha = a;
  p(-1, -1, 9, 7, "#0d1020");
  p(0, 0, 7, 5, cover);
  p(1, 3, 6, 1, "#efe6c8");
  p(0, 0, 7, 1, "rgba(255,255,255,.3)");
  p(0, 0, 1, 5, "rgba(0,0,0,.3)");
  ctx.globalAlpha = 1;
}

/**
 * Draw one building's animation. k is how far it has faded in, from 0 (off) to 1,
 * and now is the clock in milliseconds.
 */
export function drawFx(ctx: Ctx, C: Palette, b: Building, img: HTMLImageElement | undefined, k: number, now: number) {
  if (!img || k <= 0) return;
  const [ox, oy] = origin(b, img);
  const fx = b.fx;
  if (fx.kind === "books") {
    const [ax, ay] = [ox + fx.at[0] * u, oy + fx.at[1] * u];
    const covers = ["#a8423a", "#3c5f8f", "#d9a65c"];
    covers.forEach((c, i) => {
      const t = now / 900 + i * 2.1;
      const x = ax - 4 + (i - 1) * 16 + Math.sin(t * 0.7) * 1.5;
      const y = ay - 4 - k * (6 + (i % 2) * 6) + Math.sin(t) * 2;
      /* a soft glow under each book */
      ctx.fillStyle = `${C.glow}${(0.3 * k).toFixed(2)})`;
      ctx.fillRect(snap(x) - 1, snap(y) + 8, 9, 1);
      book(ctx, snap(x), snap(y), c, k, Math.round(Math.sin(t * 1.3)));
    });
    /* sparkles */
    for (let i = 0; i < 4; i++) {
      const t = ((now + i * 400) % 1600) / 1600;
      ctx.fillStyle = `rgba(242,200,121,${(k * (1 - t)).toFixed(2)})`;
      ctx.fillRect(snap(ax - 12 + i * 8 + Math.sin(i * 3) * 3), snap(ay - 10 - t * 18), u, u);
    }
  } else if (fx.kind === "screens") {
    fx.screens.forEach(([sx, sy, sw, sh], n) => {
      const x = ox + sx * u, y = oy + sy * u, w = sw * u, h = sh * u;
      ctx.globalAlpha = k;
      ctx.fillStyle = n % 2 ? "#14233a" : "#151c33";
      ctx.fillRect(x, y, w, h);
      /* scrolling lines of code */
      const rows = Math.floor(sh / 2);
      const scroll = Math.floor(now / 160) + n * 7;
      const cols = ["#9cc5a1", "#d9a65c", "#7fb7e6", "#c97b8a", "#e9e4d4"];
      for (let r = 0; r < rows; r++) {
        const line = scroll + r;
        const indent = (line * 7) % 3, len = 2 + ((line * 13) % Math.max(2, sw - 3 - indent));
        ctx.fillStyle = cols[line % cols.length];
        ctx.fillRect(x + (1 + indent) * u, y + (r * 2 + 1) * u, Math.min(len, sw - 2 - indent) * u, u);
      }
      /* blinking cursor and a soft screen glow */
      if (Math.floor(now / 450) % 2) { ctx.fillStyle = "#e9e4d4"; ctx.fillRect(x + w - 3 * u, y + h - 2 * u, u, u); }
      ctx.globalAlpha = 1;
      const gr = ctx.createRadialGradient(x + w / 2, y + h / 2, 1, x + w / 2, y + h / 2, w + 6);
      const hue = (now / 12 + n * 120) % 360;
      gr.addColorStop(0, `hsla(${hue},80%,65%,${(0.22 * k).toFixed(2)})`); gr.addColorStop(1, "hsla(0,0%,0%,0)");
      ctx.fillStyle = gr; ctx.fillRect(x - w, y - h, w * 3, h * 3);
    });
  } else if (fx.kind === "signal") {
    const [ax, ay] = [ox + fx.at[0] * u, oy + fx.at[1] * u];
    /* the red light on the tip blinks */
    if (Math.floor(now / 500) % 2) {
      ctx.fillStyle = `rgba(255,90,80,${k.toFixed(2)})`; ctx.fillRect(ax - u, ay - u, 3 * u, 3 * u);
    }
    /* signal arcs travelling outwards on both sides */
    ctx.lineWidth = u * 2;
    for (let i = 0; i < 3; i++) {
      const t = ((now + i * 500) % 1500) / 1500;
      const rad = 4 + t * 20;
      ctx.strokeStyle = `rgba(127,215,230,${(k * (1 - t)).toFixed(2)})`;
      for (const side of [0, Math.PI]) {
        ctx.beginPath(); ctx.arc(ax + u / 2, ay + u / 2, rad, side - 0.6, side + 0.6); ctx.stroke();
      }
    }
  } else {
    const [ax, ay] = [ox + fx.at[0] * u, oy + fx.at[1] * u];
    const cols = [C.gold, C.ink, "#c97b8a", "#9cc5a1"];
    for (let i = 0; i < 5; i++) {
      const LIFE = 2400, t = ((now + i * (LIFE / 5)) % LIFE) / LIFE;
      const x = ax + (i - 2) * 7 + Math.sin(t * 5 + i) * 3;
      const y = ay - t * 34;
      const a = (t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85) * k;
      note(ctx, snap(x), snap(y), Math.max(0, a), cols[i % cols.length], 2);
    }
  }
}
