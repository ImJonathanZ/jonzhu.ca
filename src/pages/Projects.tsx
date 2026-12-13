import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { BackLink, NextLink, Scene } from "../components/Scene";
import { DialogueBox } from "../components/DialogueBox";
import { PixelArt } from "../components/PixelArt";
import { ProjectCard } from "../components/ProjectCard";
import { Tiles } from "../components/Tiles";
import { buildingIcons } from "../data/pixels";
import { projects } from "../data/projects";
import { hrefOf, site } from "../data/site";

export default function Projects() {
  const [picked, setPicked] = useState(projects[0].id);
  const current = projects.find((p) => p.id === picked) ?? projects[0];

  /* Deep links like /projects.html#zhubot open that item. */
  useEffect(() => {
    const h = window.location.hash.replace("#", "");
    if (projects.some((p) => p.id === h)) setPicked(h);
  }, []);

  const pick = (id: string) => {
    setPicked(id);
    if (window.innerWidth < 820) {
      /* On phones the details sit under the shelf: scroll to them once rendered. */
      requestAnimationFrame(() => document.getElementById(`d-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  };

  return (
    <Layout current="workshop" mainClassName="wrap">
      <BackLink />
      <Scene icon={buildingIcons.workshop} title="The Workshop">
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
          <DialogueBox who="SHOPKEEPER" text={current.keeper} className="keeper" />
        </div>
        <div className="details">
          {projects.map((p) => <ProjectCard key={p.id} project={p} hidden={p.id !== picked} />)}
        </div>
      </div>
      <section aria-labelledby="h-more">
        <h2 id="h-more">IN THE BACK ROOM</h2>
        <Tiles
          className="shelf-skills"
          items={[
            { label: "ONTECH MEETS", text: "A Next.js web app with password protected course rooms, built by a team of five." },
            { label: "FITNESS APP", text: <>A Flutter and Firebase workout app built by a team of three. <a href="https://github.com/ImJonathanZ/Fitness-App">Code</a></> },
            { label: "EVERYTHING ELSE", text: <>More experiments live on <a href={site.github}>my GitHub</a>.</> }
          ]}
        />
      </section>
      <NextLink href={hrefOf("music")}>NEXT: THE MUSIC HALL ►</NextLink>
    </Layout>
  );
}
