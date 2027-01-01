import { S, type Building } from "./map";
import { origin } from "./fx";

/*
 * The Music Hall's stage reacts to what is playing on Spotify.
 * Listening: the string lights chase to a steady beat, coloured spotlights sweep the rug
 * and Jonathan sings at the mic. Quiet: the stage is dimmed. The beat is a fixed tempo,
 * not the song's (the page can't hear it).
 * Points are in the building art's own pixels, like the animations in fx.ts.
 */
export interface StageLook {
  /** 0 to 1: how far "listening" has faded in */
  live: number;
  /** 0 to 1: how far the dimmed, quiet look has faded in */
  dim: number;
}

type Ctx = CanvasRenderingContext2D;
const u = 1 / S;
const snap = (v: number) => Math.round(v * S) / S;
const BEAT_MS = 500; /* 120 beats a minute */

/** The bulbs on the string of lights over the stage. */
const BULBS: [number, number][] = [
  [53, 113], [62, 116], [70, 118], [78, 120], [87, 121], [96, 122], [104, 122],
  [113, 122], [122, 121], [130, 120], [138, 118], [146, 116], [154, 113]
];
/** Everything inside the stage frame (curtains, band, rug), where the dimming goes. */
const FRAME: [number, number, number, number] = [22, 103, 168, 66];
/** The mic stand's foot on the rug. */
const MIC: [number, number] = [103, 164];
/** Where the three spotlights shine down from, and where they land on the rug. */
const BEAMS: { from: number; to: number; hue: number }[] = [
  { from: 70, to: 88, hue: 330 }, { from: 104, to: 104, hue: 45 }, { from: 138, to: 120, hue: 200 }
];

const tinted = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
/** A copy of the stage frame, painted night blue, to fade over the art for the quiet look. */
function darkFrame(img: HTMLImageElement): HTMLCanvasElement | null {
  const hit = tinted.get(img);
  if (hit) return hit;
  const [x, y, w, h] = FRAME;
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const g = cv.getContext("2d");
  if (!g) return null;
  g.imageSmoothingEnabled = false;
  g.drawImage(img, x, y, w, h, 0, 0, w, h);
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = "#0a0d24";
  g.fillRect(0, 0, w, h);
  tinted.set(img, cv);
  return cv;
}

export function drawStage(ctx: Ctx, b: Building, img: HTMLImageElement | undefined, me: HTMLImageElement | undefined, look: StageLook, now: number, reduce: boolean) {
  if (!img || (look.live <= 0 && look.dim <= 0)) return;
  const [ox, oy] = origin(b, img);
  const X = (ax: number) => ox + ax * u, Y = (ay: number) => oy + ay * u;
  const beat = reduce ? 0.5 : ((now % BEAT_MS) / BEAT_MS);
  /* a quick bright flash on each beat that fades away before the next */
  const kick = reduce ? 0.5 : Math.pow(1 - beat, 2.2);

  if (look.dim > 0) {
    const dark = darkFrame(img);
    if (dark) {
      ctx.globalAlpha = 0.5 * look.dim;
      ctx.drawImage(dark, X(FRAME[0]), Y(FRAME[1]), FRAME[2] * u, FRAME[3] * u);
      ctx.globalAlpha = 1;
    }
  }

  if (look.live > 0) {
    const k = look.live;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    /* spotlight beams: soft cones from the top of the stage down to the rug, each its own colour */
    BEAMS.forEach((bm, i) => {
      const sway = reduce ? 0 : Math.sin(now / 1300 + i * 2.1) * 9;
      const hue = (bm.hue + (reduce ? 0 : now / 40)) % 360;
      const topY = Y(106), botY = Y(164);
      const x0 = X(bm.from), x1 = X(bm.to + sway);
      const gr = ctx.createLinearGradient(0, topY, 0, botY);
      const a = (0.1 + 0.16 * kick) * k;
      gr.addColorStop(0, `hsla(${hue},90%,70%,${a.toFixed(3)})`);
      gr.addColorStop(1, `hsla(${hue},90%,60%,${(a * 0.25).toFixed(3)})`);
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.moveTo(x0 - 3, topY); ctx.lineTo(x0 + 3, topY);
      ctx.lineTo(x1 + 15, botY); ctx.lineTo(x1 - 15, botY);
      ctx.closePath(); ctx.fill();
      /* a pool of light where it lands */
      const pool = ctx.createRadialGradient(x1, botY, 1, x1, botY, 15);
      pool.addColorStop(0, `hsla(${hue},90%,65%,${(0.35 * k * (0.5 + 0.5 * kick)).toFixed(3)})`);
      pool.addColorStop(1, `hsla(${hue},90%,65%,0)`);
      ctx.fillStyle = pool; ctx.fillRect(x1 - 16, botY - 8, 32, 16);
    });
    /* the string lights chase left to right, one beat at a time */
    BULBS.forEach(([bx, by], i) => {
      const lead = reduce ? 0.6 : Math.max(0, 1 - ((((now / BEAT_MS) * 3 - i) % 13 + 13) % 13) / 3.2);
      const f = (0.25 + 0.75 * lead) * k;
      const x = X(bx), y = Y(by);
      const gr = ctx.createRadialGradient(x, y, 0.5, x, y, 6);
      gr.addColorStop(0, `rgba(255,214,120,${(0.8 * f).toFixed(3)})`);
      gr.addColorStop(1, "rgba(255,170,60,0)");
      ctx.fillStyle = gr; ctx.fillRect(x - 6, y - 6, 12, 12);
    });
    /* a warm wash over the whole stage on the beat */
    ctx.fillStyle = `rgba(255,150,70,${(0.05 * kick * k).toFixed(3)})`;
    ctx.fillRect(X(FRAME[0]), Y(FRAME[1]), FRAME[2] * u, FRAME[3] * u);
    ctx.restore();

    /* Jonathan at the mic: he bobs on the beat and the mic stand stays in front of him */
    if (me) {
      const cw = me.width / 4, ch = me.height / 4;
      const scale = 0.5; /* the town sprite is far bigger than the stage art, so he's drawn smaller */
      const w = cw * u * scale, h = ch * u * scale;
      const bob = reduce ? 0 : Math.round(kick * 2) * u;
      const feetY = Y(MIC[1] + 2), cx = X(MIC[0]);
      ctx.globalAlpha = Math.min(1, k * 1.4);
      /* shadow on the rug */
      ctx.fillStyle = "rgba(20,8,0,.25)"; ctx.fillRect(snap(cx - 3.5), snap(feetY - 1), 7, 1);
      ctx.drawImage(me, 0, 0, cw, ch, snap(cx - w / 2), snap(feetY - h - bob), w, h);
      /* the mic on its stand, just right of his chin, so it reads even with him in front of the art */
      const mx = cx + 3, my = feetY - h * 0.6;
      ctx.fillStyle = "#14141c"; ctx.fillRect(snap(mx - 0.25), snap(my + 1), 0.5, feetY - my - 1);
      ctx.fillStyle = "#14141c"; ctx.fillRect(snap(mx - 1), snap(my - 0.5), 2, 2);
      ctx.fillStyle = "#d7dae6"; ctx.fillRect(snap(mx - 0.5), snap(my), 1, 1);
      ctx.globalAlpha = 1;
    }
  }
}
