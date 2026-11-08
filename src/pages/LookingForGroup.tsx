import { useEffect, useState } from "react";
import { Icon } from "../components/ui/Icon";
import { Avatar } from "../components/ui/Avatar";
import { PageHeading } from "../components/ui/PageHeading";
import { lfgService, type LfgSessionItem } from "../services/lfg";
import { useAuth } from "../hooks/useAuth";

export function LookingForGroup() {
  const [sessions, setSessions] = useState<LfgSessionItem[]>([]);
  const [joined, setJoined] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    lfgService.getSessions().then(setSessions);
  }, []);

  const handleToggleJoin = async (sessionTitle: string, sessionId?: string) => {
    if (joined.includes(sessionTitle)) {
      setJoined((prev) => prev.filter((t) => t !== sessionTitle));
      if (user && sessionId) {
        await lfgService.leaveSession(sessionId, user.id);
      }
    } else {
      setJoined((prev) => [...prev, sessionTitle]);
      if (user && sessionId) {
        await lfgService.joinSession(sessionId, user.id);
      }
    }
  };

  const filteredSessions = sessions.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.game.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="page-stack">
      <PageHeading
        kicker="LOOKING FOR GROUP"
        title="Better games start with better squads."
        copy="Join an open session or create your own in seconds."
        action={
          <button className="lime-btn">
            <Icon name="plus" /> Create session
          </button>
        }
      />
      <div className="lfg-summary">
        <div>
          <span className="pulse-ring">
            <i />
          </span>
          <strong>148</strong>
          <span>active sessions</span>
        </div>
        <div>
          <strong>392</strong>
          <span>players looking</span>
        </div>
        <div>
          <strong>~2 min</strong>
          <span>average match time</span>
        </div>
      </div>
      <div className="filter-bar">
        <label>
          <Icon name="search" />
          <input
            placeholder="Search sessions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </label>
        {["All games", "Mode: Any", "Region: Africa", "Open now"].map((x) => (
          <button key={x}>
            {x}
            <Icon name="chevron" size={14} />
          </button>
        ))}
      </div>
      <div className="session-list">
        {filteredSessions.map((s, i) => (
          <article className="session-card" key={s.title}>
            <div className="session-game" style={{ backgroundImage: `url(${s.gameImage})` }}>
              <span>{s.game.slice(0, 2).toUpperCase()}</span>
            </div>
            <div className="grow">
              <div className="session-live">
                <i /> OPEN NOW
              </div>
              <h3>{s.title}</h3>
              <p>
                {s.game} · {i % 2 ? "Casual" : "Ranked"} · Africa
              </p>
              <div className="requirement">
                <span>
                  <Icon name="shield" size={14} />
                  {s.requirement}
                </span>
                <span>
                  <Icon name="clock" size={14} />
                  Voice chat
                </span>
                <span>18+</span>
              </div>
            </div>
            <div className="host">
              <Avatar initials={s.host.slice(0, 2).toUpperCase()} color={s.color} />
              <span>HOSTED BY</span>
              <b>{s.host}</b>
            </div>
            <div className="availability">
              <span>SQUAD</span>
              <div>
                {[0, 1, 2, 3, 4].map((x) => (
                  <i
                    className={
                      x < s.squadCount + (joined.includes(s.title) ? 1 : 0) ? "filled" : ""
                    }
                    key={x}
                  />
                ))}
              </div>
              <b>
                {joined.includes(s.title)
                  ? `${Math.min(s.squadCount + 1, 5)} / ${s.squad.split("/")[1] || 5}`
                  : s.squad}
              </b>
            </div>
            <button
              className={joined.includes(s.title) ? "joined" : ""}
              onClick={() => handleToggleJoin(s.title, s.id)}
            >
              {joined.includes(s.title) ? "Joined" : "Join session"}
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
