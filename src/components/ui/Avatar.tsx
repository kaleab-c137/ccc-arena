import type { CSSProperties } from "react";

export function Avatar({
  name,
  tone = "#a3e635",
  online,
  size = 40,
}: {
  name: string;
  tone?: string;
  online?: boolean;
  size?: number;
}) {
  const initials = name
    .replace(/[^A-Za-z ]/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <span
      className="avatar"
      style={{ "--tone": tone, width: size, height: size } as CSSProperties}
    >
      {initials || name.slice(0, 2).toUpperCase()}
      {online !== undefined && <i className={online ? "on" : ""} />}
    </span>
  );
}
