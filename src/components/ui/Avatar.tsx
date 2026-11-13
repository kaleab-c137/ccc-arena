import React from "react";

export interface AvatarProps {
  initials: string;
  color?: string;
  online?: boolean;
  size?: number;
}

export function Avatar({ initials, color = "#4f7bff", online = false, size }: AvatarProps) {
  return (
    <span
      className={`avatar ${online ? "is-online" : ""}`}
      style={
        {
          "--avatar": color,
          width: size ? `${size}px` : undefined,
          height: size ? `${size}px` : undefined,
          fontSize: size ? `${size * 0.42}px` : undefined,
        } as React.CSSProperties
      }
    >
      <span className="avatar-text">{initials}</span>
      {online && <span className="avatar-dot" />}
    </span>
  );
}
