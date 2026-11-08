import { useEffect, useState } from "react";
import { Icon } from "../components/ui/Icon";
import { PageHeading } from "../components/ui/PageHeading";
import { PlayerCard } from "../components/players/PlayerCard";
import { playersService } from "../services/players";
import { useAuth } from "../hooks/useAuth";
import type { Player } from "../types";

export function Players() {
  const [playersList, setPlayersList] = useState<Player[]>([]);
  const [added, setAdded] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    playersService.getPlayers().then(setPlayersList);
  }, []);

  const handleToggleAdd = async (name: string) => {
    if (added.includes(name)) return;
    setAdded((prev) => [...prev, name]);
    if (user) {
      await playersService.sendFriendRequest(user.id, name);
    }
  };

  const filteredPlayers = playersList.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.game.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="page-stack">
      <PageHeading
        kicker="PLAYER NETWORK"
        title="Find your next teammate."
        copy="Match by game, rank, playstyle, language, and timezone—not just chance."
        action={
          <button className="primary-btn">
            <Icon name="users" /> Friend requests <b>{added.length > 0 ? added.length : 4}</b>
          </button>
        }
      />
      <div className="filter-bar">
        <label>
          <Icon name="search" />
          <input
            placeholder="Search players..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </label>
        {["Game: Any", "Location: Ethiopia", "Skill level", "Playstyle"].map((x) => (
          <button key={x}>
            {x}
            <Icon name="chevron" size={14} />
          </button>
        ))}
      </div>
      <div className="player-grid">
        {filteredPlayers.map((p) => (
          <PlayerCard
            key={p.name}
            player={p}
            isAdded={added.includes(p.name)}
            onToggleAdd={handleToggleAdd}
          />
        ))}
      </div>
    </div>
  );
}
