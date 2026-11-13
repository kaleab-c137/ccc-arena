import { Icon } from "../ui/Icon";
import type { Tournament } from "../../types";

export interface TournamentCardProps {
  tournament: Tournament;
}

export function TournamentCard({ tournament }: TournamentCardProps) {
  const [month, day] = tournament.date.split(" ");
  return (
    <article className="tourney-card">
      <div className="tourney-art">
        <img src={tournament.image} alt={tournament.title} />
        <div className="date-tile">
          <b>{day || "28"}</b>
          <span>{month || "JUN"}</span>
        </div>
        <span>ONLINE CUP</span>
      </div>
      <div className="tourney-body">
        <small>{tournament.game.toUpperCase()}</small>
        <h3>{tournament.title}</h3>
        <p>
          <Icon name="users" size={14} />
          <span>{tournament.teams} · Open registration</span>
        </p>
        <div>
          <div>
            <span>PRIZE POOL</span>
            <b>{tournament.prize}</b>
          </div>
          <button className="text-btn">
            <span>Details</span>
            <Icon name="arrow" size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}
