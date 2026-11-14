import type { Game } from "../../data";
import { Icon } from "./Icon";
import { Spot } from "./Spot";

export function GameCard({ g, onClick }: { g: Game; onClick?: () => void }) {
  return (
    <Spot as="article" className="gcard" onClick={onClick}>
      <div className="gcard__img">
        <img src={g.image} alt="" loading="lazy" />
        <span className="gcard__rating">
          <Icon name="star" size={13} /> {g.rating.toFixed(1)}
        </span>
      </div>
      <div className="gcard__body">
        <span className="mono muted">{g.genre}</span>
        <h3>{g.name}</h3>
        <div className="gcard__meta">
          <span>
            <i className="dot" /> {g.players} playing
          </span>
          <span>{g.platforms.join(" · ")}</span>
        </div>
      </div>
    </Spot>
  );
}

