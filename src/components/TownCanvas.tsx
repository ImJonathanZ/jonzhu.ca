import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { createTown, type TownHandle, type TownHooks } from "../town/engine";
import type { Look, TimeOfDay } from "../town/palette";
import type { BuildingId } from "../town/map";
import { H, S, T, W } from "../town/map";

export interface TownCanvasHandle {
  setHover(id: BuildingId | null): void;
  /** Walk to a building, then go in. False when the town isn't running (no canvas support). */
  visit(id: BuildingId): boolean;
  look(): Look;
  setLook(look: Look): void;
}

interface Props extends TownHooks {
  time?: TimeOfDay;
  zoomed?: boolean;
  paused?: boolean;
}

/** The canvas the town is drawn on. The engine is plain TypeScript; React only mounts it. */
export const TownCanvas = forwardRef<TownCanvasHandle, Props>(function TownCanvas({ time, zoomed = false, paused = false, ...hooks }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const plates = useRef<HTMLCanvasElement>(null);
  const town = useRef<TownHandle | null>(null);
  /* Keep the latest callbacks without restarting the engine on every render. */
  const latest = useRef(hooks);
  latest.current = hooks;
  const zoomedRef = useRef(zoomed);
  zoomedRef.current = zoomed;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const cv = canvas.current;
    if (!cv?.getContext || !plates.current) return;
    town.current = createTown(cv, plates.current, {
      talk: (t) => latest.current.talk(t),
      mark: (id) => latest.current.mark(id),
      navigate: (href) => latest.current.navigate(href),
      secret: () => latest.current.secret()
    }, time, zoomedRef.current, pausedRef.current);
    return () => { town.current?.destroy(); town.current = null; };
  }, [time]);

  useEffect(() => {
    town.current?.setZoom(zoomed);
  }, [zoomed]);

  useEffect(() => {
    town.current?.setPaused(paused);
  }, [paused]);

  useImperativeHandle(ref, () => ({
    setHover: (id) => town.current?.setHover(id),
    visit: (id) => { if (!town.current) return false; town.current.visit(id); return true; },
    look: () => town.current?.look() ?? { time: "auto", season: "auto" },
    setLook: (look) => town.current?.setLook(look)
  }), []);

  return (
    <>
      <canvas
        id="map"
        ref={canvas}
        width={W * T * S}
        height={H * T * S}
        tabIndex={0}
        role="application"
        aria-roledescription="interactive pixel town"
        aria-label="A pixel town, lit for the visitor's time of day. Buildings: Library (About), Workshop (Projects), Post Office (Resume and contact), Music Hall (Music), with the CN Tower on the skyline. When focused, use arrow keys or WASD to walk and Enter to enter buildings, or use the shortcut links below the map."
      />
      <canvas id="plates" ref={plates} aria-hidden="true" />
    </>
  );
});
