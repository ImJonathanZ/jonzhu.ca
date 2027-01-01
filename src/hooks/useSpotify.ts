import { useEffect, useState } from "react";
import { loadNow, loadTop, spotifyApi, type NowPlaying, type TopStats } from "../data/spotify";

export interface SpotifyState {
  /** off: no API set up. loading: first answer pending. ready: have data. down: the API couldn't be reached. */
  status: "off" | "loading" | "ready" | "down";
  now: NowPlaying | null;
  top: TopStats | null;
}

const POLL_MS = 20_000;

/** Loads the stats in the browser only (the prerendered page always starts at "off" or "loading"). */
export function useSpotify({ top = true }: { top?: boolean } = {}): SpotifyState {
  const [state, setState] = useState<SpotifyState>({ status: spotifyApi ? "loading" : "off", now: null, top: null });

  useEffect(() => {
    if (!spotifyApi) return;
    const stop = new AbortController();
    let timer: number | undefined;

    const poll = async () => {
      try {
        const now = await loadNow(stop.signal);
        setState((s) => ({ ...s, status: "ready", now }));
      } catch {
        if (!stop.signal.aborted) setState((s) => (s.now ? s : { ...s, status: "down" }));
      }
    };
    /* Keep the board fresh while the tab is visible, and catch up the moment it comes back. */
    const schedule = () => {
      window.clearInterval(timer);
      if (!document.hidden) timer = window.setInterval(poll, POLL_MS);
    };
    const onVisible = () => { if (!document.hidden) void poll(); schedule(); };

    void poll();
    schedule();
    if (top) loadTop(stop.signal).then((stats) => setState((s) => ({ ...s, top: stats })), () => {});
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stop.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [top]);

  return state;
}
