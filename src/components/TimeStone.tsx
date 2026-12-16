import { useEffect, useRef } from "react";
import { scenes, type Look } from "../town/palette";

const times: Look["time"][] = ["auto", ...scenes];
const seasons: Look["season"][] = ["auto", "winter", "regular"];

interface Props {
  look: Look;
  onPick(look: Look): void;
  onClose(): void;
}

/** The town's hidden menu, a nod to Doctor Strange: pick the time of day and the season. Changes show at once.
    It sits inside the map's frame, centred on the town, so it never covers the dialogue box. It is not modal
    (a modal dialog lives in the top layer and can't be placed over the map), so Escape, a click outside and
    giving focus back are done here. */
export function TimeStone({ look, onPick, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const before = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    before.current = document.activeElement as HTMLElement | null;
    d.show();
    (d.querySelector<HTMLElement>("[aria-pressed=true]") ?? d).focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") d.close(); };
    const onDown = (e: PointerEvent) => { if (!d.contains(e.target as Node)) d.close(); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);

  const closed = () => {
    /* give focus back to where it was, unless the visitor has already moved it elsewhere */
    const was = before.current, now = document.activeElement;
    if (was?.isConnected && (now === document.body || dialog.current?.contains(now))) was.focus({ preventScroll: true });
    onClose();
  };

  return (
    <dialog ref={dialog} className="box time-stone" aria-labelledby="time-stone-title" tabIndex={-1} onClose={closed}>
      <button type="button" className="close" aria-label="Close" onClick={() => dialog.current?.close()}><span aria-hidden="true">✕</span></button>
      <h2 id="time-stone-title">Time Stone</h2>
      <p>Bend time over the town. Use it wisely, the multiverse is watching.</p>
      <fieldset>
        <legend>Time of day</legend>
        {times.map((time) => (
          <button type="button" key={time} aria-pressed={look.time === time} onClick={() => onPick({ ...look, time })}>{time}</button>
        ))}
      </fieldset>
      <fieldset>
        <legend>Season</legend>
        {seasons.map((season) => (
          <button type="button" key={season} aria-pressed={look.season === season} onClick={() => onPick({ ...look, season })}>{season}</button>
        ))}
      </fieldset>
    </dialog>
  );
}
