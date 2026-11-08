import React from "react";

export interface AvatarProps {
  initials: string;
  color?: string;
  online?: boolean;
}

export function Avatar({ initials, color = "#8b5cf6", online = false }: AvatarProps) {
  return (
    <span className="avatar" style={{ "--avatar": color } as React.CSSProperties}>
      {initials}
      {online && <i />}
    </span>
  );
}
