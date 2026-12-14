import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { createTown, type TownHandle, type TownHooks } from "../town/engine";
import type { TimeOfDay } from "../town/palette";
import type { BuildingId } from "../town/map";
import { H, S, T, W } from "../town/map";

export interface TownCanvasHandle {
  setHover(id: BuildingId | null): void;
  /** Walk to a building, then go in. False when the town isn't running (no canvas support). */
  visit(id: BuildingId): boolean;
}

interface Props extends TownHooks {
  time?: TimeOfDay;
}

/** The canvas the town is drawn on. The engine is plain TypeScript; React only mounts it. */
export const TownCanvas = forwardRef<TownCanvasHandle, Props>(function TownCanvas({ time, ...hooks }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const plates = useRef<HTMLCanvasElement>(null);
  const town = useRef<TownHandle | null>(null);
  /* Keep the latest callbacks without restarting the engine on every render. */
  const latest = useRef(hooks);
  latest.current = hooks;

  useEffect(() => {
    const cv = canvas.current;
    if (!cv?.getContext || !plates.current) return;
    town.current = createTown(cv, plates.current, {
      talk: (t) => latest.current.talk(t),
      mark: (id) => latest.current.mark(id),
      navigate: (href) => latest.current.navigate(href)
    }, time);
    return () => { town.current?.destroy(); town.current = null; };
  }, [time]);

  useImperativeHandle(ref, () => ({
    setHover: (id) => town.current?.setHover(id),
    visit: (id) => { if (!town.current) return false; town.current.visit(id); return true; }
  }), []);

  return (
    <>
      <canvas
        id="map"
        ref={canvas}
        width={W * T * S}
        height={H * T * S}
        aria-label="A pixel town, lit for the visitor's time of day. Buildings: Library (About), Workshop (Projects), Post Office (Resume and contact), Music Hall (Music), with the CN Tower on the skyline. Walk east along the main road to reach a rec field with a gym, a volleyball court and a dumpling place. Use the links below the map to visit them."
      />
      <canvas id="plates" ref={plates} aria-hidden="true" />
    </>
  );
});
