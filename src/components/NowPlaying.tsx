/*
 * The "Now playing" board in the Music Hall. It reads live data from the Spotify stats API
 * (api/README.md). Until that API is set up, or if it is unreachable, it shows a friendly
 * placeholder instead of fake numbers.
 */
import { useEffect, useState } from "react";
import { clock, liveProgress, type NowPlaying as Track } from "../data/spotify";
import type { SpotifyState } from "../hooks/useSpotify";

function Playing({ now }: { now: Track }) {
  /* Move the bar every second between polls, so it feels live without hammering the API. */
  const [at, setAt] = useState(() => now.asOf);
  useEffect(() => {
    setAt(Date.now());
    if (!now.live) return;
    const t = window.setInterval(() => setAt(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [now]);
  const progress = liveProgress(now, at);

  return (
    <div className="np">
      <p className={`np-badge${now.live ? " live" : ""}`}>
        <span aria-hidden="true" className="np-dot"></span>
        {now.live ? "Listening now" : "Last played"}
      </p>
      <div className="np-row">
        {now.image && <img className="np-art" src={now.image} alt="" width={72} height={72} />}
        <div className="np-text">
          <a className="np-title" href={now.url} target="_blank" rel="noopener noreferrer">{now.title}</a>
          <p className="np-artist">{now.artists}</p>
          <p className="np-album">{now.album}</p>
        </div>
      </div>
      {now.live && (
        <div className="np-bar" role="progressbar" aria-label="Track progress" aria-valuemin={0} aria-valuemax={now.durationMs} aria-valuenow={Math.round(progress)} aria-valuetext={`${clock(progress)} of ${clock(now.durationMs)}`}>
          <i style={{ width: `${(progress / now.durationMs) * 100}%` }}></i>
        </div>
      )}
    </div>
  );
}

export function NowPlaying({ spotify, paused = false, onToggleMotion }: { spotify: SpotifyState; paused?: boolean; onToggleMotion?: () => void }) {
  const { status, now } = spotify;
  const playing = status === "ready" && now?.live === true;
  return (
    <div className="box">
      <h2>Now Playing</h2>
      {now && status === "ready" ? (
        <Playing now={now} />
      ) : status === "loading" ? (
        <p className="ph">Tuning in…</p>
      ) : status === "down" ? (
        <p className="ph"><b>The board is taking a break.</b> My Spotify stats couldn't be reached just now. Try again in a bit.</p>
      ) : status === "ready" ? (
        <p className="ph"><b>Nothing playing right now.</b> Check back soon.</p>
      ) : (
        <p className="ph">
          <b>Spotify stats are on their way.</b> This board will show what I'm listening to, plus my top artists and tracks, refreshed automatically. Until then, the stage is all yours.
        </p>
      )}
      <div className={`eq${(status === "ready" || status === "down") && !playing ? " rest" : ""}`} aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => <i key={i}></i>)}
      </div>
      {onToggleMotion && (
        <button
          type="button"
          className="hall-motion"
          aria-pressed={paused}
          onClick={onToggleMotion}
        >
          {paused ? "Resume motion" : "Pause motion"}
        </button>
      )}
    </div>
  );
}
