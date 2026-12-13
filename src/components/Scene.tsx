import type { ReactNode } from "react";
import { PixelArt, type Rect } from "./PixelArt";

/** The header of an inner page: a little pixel building, its name and a short intro. */
export function Scene({ icon, title, children }: { icon: Rect[]; title: string; children: ReactNode }) {
  return (
    <div className="scene">
      <PixelArt rects={icon} size={[30, 30]} />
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
