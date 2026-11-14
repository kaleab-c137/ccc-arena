import type { ReactNode } from "react";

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

