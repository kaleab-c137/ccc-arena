import { Icon } from "../ui/Icon";

export interface GameInviteCardProps {
  game?: string;
  partySize?: string;
  onJoin?: () => void;
}

export function GameInviteCard({
  game = "Valorant · Competitive",
  partySize = "Party 2 / 5",
  onJoin,
}: GameInviteCardProps) {
  return (
    <div className="game-invite">
      <Icon name="gamepad" />
      <div>
        <small>GAME INVITE</small>
        <b>{game}</b>
        <span>{partySize}</span>
      </div>
      <button onClick={onJoin}>Join party</button>
    </div>
  );
}
