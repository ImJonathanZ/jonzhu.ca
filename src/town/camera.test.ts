import { describe, expect, it } from "vitest";
import { S, T, areas } from "./map";
import { WORLD_H, WORLD_W, ZOOM_H, ZOOM_W, clampCam, followCam, fullCamera, snapCam, tileFromViewport } from "./camera";

describe("town camera", () => {
  it("clamps the zoomed viewport inside world bounds", () => {
    expect(clampCam(-50, -30, ZOOM_W, ZOOM_H)).toEqual({ x: 0, y: 0 });
    expect(clampCam(999, 999, ZOOM_W, ZOOM_H)).toEqual({ x: WORLD_W - ZOOM_W, y: WORLD_H - ZOOM_H });
  });

  it("frames Jonathan at the town crossroads with the CN Tower skyline in view", () => {
    const [sx, sy] = areas.town.start;
    const pos = followCam(sx, sy, ZOOM_W, ZOOM_H);
    /* Top edge starts at y = 0 so the sky and CN Tower stay visible on load */
    expect(pos.y).toBe(0);
    expect(pos.x).toBeGreaterThan(0);
    expect(pos.x).toBeLessThan(WORLD_W - ZOOM_W);
    /* Jonathan is horizontally centred in the viewport */
    const mePx = (sx + 0.5) * T;
    expect(mePx - pos.x).toBeCloseTo(ZOOM_W / 2);
  });

  it("pans down to the bottom edge when Jonathan walks to the lower row", () => {
    const pos = followCam(5, 15, ZOOM_W, ZOOM_H);
    expect(pos.x).toBe(0);
    expect(pos.y).toBe(WORLD_H - ZOOM_H);
  });

  it("snaps camera offsets to the real pixel grid", () => {
    const snapped = snapCam({ x: 10.3, y: 20.8, w: ZOOM_W, h: ZOOM_H });
    expect(snapped.x * S).toBe(Math.round(snapped.x * S));
    expect(snapped.y * S).toBe(Math.round(snapped.y * S));
  });

  it("maps viewport pointer coordinates to world tiles in both full and zoomed views", () => {
    const full = fullCamera();
    expect(tileFromViewport(0, 0, full)).toEqual([0, 0]);
    expect(tileFromViewport(0.5, 0.5, full)).toEqual([15, 9]);

    const zoomed = { x: 10 * T, y: 2 * T, w: ZOOM_W, h: ZOOM_H };
    expect(tileFromViewport(0, 0, zoomed)).toEqual([10, 2]);
    expect(tileFromViewport(0.5, 0.5, zoomed)).toEqual([18, 9]);
  });
});
