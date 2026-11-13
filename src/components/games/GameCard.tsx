import React, { useRef, useState } from "react";
import { Icon } from "../ui/Icon";
import type { Game } from "../../types";

export interface GameCardProps {
  game: Game;
  large?: boolean;
  index?: number;
}

export function GameCard({ game, large = false, index }: GameCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    // Mild, luxurious 3D tilt
    setTilt({
      x: -(y / (rect.height / 2)) * 7,
      y: (x / (rect.width / 2)) * 7,
    });
  };

  const handleMouseEnter = () => setHovered(true);
  const handleMouseLeave = () => {
    setHovered(false);
    setTilt({ x: 0, y: 0 });
  };

  const cardNum = index !== undefined ? String(index + 1).padStart(2, "0") : null;

  return (
    <article
      ref={cardRef}
      className={`game-card ${large ? "large" : ""} ${hovered ? "is-hovered" : ""}`}
      tabIndex={0}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: hovered
          ? `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(-4px)`
          : "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)",
        transition: hovered ? "transform 0.1s ease-out" : "transform 0.4s var(--ease)",
      }}
    >
      <div className="game-card-inner">
        <img src={game.image} alt={game.title} className="game-card-img" />
        <div className="image-shade" />

        {cardNum && <span className="game-card-num">{cardNum}</span>}
        <span className="platform">PC</span>

        <button className="round-action" aria-label={`Play ${game.title}`}>
          <Icon name="play" size={16} />
        </button>

        <div className="game-copy">
          <small className="game-genre">{game.genre.toUpperCase()}</small>
          <h3 className="game-title">{game.title}</h3>
          <p className="game-players">
            <span className="live-dot" />
            <span>{game.players}</span>
          </p>
        </div>
      </div>
    </article>
  );
}
