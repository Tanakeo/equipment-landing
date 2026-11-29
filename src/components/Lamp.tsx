import { useEffect, useRef } from "react";
import { useSite } from "../i18n";
import { mountPullCord } from "./pullCord";
import { useReducedMotion } from "../motion/useReducedMotion";
export default function Lamp({
  onChange,
}: {
  onChange: (light: boolean) => void;
}) {
  const site = useSite();
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => mountPullCord(ref.current!, onChange), [onChange, reduced]);
  return (
    <aside className="lamp-area" aria-label={site.ui.themeChoice}>
      <div ref={ref} className="lamp-scene">
        <div className="room theme-dark" aria-hidden="true" />
        <div className="room theme-light" aria-hidden="true" />
        <button
          className="grab"
          role="switch"
          aria-checked={document.documentElement.dataset.theme !== "dark"}
          aria-label={site.ui.lightTheme}
          aria-describedby="lamp-hint"
        />
      </div>
      <span id="lamp-hint">
        {site.ui.lampHint.split("\n").map((line, i) => (
          <span className="hint-line" key={i}>
            {line}
          </span>
        ))}{" "}
      </span>
    </aside>
  );
}
