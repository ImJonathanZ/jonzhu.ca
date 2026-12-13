import { getPalette, type TimeOfDay } from "./palette";
import { drawStatic, drawLights, drawMe, loadArt, FRAMES, type Art, type Facing } from "./draw";
import {
  T, S, W, H, byId, sign, start, walkable, findPath, buildingAt, buildingAtDoor, landmarkAt, hrefFor, prettyName,
  type Building, type BuildingId, type Tile
} from "./map";

export interface TownHooks {
  /** Show a line in the dialogue box */
  talk(text: string): void;
  /** Highlight a shortcut under the map (or none) */
  mark(id: BuildingId | null): void;
  /** Leave the town for a page */
  navigate(href: string): void;
}

export interface TownHandle {
  /** Light up a building, e.g. while its shortcut link is hovered or focused */
  setHover(id: BuildingId | null): void;
  /** Walk to a building and go in, as if it was clicked on the map */
  visit(id: BuildingId): void;
  destroy(): void;
}

const STEP_MS = 130;
const KEYS: Record<string, Tile> = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0], W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0]
};

/**
 * Runs the walkable town on a canvas: arrows or WASD to walk, Enter to go inside,
 * or click and tap to walk somewhere. The page's shortcut links work without any of this.
 */
export function createTown(cv: HTMLCanvasElement, hooks: TownHooks, time: TimeOfDay = "night"): TownHandle {
  const ctx = cv.getContext("2d")!;
  ctx.setTransform(S, 0, 0, S, 0, 0);
  ctx.imageSmoothingEnabled = false;
  const C = getPalette(time);
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  /* The ground, buildings and landmarks never move: draw them once, and again when the art arrives. */
  let art: Art = new Map();
  let alive = true;
  const bg = document.createElement("canvas");
  bg.width = W * T * S; bg.height = H * T * S;
  const paintBg = () => {
    const g = bg.getContext("2d")!;
    g.setTransform(S, 0, 0, S, 0, 0);
    g.imageSmoothingEnabled = false;
    drawStatic(g, C, art);
  };
  paintBg();
  loadArt().then((a) => { if (alive) { art = a; paintBg(); } }).catch(() => {});

  const me = { x: start[0], y: start[1], px: start[0], py: start[1], fx: start[0], fy: start[1], dir: "d" as Facing, t: 0, moving: false };
  let path: Tile[] = [];
  let autoEnter: Building | null = null;
  let here: Building | null = null;
  let hover: Building | null = null;
  let held: Tile | null = null;
  let touchy = false;
  let raf = 0;
  let leaving = 0;

  function stepTo(dx: number, dy: number, now: number) {
    me.dir = dx < 0 ? "l" : dx > 0 ? "r" : dy < 0 ? "u" : "d";
    const nx = me.x + dx, ny = me.y + dy;
    if (!walkable(nx, ny)) { bump(nx, ny); return; }
    me.px = me.x; me.py = me.y; me.x = nx; me.y = ny; me.t = now; me.moving = true;
  }

  function next(now: number) {
    const n = path.shift();
    if (n) { stepTo(n[0] - me.x, n[1] - me.y, now); return; }
    if (held) stepTo(held[0], held[1], now);
  }

  function bump(x: number, y: number) {
    const m = landmarkAt(x, y);
    if (x === sign[0] && y === sign[1]) hooks.talk("The sign says: jonzhu.ca, population 1. Open to visitors, recruiters especially.");
    else if (m) hooks.talk(m.say);
    else if (y === 2) hooks.talk("Just hedges up there, and the CN Tower over them. I'm from Toronto.");
  }

  function arrived() {
    const b = buildingAtDoor(me.x, me.y);
    if (b !== here) {
      here = b;
      if (b) { hooks.talk(b.say.replace("Press Enter", touchy ? "Tap again" : "Press Enter")); hooks.mark(b.id); }
      else if (!path.length) hooks.mark(hover ? hover.id : null);
    }
    if (b && autoEnter === b && !path.length) go(b);
  }

  function go(b: Building) {
    hooks.talk(`Heading into the ${prettyName(b)}...`);
    window.clearTimeout(leaving);
    leaving = window.setTimeout(() => hooks.navigate(hrefFor(b)), reduce ? 0 : 280);
  }

  function walkToBuilding(b: Building) {
    const p = findPath([me.x, me.y], b.door);
    if (!p) return;
    if (!p.length) { go(b); return; }
    path = p; autoEnter = b; held = null;
    hooks.talk(`Walking to the ${prettyName(b)}...`);
  }

  function frame(now: number) {
    ctx.drawImage(bg, 0, 0, W * T, H * T);
    drawLights(ctx, C, { now, reduce, art, lit: (b) => b === hover || b === here });
    if (me.moving) {
      const k = Math.min(1, (now - me.t) / STEP_MS);
      me.fx = me.px + (me.x - me.px) * k; me.fy = me.py + (me.y - me.py) * k;
      if (k >= 1) { me.moving = false; arrived(); }
    }
    if (!me.moving) next(now);
    const fr = me.moving ? Math.floor(now / 120) % FRAMES : 0;
    drawMe(ctx, C, art, me.fx * T, me.fy * T, me.dir, fr, now, reduce);
    raf = requestAnimationFrame(frame);
  }

  const tileAt = (e: PointerEvent): Tile => {
    const rc = cv.getBoundingClientRect();
    return [Math.floor(((e.clientX - rc.left) / rc.width) * W), Math.floor(((e.clientY - rc.top) / rc.height) * H)];
  };

  function onPointerDown(e: PointerEvent) {
    touchy = e.pointerType === "touch";
    const [tx, ty] = tileAt(e);
    const b = buildingAt(tx, ty);
    if (b) { if (here === b) go(b); else walkToBuilding(b); return; }
    const m = landmarkAt(tx, ty);
    if (m) { bump(tx, ty); return; }
    if (tx === sign[0] && ty === sign[1]) {
      const p0 = findPath([me.x, me.y], [sign[0], sign[1] + 1]);
      if (p0) path = p0;
      bump(sign[0], sign[1]);
      return;
    }
    const p = findPath([me.x, me.y], [tx, ty]);
    if (p) { path = p; autoEnter = null; held = null; }
  }

  function onPointerMove(e: PointerEvent) {
    const b = buildingAt(...tileAt(e));
    hover = b;
    cv.style.cursor = b ? "pointer" : "crosshair";
  }
  const onPointerLeave = () => { hover = null; };

  const mapVisible = () => { const rc = cv.getBoundingClientRect(); return rc.bottom > 60 && rc.top < innerHeight - 40; };
  const typingInField = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  };

  function onKeyDown(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey || typingInField(e)) return;
    const d = KEYS[e.key];
    if (d) {
      if (!mapVisible()) return;
      e.preventDefault();
      held = d; path = []; autoEnter = null;
      if (!me.moving) stepTo(d[0], d[1], performance.now());
      return;
    }
    const t = e.target as HTMLElement | null;
    if ((e.key === "Enter" || e.key === " ") && here && !t?.closest?.("a,button")) {
      e.preventDefault();
      go(here);
    }
  }
  function onKeyUp(e: KeyboardEvent) {
    const d = KEYS[e.key];
    if (d && held && held[0] === d[0] && held[1] === d[1]) held = null;
  }
  const onBlur = () => { held = null; };
  /* Coming back with the browser's back button restores the page from cache: forget the trip. */
  const onPageShow = (e: PageTransitionEvent) => { if (e.persisted) { here = null; path = []; autoEnter = null; } };

  cv.addEventListener("pointerdown", onPointerDown);
  cv.addEventListener("pointermove", onPointerMove);
  cv.addEventListener("pointerleave", onPointerLeave);
  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);
  window.addEventListener("pageshow", onPageShow);
  raf = requestAnimationFrame(frame);
  document.fonts?.load("8px Silkscreen").catch(() => {});

  return {
    setHover(id) { hover = id ? byId[id] : null; },
    visit(id) {
      const b = byId[id];
      /* Reduced motion skips the walk and goes straight in. */
      if (here === b || reduce) go(b); else walkToBuilding(b);
    },
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(leaving);
      cv.removeEventListener("pointerdown", onPointerDown);
      cv.removeEventListener("pointermove", onPointerMove);
      cv.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("pageshow", onPageShow);
    }
  };
}
