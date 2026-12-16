/*
 * The volleyball court on the rec field. The ground, lines, net and fence are drawn
 * here pixel by pixel, and the furniture around them is small sprites. Everything is in
 * the canvas's own pixels (960 x 576), not town pixels.
 *
 * The court is seen from a little to one side: its depth leans by LEAN, while posts and
 * net strings stand straight up, so the face of the net shows.
 */
import { S } from "./map";
import benchArt from "./sprites/bench.png";
import bleacherArt from "./sprites/bleacher.png";
import cartArt from "./sprites/cart.png";
import ballArt from "./sprites/ball.png";
import scoreArt from "./sprites/score.png";
import chairArt from "./sprites/chair.png";
import barrelArt from "./sprites/barrel.png";
import bannerArt from "./sprites/banner.png";

export const courtArt = [benchArt, bleacherArt, cartArt, ballArt, scoreArt, chairArt, barrelArt, bannerArt];

/* The two that move: [sprite, centre x, bottom y] */
const BANNER = [bannerArt, 214, 420] as const, BALL = [ballArt, 372, 500] as const;
/* the hanging cloth within the banner sprite: right of the pole, under the crossbar */
const CLOTH = { left: 20, top: 24, bottom: 74 };

/* [sprite, centre x, bottom y] */
const PROPS: [string, number, number][] = [
  [bleacherArt, 148, 420], [bleacherArt, 148, 494], [benchArt, 154, 550], [...BANNER], [chairArt, 230, 488],
  [...BALL], [scoreArt, 782, 432], [barrelArt, 830, 444], [cartArt, 752, 520], [benchArt, 804, 550]
];

/* The fenced ground, and the court inside it: centre, far and near lines, half its length */
const GROUND = { x0: 96, x1: 864, y0: 344, y1: 570, gate: [444, 516] };
const CX = 480, Y0 = 378, Y1 = 542, HALF = 192, LEAN = 0.5, MID = (Y0 + Y1) / 2;

type Ctx = CanvasRenderingContext2D;
const rnd = (i: number) => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); };
const even = (v: number) => Math.round(v / 2) * 2;
/** Where a point on the court lands, given how far back it is */
const skew = (x: number, y: number) => even(x + (MID - y) * LEAN);

function tools(g: Ctx) {
  const px = (c: string | CanvasPattern, x: number, y: number, w: number, h: number) => {
    g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  /* a straight line of 2px steps */
  const bar = (ax: number, ay: number, bx: number, by: number, w: number, c: string) => {
    const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) / 2);
    for (let i = 0; i <= n; i++) px(c, even(ax + ((bx - ax) * i) / n), even(ay + ((by - ay) * i) / n), w, 2);
  };
  const shadow = (cx: number, base: number, w: number) => {
    g.save(); g.translate(cx, base - 3); g.scale(1, 0.16);
    const gr = g.createRadialGradient(0, 0, 2, 0, 0, w * 0.62);
    gr.addColorStop(0, "rgba(0,0,0,.55)"); gr.addColorStop(0.7, "rgba(0,0,0,.35)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(-w, -w, w * 2, w * 2); g.restore();
  };
  return { px, bar, shadow };
}

