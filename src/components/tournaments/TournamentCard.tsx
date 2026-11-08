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
        <img src={tournament.image} alt="" />
        <div className="date-tile">
          <b>{day}</b>
          <span>{month}</span>
        </div>
        <span>ONLINE</span>
      </div>
      <div className="tourney-body">
        <small>{tournament.game}</small>
        <h3>{tournament.title}</h3>
        <p>
          <Icon name="users" size={14} />
          {tournament.teams} · Open registration
        </p>
        <div>
          <span>PRIZE POOL</span>
          <b>{tournament.prize}</b>
          <button>View tournament</button>
        </div>
      </div>
    </article>
  );
}
