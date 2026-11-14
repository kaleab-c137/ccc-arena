import { useEffect, useRef, useState, type CSSProperties } from "react";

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

