import { Avatar } from "../ui/Avatar";
import { Icon } from "../ui/Icon";
import type { Player } from "../../types";

export interface PlayerCardProps {
  player: Player;
  isAdded: boolean;
  onToggleAdd: (name: string) => void;
}

export function PlayerCard({ player, isAdded, onToggleAdd }: PlayerCardProps) {
  return (
    <article className="player-card">
      <div className="match-score">
        {player.match}%<span>match</span>
      </div>
      <Avatar initials={player.initials} color={player.color} online={player.online} />
      <h3>{player.name}</h3>
      <p>{player.game}</p>
      <div className="player-tags">
        <span>Competitive</span>
        <span>Team player</span>
        <span>EN · AM</span>
      </div>
      <div className="player-stats">
        <div>
          <b>1.42</b>
          <span>K/D</span>
        </div>
        <div>
          <b>58%</b>
          <span>WIN RATE</span>
        </div>
        <div>
          <b>1.8K</b>
          <span>HOURS</span>
        </div>
      </div>
      <button className={isAdded ? "added" : ""} onClick={() => onToggleAdd(player.name)}>
        {isAdded ? (
          <>
            <Icon name="check" /> Request sent
          </>
        ) : (
          <>
            <Icon name="plus" /> Add friend
          </>
        )}
      </button>
    </article>
  );
}
