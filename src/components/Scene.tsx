import type { ReactNode } from "react";

/** The header of an inner page: the building from the town, its name and a short intro. */
export function Scene({ art, title, children }: { art: string; title: string; children: ReactNode }) {
  return (
    <div className="scene">
      <img src={art} alt="" />
      <div>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
    </div>
  );
}

export function BackLink({ href = "/", children = "◄ BACK TO TOWN" }: { href?: string; children?: ReactNode }) {
  return <a className="back" href={href}>{children}</a>;
}

export function NextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <p>
      <BackLink href={href}>{children}</BackLink>
    </p>
  );
}
