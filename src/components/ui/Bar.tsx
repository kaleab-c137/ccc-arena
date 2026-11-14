import type { CSSProperties } from "react";

export function Bar({ value, max = 100 }: { value: number; max?: number }) {
  return (
    <span className="bar">
      <i style={{ "--w": `${Math.min(100, (value / max) * 100)}%` } as CSSProperties} />
    </span>
  );
}

