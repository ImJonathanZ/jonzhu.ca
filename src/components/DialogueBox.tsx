import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

interface Props {
  who: string;
  text: string;
  /** Type the text out a couple of letters at a time, like an RPG text box. */
  typewriter?: boolean;
  className?: string;
  children?: ReactNode;
}

/**
 * RPG style dialogue box. With the typewriter on, the visible text types out and a hidden
 * live region announces the full line once, so screen readers aren't spammed per letter.
 */
export function DialogueBox({ who, text, typewriter = false, className = "", children }: Props) {
  const reduce = usePrefersReducedMotion();
  const [shown, setShown] = useState(text);
  const [announce, setAnnounce] = useState("");
  const first = useRef(true);

  useEffect(() => {
    if (!typewriter) return;
    if (first.current) { first.current = false; return; }
    setAnnounce(text);
    if (reduce) { setShown(text); return; }
    let i = 0;
    setShown("");
    const id = window.setInterval(() => {
      i += 2;
      setShown(text.slice(0, i));
      if (i >= text.length) window.clearInterval(id);
    }, 18);
    return () => window.clearInterval(id);
  }, [text, typewriter, reduce]);

  return (
    <div className={`box dlg ${className}`.trim()}>
      <span className="who">{who}</span>
      {typewriter ? (
        <>
          <p>{shown}</p>
          <span className="sr" aria-live="polite">{announce}</span>
        </>
      ) : (
        <p aria-live="polite">{text}</p>
      )}
      {children}
    </div>
  );
}
