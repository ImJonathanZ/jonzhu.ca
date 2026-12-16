import type { Project } from "../data/projects";

/** One project's detail panel in the Workshop. */
export function ProjectCard({ project: p, hidden }: { project: Project; hidden: boolean }) {
  return (
    <article className="detail box" id={`d-${p.id}`} hidden={hidden} tabIndex={-1}>
      <span className="kind">{p.kind}</span>
      <h2>{p.title}</h2>
      {p.body.map((para, i) => <p key={i}>{para}</p>)}
      {p.note && <p className="ph">{p.note}</p>}
      {p.result && <div className="res">{p.result}</div>}
      {p.youtubeId && (
        <div className="video">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${p.youtubeId}`}
            title={p.videoTitle ?? p.title}
            loading="lazy"
            allow="encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
      <ul className="stack" aria-label="Technologies">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
      {p.links && (
        <div className="links">
          {p.links.map((l) => (
            <a key={l.href} href={l.href}>{l.label}<span aria-hidden="true">►</span></a>
          ))}
        </div>
      )}
    </article>
  );
}
