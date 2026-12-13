import { describe, expect, it } from "vitest";
import { buildings, buildingAt, findPath, start, walkable, sign, windowsOf } from "./map";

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
    const path = findPath(start, [24, 6])!;
    let [x, y] = start;
    for (const [nx, ny] of path) {
      expect(Math.abs(nx - x) + Math.abs(ny - y)).toBe(1);
      expect(walkable(nx, ny)).toBe(true);
      [x, y] = [nx, ny];
    }
    /* 10 across the main road, then 4 up to the Workshop door */
    expect(path).toHaveLength(14);
  });

  it("returns an empty path when already there and null for solid tiles", () => {
    expect(findPath(start, start)).toEqual([]);
    expect(findPath(start, sign)).toBeNull();
    expect(findPath(start, [0, 0])).toBeNull();
  });

  it("treats the name plate row above a building as part of it", () => {
    const lib = buildings.find((b) => b.id === "library")!;
    expect(buildingAt(lib.x, lib.y - 1)).toBe(lib);
    expect(buildingAt(14, 10)).toBeNull();
  });

  it("never puts a window over a door", () => {
    for (const b of buildings) {
      for (const [wx] of windowsOf(b)) expect(Math.abs(wx + 5 - (b.door[0] * 16 + 8))).toBeGreaterThanOrEqual(14);
    }
  });
});
