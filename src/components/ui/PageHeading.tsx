import React from "react";

export interface PageHeadingProps {
  kicker: string;
  title: string;
  copy: string;
  action?: React.ReactNode;
}

export function PageHeading({ kicker, title, copy, action }: PageHeadingProps) {
  return (
    <header className="page-heading">
      <div className="page-heading-copy">
        <span className="page-kicker">{kicker}</span>
        <h1 className="page-title">{title}</h1>
        <p className="page-desc">{copy}</p>
      </div>
      {action && <div className="page-heading-action">{action}</div>}
    </header>
  );
}
