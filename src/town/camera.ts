import { H, S, T, W } from "./map";

/** Full world size in town pixels (480 x 288). */
export const WORLD_W = W * T;
export const WORLD_H = H * T;

/** Zoomed mobile viewport in town pixels (16 x 15 tiles = 256 x 240, 16:15 ratio). */
export const ZOOM_W = 16 * T;
export const ZOOM_H = 15 * T;

export interface Camera {
  /** Top-left of the visible window, in town pixels. */
  x: number;
  y: number;
  /** Width and height of the visible window, in town pixels. */
  w: number;
  h: number;
}

export const fullCamera = (): Camera => ({ x: 0, y: 0, w: WORLD_W, h: WORLD_H });

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Keep the camera window inside the map's bounds. */
export function clampCam(x: number, y: number, w: number, h: number): { x: number; y: number } {
  return {
    x: clamp(x, 0, Math.max(0, WORLD_W - w)),
    y: clamp(y, 0, Math.max(0, WORLD_H - h))
  };
}

/**
 * Camera origin centred on Jonathan's tile coordinates (fx, fy).
 * Biased slightly north because sprites, houses and nameplates rise above their tile,
 * and so the CN Tower skyline stays visible from the crossroads.
 */
export function followCam(fx: number, fy: number, w: number, h: number): { x: number; y: number } {
  const cx = (fx + 0.5) * T;
  const cy = (fy - 1.5) * T;
  return clampCam(cx - w / 2, cy - h / 2, w, h);
}

/** Snap camera coordinates to the real pixel grid (1 / S town px) so pixel art never shimmers. */
export function snapCam(cam: Camera): Camera {
  return {
    x: Math.round(cam.x * S) / S,
    y: Math.round(cam.y * S) / S,
    w: cam.w,
    h: cam.h
  };
}

/** Convert a normalised pointer position [0..1] inside the canvas to a world tile. */
export function tileFromViewport(nx: number, ny: number, cam: Camera): [number, number] {
  const wx = cam.x + nx * cam.w;
  const wy = cam.y + ny * cam.h;
  return [Math.floor(wx / T), Math.floor(wy / T)];
}
