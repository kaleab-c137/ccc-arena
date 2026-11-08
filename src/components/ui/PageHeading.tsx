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
      <div>
        <span>{kicker}</span>
        <h1>{title}</h1>
        <p>{copy}</p>
      </div>
      {action}
    </header>
  );
}
