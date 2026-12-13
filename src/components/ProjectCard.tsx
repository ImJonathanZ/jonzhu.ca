import type { Project } from "../data/projects";

/** One project's detail panel in the Workshop. */
export function ProjectCard({ project: p, hidden }: { project: Project; hidden: boolean }) {
  return (
    <article className="detail box" id={`d-${p.id}`} hidden={hidden}>
      <span className="kind">{p.kind}</span>
      <h3>{p.title}</h3>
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
      <div className="stack">{p.stack.map((s) => <span key={s}>{s}</span>)}</div>
      {p.links && (
        <div className="links">{p.links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}</div>
      )}
    </article>
  );
}
