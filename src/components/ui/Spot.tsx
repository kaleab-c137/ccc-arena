import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";

/** A card whose border and surface light up under the pointer. */
export function Spot({
  as: Tag = "div",
  className = "",
  children,
  ...rest
}: {
  as?: "div" | "article" | "button" | "a";
  className?: string;
  children: ReactNode;
  [key: string]: unknown;
}) {
  const onMove = (e: ReactPointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const Comp = Tag as "div";

  return (
    <Comp className={`spot ${className}`} onPointerMove={onMove} {...(rest as object)}>
      {children}
    </Comp>
  );
}

