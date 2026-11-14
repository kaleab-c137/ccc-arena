export function Pips({ filled, size }: { filled: number; size: number }) {
  return (
    <span className="pips" aria-label={`${filled} of ${size} filled`}>
      {Array.from({ length: size }, (_, i) => (
        <i key={i} className={i < filled ? "on" : ""} />
      ))}
    </span>
  );
}

