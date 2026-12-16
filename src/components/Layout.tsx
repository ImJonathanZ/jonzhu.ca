import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { nav, site, type PageId } from "../data/site";
import { buildings } from "../town/map";

/* Each page's nav tab carries the colour of its house in the town. */
const houseColour = (id: PageId) => buildings.find((b) => b.page === id)?.wall2;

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
        <a className="brand" href="/"><i aria-hidden="true"></i>{site.domain}</a>
        <nav aria-label="Pages">
          {nav.map((n) => (
            <a
              key={n.id}
              href={n.href}
              aria-current={n.id === current ? "page" : undefined}
              style={houseColour(n.id) ? ({ "--house": houseColour(n.id) } as CSSProperties) : undefined}
            >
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
