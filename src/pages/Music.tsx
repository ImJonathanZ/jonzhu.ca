import { Layout } from "../components/Layout";
import { BackLink, NextLink, Scene } from "../components/Scene";
import { PixelArt } from "../components/PixelArt";
import { Tiles } from "../components/Tiles";
import { NowPlaying } from "../components/NowPlaying";
import { buildingIcons, meOnStage } from "../data/pixels";
import { games, offStage } from "../data/music";
import { hrefOf } from "../data/site";

export default function Music() {
  return (
    <Layout current="music" mainClassName="wrap">
      <BackLink />
      <Scene icon={buildingIcons.music} title="The Music Hall">
        The fun side of town. Music is always on, whether I'm coding, lifting or commuting, and when it's not, I'm probably playing something.
      </Scene>
      <div className="hall">
        <div className="stagebox" role="img" aria-label="My pixel character on stage, wearing headphones, with music notes floating up">
          <div className="spot"></div>
          <PixelArt className="me" rects={meOnStage} size={[16, 22]} />
          <span className="note" style={{ left: "30%", top: "40%" }}>♪</span>
          <span className="note" style={{ left: "64%", top: "30%", animationDelay: ".9s" }}>♫</span>
          <span className="note" style={{ left: "44%", top: "20%", animationDelay: "1.7s" }}>♪</span>
        </div>
        <NowPlaying />
      </div>

      <section aria-labelledby="h-games">
        <h2 id="h-games">CURRENTLY PLAYING</h2>
        <div className="tags">{games.map((g) => <span key={g}>{g}</span>)}</div>
      </section>

      <section aria-labelledby="h-off">
        <h2 id="h-off">OFF STAGE</h2>
        <Tiles items={offStage} className="offduty" />
      </section>
      <NextLink href={hrefOf("resume")}>NEXT: THE POST OFFICE ►</NextLink>
    </Layout>
  );
}
