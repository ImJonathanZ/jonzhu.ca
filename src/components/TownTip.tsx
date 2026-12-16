import { useCallback, useEffect, useState } from "react";

const ENTER_DELAY_MS = 250;
const AUTO_HIDE_MS = 10_000;
const FADE_MS = 220;

interface Props {
  keysEnabled: boolean;
  /** Dismiss immediately when another overlay (like the Time Stone) opens over the map. */
  dismissed?: boolean;
}

/** Small translucent control tip shown on the town screen on load; press to dismiss or auto-hides after 10 seconds. */
export function TownTip({ keysEnabled, dismissed = false }: Props) {
  const [phase, setPhase] = useState<"open" | "closing" | "gone">("open");

  const dismiss = useCallback(() => {
    setPhase((p) => (p === "open" ? "closing" : p));
  }, []);

  useEffect(() => {
    if (dismissed) dismiss();
  }, [dismissed, dismiss]);

  useEffect(() => {
    if (phase === "open") {
      const id = window.setTimeout(dismiss, ENTER_DELAY_MS + AUTO_HIDE_MS);
      return () => window.clearTimeout(id);
    }
    if (phase === "closing") {
      const id = window.setTimeout(() => setPhase("gone"), FADE_MS);
      return () => window.clearTimeout(id);
    }
  }, [phase, dismiss]);

  if (phase === "gone") return null;

  return (
    <button
      type="button"
      className={`town-tip${phase === "closing" ? " closing" : ""}`}
      onClick={dismiss}
    >
      <span className="tip-text">
        <strong>Tap</strong> to move me around
        {keysEnabled && (
          <>
            , or press <kbd>WASD</kbd> / <kbd>Arrow keys</kbd>
          </>
        )}
      </span>
      <span className="sr"> — press to dismiss</span>
      <span className="tip-x" aria-hidden="true">✕</span>
      <span className="tip-bar" aria-hidden="true" />
    </button>
  );
}
