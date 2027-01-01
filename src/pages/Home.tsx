import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { Layout } from "../components/Layout";
import { DialogueBox } from "../components/DialogueBox";
import { TownCanvas, type TownCanvasHandle } from "../components/TownCanvas";
import { TownTip } from "../components/TownTip";
import { TimeStone } from "../components/TimeStone";
import { useSpotify } from "../hooks/useSpotify";
import { projects } from "../data/projects";
import { hrefOf } from "../data/site";
import { byId, type BuildingId } from "../town/map";
import type { Look } from "../town/palette";

const INTRO = "Hey, welcome to my town! I'm a data analyst and software developer finishing my MEng at Waterloo. Walk into a building, or pick a place below.";

/* In map reading order: top row, then bottom row. Each tab wears its house colour. */
const places: { id: BuildingId; label: string; href: string }[] = [
  { id: "library", label: "Library (About)", href: hrefOf("library") },
  { id: "workshop", label: "Workshop (Projects)", href: hrefOf("workshop") },
  { id: "post", label: "Post Office (Resume)", href: hrefOf("resume") },
  { id: "music", label: "Music Hall", href: hrefOf("music") }
];

const quickFacts: [string, ReactNode][] = [
  ["Latest role", "Data Analyst, City of Toronto"],
  ["Studying", "MEng ECE, Waterloo, to Apr 2027"],
  ["Degree", "BSc CS, Ontario Tech, Highest Distinction"],
  ["Looking for", <>Data and software roles · <a href={hrefOf("resume")}>resume</a></>]
];

export default function Home() {
  const [line, setLine] = useState(INTRO);
  const [marked, setMarked] = useState<BuildingId | null>(null);
  const town = useRef<TownCanvasHandle>(null);
  /* What's playing, for the Music Hall stage. undefined means not known (no API, still loading, or unreachable). */
  const spotify = useSpotify({ top: false });
  const song = spotify.status === "ready" ? (spotify.now ? { live: spotify.now.live, title: spotify.now.title, artists: spotify.now.artists } : null) : undefined;
  const songKey = song ? `${song.live}|${song.title}|${song.artists}` : String(song);
  const songMemo = useMemo(() => song, [songKey]); // eslint-disable-line react-hooks/exhaustive-deps

  /* On narrow mobile screens, default to the zoomed follow-camera with a toggle to see the full town. */
  const [narrow, setNarrow] = useState(false);
  const [mobileFull, setMobileFull] = useState(false);
  const [paused, setPaused] = useState(false);
  const [keysEnabled, setKeysEnabled] = useState(true);
  useEffect(() => {
    const mql = window.matchMedia?.("(max-width: 640px)");
    if (!mql) return;
    const sync = () => setNarrow(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, []);
  const zoomed = narrow && !mobileFull;

  /* the hidden menu: null until the dog has been petted three times */
  const [stone, setStone] = useState<Look | null>(null);
  const secret = useCallback(() => setStone(town.current?.look() ?? null), []);
  const pickLook = (look: Look) => { town.current?.setLook(look); setStone(look); };

  const talk = useCallback((text: string) => setLine(text), []);
  const navigate = useCallback((href: string) => { window.location.href = href; }, []);
  const hover = (id: BuildingId | null) => () => town.current?.setHover(id);
  /* A plain click on a place walks there first, like clicking the house on the map.
     Modified clicks (new tab, etc.) keep normal link behaviour. */
  const visit = (id: BuildingId) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (town.current?.visit(id)) e.preventDefault();
  };

  return (
    <Layout current="town">
      <div className="town">
        <div className="stage">
          <div className={`map-frame${mobileFull ? " full" : ""}`}>
            <TownCanvas ref={town} zoomed={zoomed} paused={paused} keysEnabled={keysEnabled} nowPlaying={songMemo} talk={talk} mark={setMarked} navigate={navigate} secret={secret} />
            {/* inside the map's frame, so it sits on the town and never over the dialogue box */}
            <TownTip keysEnabled={keysEnabled} dismissed={stone !== null} />
            {stone && <TimeStone look={stone} onPick={pickLook} onClose={() => setStone(null)} />}
          </div>
          <div className="stage-bar">
            <h1 className="title-plate">Jonathan Zhu</h1>
            <div className="stage-controls">
              <button
                type="button"
                className="cam-toggle"
                onClick={() => setMobileFull((f) => !f)}
                aria-pressed={mobileFull}
                aria-label={mobileFull ? "Zoom in on Jonathan" : "Show full town map"}
              >
                {mobileFull ? "Zoom In" : "Full Map"}
              </button>
              <button
                type="button"
                className="keys-toggle"
                onClick={() => setKeysEnabled((k) => !k)}
                aria-pressed={keysEnabled}
                aria-label="Keyboard walking controls (arrows and WASD)"
              >
                {keysEnabled ? "Keys: On" : "Keys: Off"}
              </button>
              <button
                type="button"
                className="motion-toggle"
                onClick={() => setPaused((p) => !p)}
                aria-pressed={paused}
                aria-label={paused ? "Resume town animations" : "Pause town animations"}
              >
                {paused ? "Play" : "Pause"}
              </button>
            </div>
          </div>
          <div className="hint" aria-hidden="true">{keysEnabled ? "Arrows / WASD or tap to walk" : "Tap to walk"}</div>
        </div>

        <DialogueBox who="Jonathan" text={line} typewriter>
          <ul className="choices">
            {places.map((p) => (
              <li key={p.id}>
                <a
                  href={p.href}
                  style={{ "--house": byId[p.id].wall2 } as CSSProperties}
                  className={marked === p.id ? "on" : undefined}
                  onClick={visit(p.id)}
                  onMouseEnter={hover(p.id)}
                  onFocus={hover(p.id)}
                  onMouseLeave={hover(null)}
                  onBlur={hover(null)}
                >
                  {p.label}
                </a>
              </li>
            ))}
          </ul>
        </DialogueBox>

        <section className="recruiter" aria-label="Quick facts">
          {quickFacts.map(([label, value]) => (
            <div key={label}><b>{label}</b><span>{value}</span></div>
          ))}
        </section>

        {/* Only shown on wide screens, in the space to the right of the map */}
        <aside className="bench" aria-labelledby="bench-title">
          <h2 id="bench-title">On the workbench</h2>
          {projects.slice(0, 3).map((p) => (
            <a key={p.id} href={`${hrefOf("workshop")}#${p.id}`}>
              <b>{p.shelfKind}</b>
              <span>{p.title}</span>
            </a>
          ))}
        </aside>
      </div>
    </Layout>
  );
}
