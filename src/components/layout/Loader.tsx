import { useEffect, useState } from "react";

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Intro: the name rises, a counter runs, the curtain lifts. */
export function Loader({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0);
  const [out, setOut] = useState(false);

  useEffect(() => {
    if (reducedMotion()) {
      onDone();
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1500);
      setN(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setOut(true);
        window.setTimeout(onDone, 800);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  return (
    <div className={`loader ${out ? "is-out" : ""}`} aria-hidden="true">
      <div className="loader__name">
        {"CCC ARENA".split("").map((ch, i) => (
          <span key={i} style={{ animationDelay: `${0.05 * i}s` }}>
            {ch === " " ? "\u00a0" : ch}
          </span>
        ))}
      </div>
      <div className="loader__foot mono">
        <span>Season 03</span>
        <span>{String(n).padStart(3, "0")}</span>
      </div>
      <span className="loader__bar" style={{ transform: `scaleX(${n / 100})` }} />
    </div>
  );
}