/** The flat part: the path to the gate, the grass surround, the clay and its lines. */
export function drawCourtGround(g: Ctx, grass: HTMLImageElement | undefined, dirt: HTMLImageElement | undefined, winter = false) {
  const { px } = tools(g);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  const lawn = (grass && g.createPattern(grass, "repeat")) || "#1f2a24";
  px((dirt && g.createPattern(dirt, "repeat")) || "#4a4236", 448, 320, 64, 28);

  /* a darker patch inside the fence, with the same ragged edge as the town's paths */
  const x = GROUND.x0, y = 348, w = GROUND.x1 - GROUND.x0, h = 214;
  px("rgba(0,0,0,.30)", x + 4, y + 6, w, h);
  px(winter ? "#c6d5ec" : "#4f5a3a", x, y, w, h);
  for (let i = 0; i < (w * h) / 40; i++) {
    px(winter ? (i % 2 ? "#b6c7e2" : "#dbe7f7") : i % 2 ? "#454f33" : "#5b6743", x + Math.floor(rnd(3 + i) * (w / 2 - 1)) * 2, y + Math.floor(rnd(10002 + i) * (h / 2 - 1)) * 2, rnd(i) > 0.8 ? 4 : 2, 2);
  }
  for (let a = 0; a < w; a += 2) for (const [ey, d] of [[y, 1], [y + h, -1]]) {
    const n = 2 * Math.floor(rnd(3 + a * 3 + d) * 4);
    px(lawn, x + a, d > 0 ? ey : ey - n, 2, n);
  }
  for (let b = 0; b < h; b += 2) for (const [ex, d] of [[x, 1], [x + w, -1]]) {
    const n = 2 * Math.floor(rnd(3 + b * 7 + d) * 4);
    px(lawn, d > 0 ? ex : ex - n, y + b, n, 2);
  }

  /* leaning strip from xa to xb between two depths */
  const strip = (xa: number, xb: number, a: number, b: number, c: string) => {
    for (let yy = a; yy < b; yy += 2) px(c, skew(xa, yy), yy, xb - xa, 2);
  };
  strip(CX - HALF - 36, CX + HALF + 36, Y0 - 8, Y1 + 8, winter ? "#e9f1fc" : "#8a4f3a");
  const specks = winter ? ["#ffffff", "#d3e0f4", "#f6faff"] : ["#9a5c43", "#774231", "#a96a4c"];
  for (let i = 0; i < 2600; i++) {
    const yy = Y0 - 8 + Math.floor((rnd(i + 5) * (Y1 - Y0 + 14)) / 2) * 2;
    px(specks[i % 3], skew(CX - HALF - 36 + Math.floor(rnd(i + 77) * (HALF + 34)) * 2, yy), yy, rnd(i) > 0.8 ? 4 : 2, 2);
  }
  const line = winter ? "#c3d3ec" : "#e6dcc0"; /* only a faint trace through the snow */
  strip(CX - HALF, CX + HALF, Y0, Y0 + 4, line);
  strip(CX - HALF, CX + HALF, Y1 - 4, Y1, line);
  /* the ends, the attack lines and the centre line under the net */
  for (const lx of [CX - HALF, CX - HALF / 3, CX, CX + HALF / 3, CX + HALF - 4]) strip(lx, lx + 4, Y0, Y1, line);
  g.restore();
}

/**
 * The parts that stand up: fence, net and furniture. They are drawn over Jonathan, who
 * can only ever be behind them (the whole fenced ground is solid). `dim` is moonlight
 * on the furniture.
 */
