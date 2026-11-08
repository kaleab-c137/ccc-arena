import { Icon } from "../ui/Icon";
import type { Game } from "../../types";

export interface GameCardProps {
  game: Game;
  large?: boolean;
}

export function GameCard({ game, large = false }: GameCardProps) {
  return (
    <article className={`game-card ${large ? "large" : ""}`} tabIndex={0}>
      <img src={game.image} alt="" />
      <div className="image-shade" />
      <span className="platform">PC</span>
      <button className="round-action" aria-label={`Play ${game.title}`}>
        <Icon name="play" size={17} />
      </button>
      <div className="game-copy">
        <small>{game.genre}</small>
        <h3>{game.title}</h3>
        <p>
          <i className="live-dot" />
          {game.players}
        </p>
      </div>
    </article>
  );
}
