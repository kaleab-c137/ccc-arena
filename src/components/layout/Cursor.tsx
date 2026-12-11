import { useEffect, useRef } from "react";

export function Cursor() {
  const cursor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!finePointer.matches || !cursor.current) return;

    const element = cursor.current;
    document.documentElement.classList.add("has-custom-cursor");

    const move = (event: MouseEvent) => {
      element.style.left = `${event.clientX}px`;
      element.style.top = `${event.clientY}px`;
      element.classList.add("is-visible");
    };
    const leave = () => element.classList.remove("is-visible");
    const hover = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const interactive = target?.closest(
        'a, button, input, textarea, select, summary, label, [role="button"]',
      );
      element.classList.toggle("is-active", Boolean(interactive));
    };
    const press = () => element.classList.add("is-pressed");
    const release = () => element.classList.remove("is-pressed");

    window.addEventListener("mousemove", move, { passive: true });
    document.addEventListener("mouseleave", leave);
    document.addEventListener("mouseover", hover);
    document.addEventListener("mousedown", press);
    document.addEventListener("mouseup", release);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseleave", leave);
      document.removeEventListener("mouseover", hover);
      document.removeEventListener("mousedown", press);
      document.removeEventListener("mouseup", release);
    };
  }, []);

  return <div ref={cursor} className="custom-cursor" aria-hidden="true" />;
}
