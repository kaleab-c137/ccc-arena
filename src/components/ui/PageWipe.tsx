import React, { useEffect, useState } from "react";
import type { Page } from "../../types";

const PAGE_NUMBERS: Record<Page, string> = {
  Home: "01",
  "Discover Games": "02",
  "GameGuide AI": "03",
  Players: "04",
  "Looking for Group": "05",
  Tournaments: "06",
  Live: "07",
  Communities: "08",
  Messages: "09",
  "Developer Hub": "10",
  Profile: "11",
  Admin: "12",
};

export interface PageWipeProps {
  targetPage: Page | null;
  onWipeComplete: () => void;
}

export function PageWipe({ targetPage, onWipeComplete }: PageWipeProps) {
  const [phase, setPhase] = useState<"idle" | "in" | "out">("idle");
  const [displayPage, setDisplayPage] = useState<Page | null>(null);

  useEffect(() => {
    if (!targetPage) return;

    setDisplayPage(targetPage);
    setPhase("in");

    const timerIn = setTimeout(() => {
      setPhase("out");
    }, 450);

    const timerDone = setTimeout(() => {
      setPhase("idle");
      onWipeComplete();
    }, 950);

    return () => {
      clearTimeout(timerIn);
      clearTimeout(timerDone);
    };
  }, [targetPage, onWipeComplete]);

  if (phase === "idle" || !displayPage) return null;

  const num = PAGE_NUMBERS[displayPage] || "01";
  const name = displayPage.toUpperCase();

  return (
    <div className={`wipe ${phase === "in" ? "in run" : phase === "out" ? "out" : ""}`}>
      <svg
        className="wipe-wave top"
        viewBox="0 0 800 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0,55 Q50,5 100,55 T200,55 T300,55 T400,55 T500,55 T600,55 T700,55 T800,55 V100 H0 Z" />
      </svg>
      <div className="wipe-label">
        <span className="wipe-num">STAGE {num}</span>
        <h2 className="wipe-name">
          {name.split("").map((char, i) => (
            <span
              key={i}
              className="reel"
              style={{
                display: "inline-block",
                animationDelay: `${i * 0.02}s`,
              }}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
        </h2>
      </div>
      <svg
        className="wipe-wave bottom"
        viewBox="0 0 800 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0,55 Q50,5 100,55 T200,55 T300,55 T400,55 T500,55 T600,55 T700,55 T800,55 V100 H0 Z" />
      </svg>
    </div>
  );
}