export function drawCourtFront(g: Ctx, art: Map<string, HTMLImageElement>, dim: string | null, live: boolean, winter = false) {
  const { px, bar, shadow } = tools(g);
  const things: [number, () => void][] = [];

  const post = (x: number, y: number) => {
    px("#0d1020", x - 5, y - 28, 12, 30); px("#96643a", x - 3, y - 26, 8, 26);
    px("#bd8049", x - 3, y - 26, 3, 26); px("#5c3a24", x - 3, y - 26, 8, 3);
  };
  const { x0, x1, y0, y1, gate } = GROUND;
  for (const [y, open] of [[y0, true], [y1, false]] as const) things.push([y, () => {
    const shut = (x: number) => !open || x < gate[0] || x >= gate[1];
    for (let x = x0; x < x1; x += 4) if (shut(x)) {
      px("#8a5a36", x, y - 20, 4, 4); px("#8a5a36", x, y - 10, 4, 4); px("#4d3120", x, y - 16, 4, 2); px("#4d3120", x, y - 6, 4, 2);
    }
    for (let x = x0; x <= x1; x += 40) if (!open || x < gate[0] || x > gate[1]) post(x, y);
    if (open) { post(gate[0], y); post(gate[1], y); }
  }]);
  for (const x of [x0, x1]) for (let y = y0 + 28; y <= y1 - 26; y += 28) things.push([y, () => {
    px("#6b4429", x - 1, y - 40, 4, 28); post(x, y);
  }]);

  /* the net runs from the far side to the near side, about 1.4 times Jonathan high */
  const far = Y0 - 4, near = Y1 + 4, H = 68, D = 40;
  const fx = skew(CX, far), nx = skew(CX, near);
  const netPost = (x: number, base: number) => {
    const p = x - 4;
    shadow(x, base + 4, 30);
    px("#0d1020", p - 2, base - H - 8, 14, H + 12);
    px("#8a5630", p, base - H - 6, 10, H + 8); px("#b8773d", p, base - H - 6, 3, H + 8); px("#5c3820", p + 7, base - H - 6, 3, H + 8);
    px("#2f3563", p - 2, base - H - 12, 14, 6); px("#6d6f80", p - 4, base - 2, 18, 8);
  };
  const face = (ax: number, ay: number, bx: number, by: number, c: string, top: number, bottom: number) => {
    g.fillStyle = c; g.beginPath();
    g.moveTo(ax, ay - top); g.lineTo(bx, by - top); g.lineTo(bx, by - bottom); g.lineTo(ax, ay - bottom); g.fill();
  };
  things.push([far, () => netPost(fx, far)]);
  things.push([near - 1, () => {
    g.fillStyle = "rgba(10,12,24,.25)"; g.beginPath();
    g.moveTo(fx, far); g.lineTo(fx + 20, far); g.lineTo(nx + 20, near); g.lineTo(nx, near); g.fill();
    face(fx, far, nx, near, "rgba(16,18,36,.35)", H, H - D);
    /* cream strings would vanish against the snow, so in winter they are dark */
    const mesh = winter ? "rgba(52,58,96,.6)" : "rgba(235,228,212,.55)";
    const strings = 24;
    for (let i = 1; i < strings; i++) {
      const x = even(fx + ((nx - fx) * i) / strings), y = far + ((near - far) * i) / strings;
      px(mesh, x, y - H, 2, D);
    }
    for (let h = H - 10; h > H - D; h -= 10) bar(fx, far - h, nx, near - h, 2, mesh);
    bar(fx - 2, far - H - 2, nx - 2, near - H - 2, 8, "#0d1020"); bar(fx, far - H, nx, near - H, 6, "#efe6c8");
    bar(fx, far - H + D, nx, near - H + D, 4, "#c9bd9a");
    /* a little snow settled along the top of the net */
    if (winter) bar(fx, far - H - 6, nx, near - H - 6, 6, "#f4f8ff");
    for (const [ax, ay] of [[fx, far], [nx, near]]) for (let i = 0; i < 5; i++) px(i % 2 ? "#efe6c8" : "#b8433a", ax, ay - H - 28 + i * 6, 4, 6);
  }]);
  things.push([near, () => netPost(nx, near)]);
  if (winter) things.push([502, () => snowman(px, shadow, 590, 502)]);

  for (const [url, cx, base] of PROPS) if (!(winter && url === ballArt) && (!live || (url !== ballArt && url !== bannerArt))) things.push([base, () => {
    const img = art.get(url);
    if (!img) return;
    shadow(cx, base, img.width);
    g.drawImage(dim ? multiplied(img, dim) : img, Math.round(cx - img.width / 2), Math.round(base - img.height));
  }]);

  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, g.canvas.width, g.canvas.height);
  things.sort((a, b) => a[0] - b[0]).forEach(([, draw]) => draw());
  g.restore();
}

/**
 * The ball bouncing on the clay and the banner fluttering, drawn every frame over the
 * front layer. In canvas pixels, like the rest of the court.
 */
