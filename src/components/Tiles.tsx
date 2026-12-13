import type { Tile } from "../data/library";

/** A grid of small labelled panels (skill scrolls, off duty notes and so on). */
export function Tiles({ items, className }: { items: Tile[]; className: "shelf-skills" | "offduty" }) {
  return (
    <div className={className}>
      {items.map((t) => (
        <div key={t.label}>
          <b>{t.label}</b>
          {t.text}
        </div>
      ))}
    </div>
  );
}
