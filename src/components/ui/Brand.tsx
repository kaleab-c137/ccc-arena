import React from "react";

export interface BrandProps {
  compact?: boolean;
  onClick?: () => void;
}

export function Brand({ compact = false, onClick }: BrandProps) {
  return (
    <div className="brand-wrap">
      <button className="brand" aria-label="CCC Arena home" onClick={onClick}>
        <span className="brand-ava">
          <span className="brand-mark">
            <i />
            <i />
            <i />
          </span>
        </span>
        {!compact && (
          <span className="brand-details">
            <span className="brand-name">
              CCC<b>ARENA</b>
            </span>
            <span className="brand-state">
              <i>●</i> ONLINE
            </span>
          </span>
        )}
      </button>
    </div>
  );
}
