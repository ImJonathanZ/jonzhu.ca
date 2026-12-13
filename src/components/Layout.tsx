import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { nav, site, type PageId } from "../data/site";

interface Props {
  current?: PageId;
  mainClassName?: string;
  mainStyle?: CSSProperties;
  children: ReactNode;
}

export function Layout({ current, mainClassName, mainStyle, children }: Props) {
  return (
    <>
      <a className="skip sr" href="#main">Skip to content</a>
      <Header current={current} />
      <main id="main" className={mainClassName} style={mainStyle}>
        {children}
      </main>
      <Footer />
    </>
  );
}

function Header({ current }: { current?: PageId }) {
  return (
    <header className="top">
      <div className="wrap">
        <a className="brand" href="/"><i></i>{site.domain}</a>
        <nav aria-label="Pages">
          {nav.map((n) => (
            <a key={n.id} href={n.href} aria-current={n.id === current ? "page" : undefined}>
              {n.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  /* The build bakes in the build year; the browser corrects it after load. */
  const [year, setYear] = useState(2026);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return (
    <footer className="wrap">
      © <span>{year}</span> {site.name} · <a href={`mailto:${site.email}`}>{site.email}</a> · <a href={site.linkedin}>LinkedIn</a> · <a href={site.github}>GitHub</a>
    </footer>
  );
}
