/* Page transition: a wave rolls up over the page carrying the next page's number and name. */
export function PageWipe({
  phase,
  label,
}: {
  phase: "idle" | "in" | "out";
  label: { n: string; name: string };
}) {
  return (
    <div className={`wipe is-${phase}`} aria-hidden="true">
      <svg className="wipe__wave wipe__wave--top" viewBox="0 0 800 100" preserveAspectRatio="none">
        <path d="M0,55 Q50,5 100,55 T200,55 T300,55 T400,55 T500,55 T600,55 T700,55 T800,55 V100 H0 Z" />
      </svg>
      <div className="wipe__label">
        <span className="mono">{label.n}</span>
        <strong>
          {label.name.split(" ").map((w, i) => (
            <span key={i} style={{ animationDelay: `${0.25 + i * 0.07}s` }}>
              {w}
            </span>
          ))}
        </strong>
      </div>
      <svg
        className="wipe__wave wipe__wave--bottom"
        viewBox="0 0 800 100"
        preserveAspectRatio="none"
      >
        <path d="M0,55 Q50,5 100,55 T200,55 T300,55 T400,55 T500,55 T600,55 T700,55 T800,55 V100 H0 Z" />
      </svg>
    </div>
  );
}

