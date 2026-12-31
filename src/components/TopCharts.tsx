/* "On Repeat": my top artists and tracks from Spotify, plus the last few plays. Renders
   nothing until the stats arrive, so the page never shows an empty or fake chart. */
import { useState } from "react";
import { ranges, type Range, type TopStats } from "../data/spotify";

type Kind = "artists" | "tracks";
const SHOWN = 8;

function Thumb({ src }: { src: string | null }) {
  return src ? <img className="rank-art" src={src} alt="" width={44} height={44} loading="lazy" /> : <span className="rank-art" aria-hidden="true"></span>;
}

export function TopCharts({ top }: { top: TopStats | null }) {
  const [kind, setKind] = useState<Kind>("artists");
  const [range, setRange] = useState<Range>("short");
  if (!top) return null;

  const rows = kind === "artists"
    ? top.artists[range].slice(0, SHOWN).map((a) => ({ key: a.name, title: a.name, sub: "", url: a.url, image: a.image }))
    : top.tracks[range].slice(0, SHOWN).map((t) => ({ key: `${t.title}-${t.artists}`, title: t.title, sub: t.artists, url: t.url, image: t.image }));

  return (
    <>
      <section aria-labelledby="h-repeat">
        <h2 id="h-repeat">On Repeat</h2>
        <div className="chart-tabs" role="group" aria-label="Chart type">
          {(["artists", "tracks"] as const).map((k) => (
            <button key={k} type="button" className="hall-motion" aria-pressed={kind === k} onClick={() => setKind(k)}>
              {k === "artists" ? "Artists" : "Tracks"}
            </button>
          ))}
          <span className="chart-gap" aria-hidden="true"></span>
          {ranges.map((r) => (
            <button key={r.id} type="button" className="hall-motion" aria-pressed={range === r.id} onClick={() => setRange(r.id)}>
              {r.label}
            </button>
          ))}
        </div>
        <ol className="rank" aria-live="polite">
          {rows.map((r, i) => (
            <li key={r.key}>
              <span className="rank-n" aria-hidden="true">{i + 1}</span>
              <Thumb src={r.image} />
              <span className="rank-text">
                <a href={r.url} target="_blank" rel="noopener noreferrer">{r.title}</a>
                {r.sub && <small>{r.sub}</small>}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {top.recent.length > 0 && (
        <section aria-labelledby="h-recent">
          <h2 id="h-recent">Recently Played</h2>
          <ul className="rank recent">
            {top.recent.slice(0, 5).map((t, i) => (
              <li key={`${t.title}-${i}`}>
                <Thumb src={t.image} />
                <span className="rank-text">
                  <a href={t.url} target="_blank" rel="noopener noreferrer">{t.title}</a>
                  <small>{t.artists}</small>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
