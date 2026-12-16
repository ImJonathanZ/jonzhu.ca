/*
 * The "Now playing" board in the Music Hall. Spotify isn't connected yet, so it shows a
 * placeholder. When it is, this is the one component to change: fetch the stats here
 * (or from a small serverless endpoint, since a static site can't hold the API secret).
 */
export function NowPlaying({ paused = false, onToggleMotion }: { paused?: boolean; onToggleMotion?: () => void }) {
  return (
    <div className="box">
      <h2>Now Playing</h2>
      <p className="ph">
        <b>Spotify stats are on their way.</b> This board will show my top artists and tracks, refreshed automatically once I hook up the Spotify API. Until then, the stage is all yours.
      </p>
      <div className="eq" aria-hidden="true">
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
