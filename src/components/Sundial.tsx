import { useEffect, useRef } from "react";
import { scenes, type Look } from "../town/palette";

const times: Look["time"][] = ["auto", ...scenes];
const seasons: Look["season"][] = ["auto", "winter", "regular"];

interface Props {
  look: Look;
  onPick(look: Look): void;
  onClose(): void;
}

/** The town's hidden menu: pick the time of day and the season. Changes show at once. */
export function Sundial({ look, onPick, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);

  return (
    <dialog
      ref={dialog}
      className="box sundial"
      aria-labelledby="sundial-title"
      onClose={onClose}
      /* a click outside the box lands on the dialog itself */
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const out = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        if (e.target === e.currentTarget && out) e.currentTarget.close();
      }}
    >
      <button type="button" className="close" aria-label="Close" onClick={() => dialog.current?.close()}>✕</button>
      <h2 id="sundial-title">Town Sundial</h2>
      <fieldset>
        <legend>TIME OF DAY</legend>
        {times.map((time) => (
          <button type="button" key={time} aria-pressed={look.time === time} onClick={() => onPick({ ...look, time })}>{time}</button>
        ))}
      </fieldset>
      <fieldset>
        <legend>SEASON</legend>
        {seasons.map((season) => (
          <button type="button" key={season} aria-pressed={look.season === season} onClick={() => onPick({ ...look, season })}>{season}</button>
        ))}
      </fieldset>
    </dialog>
  );
}
