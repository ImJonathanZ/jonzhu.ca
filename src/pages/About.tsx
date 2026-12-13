import { Layout } from "../components/Layout";
import { BackLink, NextLink, Scene } from "../components/Scene";
import { Tiles } from "../components/Tiles";
import { buildingIcons } from "../data/pixels";
import { books, offDuty, skillScrolls } from "../data/library";
import { hrefOf } from "../data/site";

export default function About() {
  return (
    <Layout current="library" mainClassName="wrap">
      <BackLink />
      <Scene icon={buildingIcons.library} title="The Library">
        Hi, I'm Jonathan. I turn messy data into dashboards and pipelines people actually use, and I build software on the side because it's fun. Every job and degree so far is a book on this shelf.
      </Scene>

      <section aria-labelledby="h-shelf">
        <h2 id="h-shelf">THE SHELF</h2>
        <div className="books">
          {books.map((b) => (
            <article className="book box" key={b.vol}>
              <div><span className="vol">VOL. {b.vol}</span><span className="yr">{b.year}</span></div>
              <div>
                <h3>{b.title}<small>{b.where}</small></h3>
                <ul>{b.points.map((p, i) => <li key={i}>{p}</li>)}</ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="h-skills">
        <h2 id="h-skills">SKILL SCROLLS</h2>
        <Tiles items={skillScrolls} className="shelf-skills" />
      </section>

      <section aria-labelledby="h-off">
        <h2 id="h-off">OFF DUTY</h2>
        <Tiles items={offDuty} className="offduty" />
      </section>
      <NextLink href={hrefOf("workshop")}>NEXT: THE WORKSHOP ►</NextLink>
    </Layout>
  );
}
