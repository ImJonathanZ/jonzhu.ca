import { describe, expect, it } from "vitest";
import { areas } from "./map";
import { footprint, initialFleet, isNear, makeExhaust, parkingSpot, rideables } from "./rideables";

const def = rideables[0];

describe("rideables", () => {
  it("each one starts on clear ground with room beside it", () => {
    for (const v of initialFleet()) {
      const a = areas[v.area];
      for (const [x, y] of footprint(v)) expect(a.walkable(x, y), v.def.id).toBe(true);
      expect(parkingSpot(a, v.def, v.x, v.y, v.dir), v.def.id).not.toBeNull();
    }
  });

  it("blocks and frees the tiles it stands on", () => {
    const a = areas.town;
    expect(a.walkable(12, 10)).toBe(true);
    a.block(12, 10);
    expect(a.walkable(12, 10)).toBe(false);
    a.unblock(12, 10);
    expect(a.walkable(12, 10)).toBe(true);
  });

  it("can only be mounted from a tile beside it", () => {
    const v = initialFleet()[0];
    expect(isNear(v, v.x + 1, v.y)).toBe(true);
    expect(isNear(v, v.x + 1, v.y + 1)).toBe(false);
  });

  it("refuses to park in a doorway, on solid ground or where the road leaves the area", () => {
    const town = areas.town;
    expect(parkingSpot(town, def, ...town.buildings[0].door, "d")).toBeNull();
    expect(parkingSpot(town, def, 3, 4, "d")).toBeNull();
    expect(parkingSpot(town, def, 29, 8, "r")).toBeNull();
  });

  it("steps off behind where it was going, and never walls off a door", () => {
    expect(parkingSpot(areas.town, def, 12, 10, "r")).toEqual([11, 10]);
    /* one tile of the 2 wide road leaves the other row open; the whole corridor of the south road is 2 wide too */
    for (const b of areas.town.buildings) {
      const stand = parkingSpot(areas.town, def, 15, 16, "d");
      expect(stand).not.toBeNull();
      areas.town.block(15, 16);
      expect(areas.town.findPath(areas.town.start, b.door), b.id).not.toBeNull();
      areas.town.unblock(15, 16);
    }
  });

  it("ignores bad saved positions", () => {
    const fleet = initialFleet({ motorcycle: { area: "town", x: 3, y: 4, dir: "r" } });
    expect([fleet[0].x, fleet[0].y]).toEqual(def.spawn.at);
  });
});

describe("exhaust", () => {
  const ctx = () => { const rects: number[][] = []; return { rects, c: { fillRect: (...a: number[]) => rects.push(a), fillStyle: "", globalAlpha: 1 } as unknown as CanvasRenderingContext2D }; };

  it("lets go of puffs while moving, more slowly while idling, and never too many", () => {
    const moving = makeExhaust(), idle = makeExhaust();
    for (let t = 0; t < 400; t += 16) { moving.emit(def, 100, 100, "l", t, true); idle.emit(def, 100, 100, "l", t, false); }
    expect(moving.count()).toBeGreaterThan(idle.count());
    expect(idle.count()).toBe(1);
    const lots = makeExhaust();
    for (let t = 0; t < 5000; t += 60) lots.emit(def, 100, 100, "r", t, true);
    expect(lots.count()).toBe(3);
  });

  it("lets go behind the bike, whichever way it faces", () => {
    for (const dir of ["l", "r", "d", "u"] as const) {
      const e = makeExhaust(), { rects, c } = ctx();
      e.emit(def, 100, 100, dir, 0, true);
      e.draw(c, 0);
      expect(rects.length, dir).toBe(3); /* one puff is drawn as three rects: a round blob */
    }
    const right = makeExhaust(), left = makeExhaust(), r = ctx(), l = ctx();
    right.emit(def, 100, 100, "r", 0, true); right.draw(r.c, 0);
    left.emit(def, 100, 100, "l", 0, true); left.draw(l.c, 0);
    expect(r.rects[0][0]).toBeLessThan(100);
    expect(l.rects[0][0]).toBeGreaterThan(100);
  });

  it("fades away and can be cleared", () => {
    const e = makeExhaust(), { rects, c } = ctx();
    e.emit(def, 100, 100, "r", 0, true);
    e.draw(c, 5000);
    expect(rects).toHaveLength(0);
    expect(e.count()).toBe(0);
    e.emit(def, 100, 100, "r", 6000, true);
    e.clear();
    expect(e.count()).toBe(0);
  });
});