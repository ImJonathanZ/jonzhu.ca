import { Layout } from "../components/Layout";
import { education, experience, resumeProjects, skills, summary, type ResumeEntry } from "../data/resume";
import { site } from "../data/site";

function Entry({ e }: { e: ResumeEntry }) {
  return (
    <div className="job">
      <header><b>{e.title}</b><span>{e.meta}</span></header>
      {e.points && <ul>{e.points.map((p, i) => <li key={i}>{p}</li>)}</ul>}
    </div>
  );
}

export default function Resume() {
  return (
    <Layout current="resume" mainClassName="sheet">
      <h1>{site.name}</h1>
      <div className="contact">
        <a href={`mailto:${site.email}`}>{site.email}</a>
        <a href={site.linkedin}>linkedin.com/in/jonathan-zhu25</a>
        <a href={site.github}>github.com/ImJonathanZ</a>
      </div>
      <p><a className="dl" href="/resume.pdf" download>DOWNLOAD PDF</a></p>
      <p>{summary}</p>
      <h2>EXPERIENCE</h2>
      {experience.map((e) => <Entry key={e.title} e={e} />)}
      <h2>PROJECTS</h2>
      {resumeProjects.map((e) => <Entry key={e.title} e={e} />)}
      <h2>EDUCATION</h2>
      {education.map((e) => <Entry key={e.title} e={e} />)}
      <h2>SKILLS</h2>
      <ul>
        {skills.map(([k, v]) => <li key={k}><b>{k}:</b> {v}</li>)}
      </ul>
    </Layout>
  );
}
