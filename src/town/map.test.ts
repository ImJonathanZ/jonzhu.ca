import { describe, expect, it } from "vitest";
import { buildings, buildingAt, findPath, landmarks, landmarkAt, start, walkable, sign } from "./map";

describe("town map", () => {
  it("starts on a walkable plaza tile", () => {
    expect(walkable(...start)).toBe(true);
  });

  it("can reach every building's door from the start", () => {
    for (const b of buildings) {
      const path = findPath(start, b.door);
      expect(path, b.id).not.toBeNull();
      expect(path!.at(-1)).toEqual(b.door);
    }
  });

  it("finds a shortest path made of single steps", () => {
    const path = findPath(start, [22, 7])!;
    let [x, y] = start;
    for (const [nx, ny] of path) {
      expect(Math.abs(nx - x) + Math.abs(ny - y)).toBe(1);
      expect(walkable(nx, ny)).toBe(true);
      [x, y] = [nx, ny];
    }
    /* 8 across the main road, then 2 up to the Workshop door */
    expect(path).toHaveLength(10);
  });

  it("returns an empty path when already there and null for solid tiles", () => {
    expect(findPath(start, start)).toEqual([]);
    expect(findPath(start, sign)).toBeNull();
    expect(findPath(start, [0, 0])).toBeNull();
  });

  it("counts a roof in the hedge row as part of its building, but not the road above a house", () => {
    const lib = buildings.find((b) => b.id === "library")!;
    expect(buildingAt(lib.x, lib.y - 1)).toBe(lib);
    const post = buildings.find((b) => b.id === "post")!;
    expect(buildingAt(post.x, post.y - 1)).toBeNull();
    expect(buildingAt(14, 9)).toBeNull();
  });

  it("puts every door on the bottom row of its building, next to a path", () => {
    for (const b of buildings) {
      expect(b.door[1], b.id).toBe(b.y + b.h - 1);
      expect(walkable(b.door[0], b.door[1] + 1), b.id).toBe(true);
    }
  });

  it("keeps landmarks solid and off the roads", () => {
    for (const m of landmarks) {
      for (let y = m.y; y < m.y + m.h; y++) for (let x = m.x; x < m.x + m.w; x++) {
        expect(walkable(x, y)).toBe(false);
        expect(landmarkAt(x, y)).toBe(m);
      }
    }
  });
});