export function drawCourtMoving(g: Ctx, art: Map<string, HTMLImageElement>, shade: (img: HTMLImageElement) => CanvasImageSource, now: number, winter = false) {
  const { shadow } = tools(g);
  g.save();
  g.scale(1 / S, 1 / S);
  const banner = art.get(BANNER[0]);
  if (banner) {
    const [, cx, base] = BANNER, pic = shade(banner), x = Math.round(cx - banner.width / 2), y = base - banner.height;
    shadow(cx, base, banner.width);
    /* Only the cloth ripples. It goes down first, so the pole stays in front of it, and
     * then everything around it goes on top where it always is. */
    const w = banner.width, h = banner.height, { left, top, bottom } = CLOTH;
    for (let sy = top; sy < bottom; sy += 3) {
      const rows = Math.min(3, bottom - sy);
      const dx = Math.round(Math.sin(now / 260 - sy / 11) * 2 * ((sy - top) / (bottom - top)));
      g.drawImage(pic, left, sy, w - left, rows, x + left + dx, y + sy, w - left, rows);
    }
    g.drawImage(pic, 0, 0, w, top, x, y, w, top);
    g.drawImage(pic, 0, top, left, bottom - top, x, y + top, left, bottom - top);
    g.drawImage(pic, 0, bottom, w, h - bottom, x, y + bottom, w, h - bottom);
  }
  const ball = winter ? undefined : art.get(BALL[0]);
  if (ball) {
    const [, cx, base] = BALL, t = (now / 1100) % 1;
    const up = Math.round(4 * t * (1 - t) * 34) * 1, squash = t < 0.08 || t > 0.92 ? 3 : 0;
    shadow(cx, base, ball.width * (1 - up / 90));
    g.drawImage(shade(ball), Math.round(cx - ball.width / 2 - squash / 2), base - ball.height - up + squash, ball.width + squash, ball.height - squash);
  }
  g.restore();
}

type Px = (c: string, x: number, y: number, w: number, h: number) => void;

/** A snowman with a volleyball scarf, drawn in 2px blocks. */
function snowman(px: Px, shadow: (cx: number, base: number, w: number) => void, cx: number, base: number) {
  shadow(cx, base, 56);
  const ball = (cy: number, r: number) => {
    for (let y = -r; y < r; y += 2) {
      const half = even(Math.sqrt(r * r - (y + 1) * (y + 1)));
      px("#0d1020", cx - half - 2, cy + y, half * 2 + 4, 2);
      px(y > r * 0.45 ? "#b8cce8" : "#f4f8ff", cx - half, cy + y, half * 2, 2);
      px("#d3e0f4", cx + half - 4, cy + y, 4, 2);
    }
  };
  ball(base - 20, 22); ball(base - 50, 16); ball(base - 74, 12);
  px("#2f3a78", cx - 14, base - 66, 28, 6); px("#f2c14e", cx - 14, base - 64, 28, 2); px("#2f3a78", cx + 6, base - 60, 8, 16);
  px("#0d1020", cx - 6, base - 78, 4, 4); px("#0d1020", cx + 4, base - 78, 4, 4); px("#e8892f", cx - 1, base - 73, 12, 4);
  px("#0d1020", cx - 1, base - 52, 4, 4); px("#0d1020", cx - 1, base - 42, 4, 4);
  px("#5c3820", cx - 32, base - 58, 18, 4); px("#5c3820", cx - 32, base - 66, 4, 8);
  px("#5c3820", cx + 14, base - 58, 18, 4); px("#5c3820", cx + 28, base - 66, 4, 8);
  px("#b8433a", cx - 12, base - 90, 24, 6); px("#b8433a", cx - 8, base - 96, 16, 6); px("#f4f8ff", cx - 3, base - 102, 6, 6);
}

/** A copy of a picture with a colour multiplied over it, keeping its own outline. */
export function multiplied(img: HTMLImageElement | HTMLCanvasElement, colour: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = img.width; c.height = img.height;
  const k = c.getContext("2d")!;
  k.drawImage(img, 0, 0);
  k.fillStyle = colour;
  k.globalCompositeOperation = "multiply";
  k.fillRect(0, 0, c.width, c.height);
  k.globalCompositeOperation = "destination-in";
  k.drawImage(img, 0, 0);
  return c;
}
