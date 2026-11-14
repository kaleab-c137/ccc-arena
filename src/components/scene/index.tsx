import { lazy, Suspense } from "react";

const LazyScene = lazy(() => import("./ArenaScene"));

export function ArenaScene({
  mode,
  className = "",
}: {
  mode?: "controller" | "orb";
  className?: string;
}) {
  return (
    <Suspense fallback={<div className={`arena-scene ${className}`} aria-hidden="true" />}>
      <LazyScene mode={mode} className={className} />
    </Suspense>
  );
}

export default ArenaScene;

