import { useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

/** A button that leans toward the pointer and settles back. */
export function Magnetic({
  children,
  className = "",
  onClick,
  href,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  href?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  const move = (e: ReactPointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.22;
    const y = (e.clientY - r.top - r.height / 2) * 0.3;
    el.style.transform = `translate(${x}px, ${y}px)`;
  };

  const leave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  if (href) {
    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        className={`btn magnetic ${className}`}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onPointerMove={move}
        onPointerLeave={leave}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      className={`btn magnetic ${className}`}
      onClick={onClick}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      {children}
    </button>
  );
}

