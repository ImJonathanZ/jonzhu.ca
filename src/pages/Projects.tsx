import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { BackLink, NextLink, Scene } from "../components/Scene";
import { DialogueBox } from "../components/DialogueBox";
import { PixelArt } from "../components/PixelArt";
import { ProjectCard } from "../components/ProjectCard";
import { Tiles } from "../components/Tiles";
import { buildingArt } from "../data/pixels";
import { projects } from "../data/projects";
import { hrefOf, site } from "../data/site";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export default function Projects() {
  const reduce = usePrefersReducedMotion();
  const [picked, setPicked] = useState(projects[0].id);
  const [status, setStatus] = useState("");
  const current = projects.find((p) => p.id === picked) ?? projects[0];

  /* Deep links like /projects#zhubot open that item. */
  useEffect(() => {
    const h = window.location.hash.replace("#", "");
    if (projects.some((p) => p.id === h)) setPicked(h);
  }, []);

  const pick = (id: string) => {
    setPicked(id);
    const next = projects.find((p) => p.id === id);
    if (next) setStatus(`Showing ${next.title}`);
    if (window.innerWidth < 820) {
      /* On phones the details sit under the shelf: scroll and move focus once rendered. */
      requestAnimationFrame(() => {
        const el = document.getElementById(`d-${id}`);
        el?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        el?.focus({ preventScroll: true });
      });
    }
  };

  return (
    <Layout current="workshop" mainClassName="wrap">
      <BackLink />
      <Scene art={buildingArt.workshop} title="The Workshop">
        Things I've built: research, data science, full stack apps, a Discord bot and a couple of games. Pick an item off the shelf.
      </Scene>
      <div className="shop">
        <div>
          <div className="items" role="group" aria-label="Projects">
            {projects.map((p) => (
              <button
                key={p.id}
                className="item"
                type="button"
                aria-pressed={p.id === picked}
                aria-controls={`d-${p.id}`}
                onClick={() => pick(p.id)}
              >
                <PixelArt rects={p.icon} size={[16, 16]} />
                <b>{p.shelfName}</b>
                <span>{p.shelfKind}</span>
              </button>
            ))}
          </div>
          <DialogueBox who="Shopkeeper" text={current.keeper} className="keeper" />
        </div>
        <div className="details">
          <span className="sr" role="status" aria-live="polite" aria-atomic="true">{status}</span>
          {projects.map((p) => <ProjectCard key={p.id} project={p} hidden={p.id !== picked} />)}
        </div>
      </div>
      <section aria-labelledby="h-more">
        <h2 id="h-more">In the Back Room</h2>
        <Tiles
          className="shelf-skills"
          items={[
            { label: "OnTech Meets", text: "A Next.js web app with password protected course rooms, built by a team of five." },
            { label: "Fitness App", text: <>A Flutter and Firebase workout app built by a team of three. <a href="https://github.com/ImJonathanZ/Fitness-App">Fitness App code</a></> },
            { label: "Everything Else", text: <>More experiments live on <a href={site.github}>my GitHub</a>.</> }
          ]}
        />
      </section>
      <NextLink href={hrefOf("music")}>Next: The Music Hall</NextLink>
    </Layout>
  );
}
