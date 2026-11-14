import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

export type IconName =
  | "arrow"
  | "arrowUp"
  | "bell"
  | "check"
  | "close"
  | "coins"
  | "menu"
  | "play"
  | "plus"
  | "search"
  | "send"
  | "spark"
  | "trophy"
  | "users"
  | "mic"
  | "telegram"
  | "star"
  | "pin"
  | "upload"
  | "edit";

const P: Record<IconName, ReactNode> = {
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  arrowUp: <path d="M8 16 16 8M9 8h7v7" />,
  bell: (
    <>
      <path d="M7 17h10l-1.3-2v-4a3.7 3.7 0 0 0-7.4 0v4L7 17Z" />
      <path d="M10 20h4" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  coins: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v5c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 11v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5" />
    </>
  ),
  menu: <path d="M4 8.5h16M4 15.5h16" />,
  play: <path d="m9 7 8 5-8 5V7Z" fill="currentColor" />,
  plus: <path d="M12 5v14M5 12h14" />,
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  send: <path d="m3 4 18 8-18 8 3-8-3-8Zm3 8h15" />,
  spark: (
    <path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7Z" />
  ),
  trophy: (
    <>
      <path d="M8 4h8v4c0 4-1.3 6-4 6s-4-2-4-6V4Z" />
      <path d="M8 6H4v2c0 2 1.3 3 4 3M16 6h4v2c0 2-1.3 3-4 3M12 14v4M8 21h8M9 18h6" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c.4-4 2.4-6 6-6s5.6 2 6 6" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M16 15c3.3-.1 5 1.5 5 4" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </>
  ),
  telegram: (
    <path
      d="M21.4 3.5 18.3 20c-.2 1.2-.9 1.5-1.9.9l-4.7-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.8 8.8-8c.4-.3-.1-.5-.6-.2L6 14l-4.7-1.5c-1-.3-1-1 .2-1.4L20.3 3c.9-.3 1.6.2 1.1.5Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  star: (
    <path
      d="m12 4 2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6L12 4Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  pin: (
    <>
      <path d="M12 21s-6-5.4-6-11a6 6 0 0 1 12 0c0 5.6-6 11-6 11Z" />
      <circle cx="12" cy="10" r="2" />
    </>
  ),
  upload: <path d="M12 16V4m-5 5 5-5 5 5M5 20h14" />,
  edit: <path d="m4 20 4-1 11-11-3-3L5 16l-1 4Z" />,
};

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {P[name]}
    </svg>
  );
}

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
    <span className="avatar" style={{ "--tone": tone, width: size, height: size } as CSSProperties}>
      {initials || name.slice(0, 2).toUpperCase()}
      {online !== undefined && <i className={online ? "on" : ""} />}
    </span>
  );
}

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

function useInView<T extends Element>(threshold = 0.4) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

/** Rolls a number up from zero once it is on screen. */
export function Counter({
  to,
  decimals = 0,
  suffix = "",
  prefix = "",
}: {
  to: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
}) {
  const [ref, seen] = useInView<HTMLSpanElement>(0.3);
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!seen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(to);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1400);
      const eased = 1 - Math.pow(1 - p, 4);
      setValue(to * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, to]);
  return (
    <span ref={ref} className="counter">
      {prefix}
      {value.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
}

/** Words rise one by one the first time the heading scrolls into view. */
export function Rise({
  text,
  as: Tag = "h2",
  className = "",
}: {
  text: string;
  as?: "h1" | "h2" | "p";
  className?: string;
}) {
  const [ref, seen] = useInView<HTMLHeadingElement>(0.35);
  const Comp = Tag as "h2";
  return (
    <Comp ref={ref} className={`rise ${seen ? "is-in" : ""} ${className}`}>
      {text.split(" ").map((w, i) => (
        <span key={`${w}-${i}`} className="rise__w">
          <span style={{ "--i": i } as CSSProperties}>{w}</span>
        </span>
      ))}
    </Comp>
  );
}

export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {row.map((item, i) => (
          <span key={i}>
            {item}
            <Icon name="spark" size={20} />
          </span>
        ))}
      </div>
    </div>
  );
}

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

export function PageHead({
  index,
  kicker,
  title,
  accent,
  lead,
  children,
}: {
  index: string;
  kicker: string;
  title: string;
  accent?: string;
  lead: string;
  children?: ReactNode;
}) {
  return (
    <header className="phead">
      <div className="phead__meta">
        <span className="mono">{index}</span>
        <span className="mono">{kicker}</span>
      </div>
      <h1 className="phead__title">
        <span className="phead__line">{title}</span>
        {accent && <em className="phead__line serif">{accent}</em>}
      </h1>
      <div className="phead__foot">
        <p>{lead}</p>
        {children}
      </div>
    </header>
  );
}

export function Chips<T extends string>({
  items,
  value,
  onChange,
  label,
}: {
  items: readonly T[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {items.map((it) => (
        <button
          key={it}
          className={value === it ? "is-on" : ""}
          aria-pressed={value === it}
          onClick={() => onChange(it)}
        >
          {it}
        </button>
      ))}
    </div>
  );
}
