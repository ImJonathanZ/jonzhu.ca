import { useState } from "react";
import { Layout } from "../components/Layout";
import { BackLink, NextLink, Scene } from "../components/Scene";
import { Tiles } from "../components/Tiles";
import { NowPlaying } from "../components/NowPlaying";
import { TopCharts } from "../components/TopCharts";
import { useSpotify } from "../hooks/useSpotify";
import { buildingArt, meOnStage } from "../data/pixels";
import { games, offStage } from "../data/music";
import { hrefOf } from "../data/site";

export default function Music() {
  const [paused, setPaused] = useState(false);
  const spotify = useSpotify();

  return (
    <Layout current="music" mainClassName="wrap">
      <BackLink />
      <Scene art={buildingArt.music} title="The Music Hall">
        The fun side of town. Music is always on, whether I'm coding, lifting or commuting, and when it's not, I'm probably playing something.
      </Scene>
      <div className={`hall${paused ? " paused" : ""}`}>
        <div className="stagebox" role="img" aria-label="My pixel character on stage, wearing headphones, with music notes floating up">
          <div className="spot"></div>
          <img className="me" src={meOnStage} alt="" width={29} height={54} />
          <span className="note" aria-hidden="true" style={{ left: "30%", top: "40%" }}>♪</span>
          <span className="note" aria-hidden="true" style={{ left: "64%", top: "30%", animationDelay: ".9s" }}>♫</span>
          <span className="note" aria-hidden="true" style={{ left: "44%", top: "20%", animationDelay: "1.7s" }}>♪</span>
        </div>
        <NowPlaying spotify={spotify} paused={paused} onToggleMotion={() => setPaused((p) => !p)} />
      </div>

      <TopCharts top={spotify.top} />

      <section aria-labelledby="h-games">
        <h2 id="h-games">Currently Gaming</h2>
        <ul className="tags">{games.map((g) => <li key={g}>{g}</li>)}</ul>
      </section>

      <section aria-labelledby="h-off">
        <h2 id="h-off">Off Stage</h2>
        <Tiles items={offStage} className="offduty" />
      </section>
      <NextLink href={hrefOf("resume")}>Next: The Post Office</NextLink>
    </Layout>
  );
}
