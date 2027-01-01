import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { createTown, type StageSong, type TownHandle, type TownHooks } from "../town/engine";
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
  keysEnabled?: boolean;
  /** What's playing on Spotify (null: nothing, undefined: not known yet), shown on the Music Hall stage */
  nowPlaying?: StageSong | null;
}

/** The canvas the town is drawn on. The engine is plain TypeScript; React only mounts it. */
export const TownCanvas = forwardRef<TownCanvasHandle, Props>(function TownCanvas({ time, zoomed = false, paused = false, keysEnabled = true, nowPlaying, ...hooks }, ref) {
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
  const keysRef = useRef(keysEnabled);
  keysRef.current = keysEnabled;

  useEffect(() => {
    const cv = canvas.current;
    if (!cv?.getContext || !plates.current) return;
    town.current = createTown(cv, plates.current, {
      talk: (t) => latest.current.talk(t),
      mark: (id) => latest.current.mark(id),
      navigate: (href) => latest.current.navigate(href),
      secret: () => latest.current.secret()
    }, time, zoomedRef.current, pausedRef.current, keysRef.current);
    return () => { town.current?.destroy(); town.current = null; };
  }, [time]);

  useEffect(() => {
    town.current?.setZoom(zoomed);
  }, [zoomed]);

  useEffect(() => {
    town.current?.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    town.current?.setKeys(keysEnabled);
  }, [keysEnabled]);

  /* Re-applied when the engine restarts (it restarts when the time of day changes). */
  useEffect(() => {
    town.current?.setNowPlaying(nowPlaying);
  }, [nowPlaying, time]);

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
        role="img"
        aria-label="A pixel town, lit for the visitor's time of day. Buildings: Library (About), Workshop (Projects), Post Office (Resume and contact), Music Hall (Music), with the CN Tower on the skyline. Walk east along the main road to reach a rec field with a gym, a volleyball court and a dumpling place. Use the links below the map to visit them, or turn off keyboard walking with the Keys button."
      />
      <canvas id="plates" ref={plates} aria-hidden="true" />
    </>
  );
});
