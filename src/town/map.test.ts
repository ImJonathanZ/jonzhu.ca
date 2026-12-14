import { describe, expect, it } from "vitest";
import { W, areas, arrival, buildings } from "./map";

const { town, park } = areas;

describe("town map", () => {
  it("starts on a walkable tile", () => {
    expect(town.walkable(...town.start)).toBe(true);
    expect(park.walkable(...park.start)).toBe(true);
  });

  it("has every building in town, and can reach every door from the start", () => {
    expect(town.buildings).toEqual(buildings);
    for (const b of buildings) {
      const path = town.findPath(town.start, b.door);
      expect(path, b.id).not.toBeNull();
      expect(path!.at(-1)).toEqual(b.door);
    }
  });

  it("finds a shortest path made of single steps", () => {
    const path = town.findPath(town.start, [25, 7])!;
    let [x, y] = town.start;
    for (const [nx, ny] of path) {
      expect(Math.abs(nx - x) + Math.abs(ny - y)).toBe(1);
      expect(town.walkable(nx, ny)).toBe(true);
      [x, y] = [nx, ny];
    }
    /* 11 across the main road, then 2 up to the Workshop door */
    expect(path).toHaveLength(13);
  });

  it("returns an empty path when already there and null for solid tiles", () => {
    expect(town.findPath(town.start, town.start)).toEqual([]);
    expect(town.findPath(town.start, town.signs[0].at)).toBeNull();
    expect(town.findPath(town.start, [0, 0])).toBeNull();
  });

  it("keeps the scenery solid and clear of the roads", () => {
    for (const d of town.decor!) {
      for (let y = d.y; y < d.y + d.h; y++) for (let x = d.x; x < d.x + d.w; x++) {
        expect(town.walkable(x, y), d.art).toBe(false);
        expect(y === 8 || y === 9 || x === 14 || x === 15, d.art).toBe(false);
      }
    }
  });

  it("counts a roof in the hedge row as part of its building, but not the road above a house", () => {
    const lib = buildings.find((b) => b.id === "library")!;
    expect(town.buildingAt(lib.x, lib.y - 1)).toBe(lib);
    const post = buildings.find((b) => b.id === "post")!;
    expect(town.buildingAt(post.x, post.y - 1)).toBeNull();
    expect(town.buildingAt(14, 9)).toBeNull();
  });

  it("puts every door on the bottom row of its building, next to a path", () => {
    for (const b of buildings) {
      expect(b.door[1], b.id).toBe(b.y + b.h - 1);
      expect(town.walkable(b.door[0], b.door[1] + 1), b.id).toBe(true);
    }
  });
});

describe("the rec field", () => {
  it("keeps the food place, the gym and the volleyball court there, solid and off the road", () => {
    expect(park.landmarks.map((m) => m.id).sort()).toEqual(["court", "food", "gym"]);
    expect(town.landmarks).toHaveLength(0);
    for (const m of park.landmarks) {
      for (let y = m.y; y < m.y + m.h; y++) for (let x = m.x; x < m.x + m.w; x++) {
        expect(park.walkable(x, y)).toBe(false);
        expect(park.landmarkAt(x, y)).toBe(m);
      }
    }
  });

  it("connects to town both ways along the main road", () => {
    for (const y of [8, 9]) {
      const east = town.exitFrom(W - 1, y, 1)!;
      expect(east.to).toBe("park");
      const [ax, ay] = arrival(east, y);
      expect(park.walkable(ax, ay)).toBe(true);
      const west = park.exitFrom(0, y, -1)!;
      expect(west.to).toBe("town");
      const [bx, by] = arrival(west, y);
      expect(town.walkable(bx, by)).toBe(true);
    }
    expect(town.exitFrom(W - 1, 5, 1)).toBeNull();
    expect(town.exitFrom(0, 8, -1)).toBeNull();
    expect(town.exitFrom(14, 9, 1)).toBeNull();
  });

  it("can walk from where you arrive to the far end of the road", () => {
    expect(park.findPath([0, 8], [27, 9])).not.toBeNull();
  });

  it("lets a rough tap near the edge, or the signpost, lead off the map", () => {
    for (const [x, y] of [[29, 9], [28, 8], [27, 10], [29, 6], [28, 11]] as const) {
      const way = town.exitNear(x, y)!;
      expect(way.exit.to).toBe("park");
      expect(town.walkable(...way.edge)).toBe(true);
      expect(town.findPath([14, 9], way.edge)).not.toBeNull();
    }
    expect(town.exitNear(29, 15)).toBeNull();
    expect(town.exitNear(20, 9)).toBeNull();
    expect(town.exitNear(1, 9)).toBeNull();
    for (const area of [town, park]) {
      for (const sg of area.signs.filter((s) => s.to)) {
        const way = area.exitNear(sg.at[0], sg.at[1], sg.to)!;
        expect(way.exit.to).toBe(sg.to);
        expect(area.findPath(area.start, way.edge)).not.toBeNull();
      }
    }
    expect(park.exitNear(1, 8)!.exit.to).toBe("town");
  });
});

describe("clicking a landmark", () => {
  it("has a spot to walk to, on open ground right beside it", () => {
    for (const m of park.landmarks) {
      const [x, y] = m.spot;
      expect(park.findPath(park.start, m.spot), m.id).not.toBeNull();
      expect(x >= m.x && x < m.x + m.w, m.id).toBe(true);
      expect(y === m.y - 1 || y === m.y + m.h, m.id).toBe(true);
    }
  });
});

describe("the dog", () => {
  it("can be walked up to, from a spot right beside it", () => {
    const dog = town.dog!;
    const [x, y] = dog.spot;
    expect(town.findPath(town.start, dog.spot)).not.toBeNull();
    expect(town.dogAt(x, y)).toBe(dog);
    expect(town.walkable(x, y)).toBe(true);
    expect(town.dogAt(x - 1, y)).toBe(dog);
    expect(town.walkable(x - 1, y)).toBe(false);
    expect(park.dogAt(x, y)).toBeNull();
  });
});
