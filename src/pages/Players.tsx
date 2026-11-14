import { useEffect, useState, type CSSProperties } from "react";
import { PLAYERS } from "../data";
import { Avatar, Chips, Icon, PageHead, Spot } from "../components/ui";
import { useAuth } from "../hooks";
import { playersService } from "../services";

const PFILTERS = ["Everyone", "Competitive", "Casual", "Online now"] as const;

export function Players() {
  const { user } = useAuth();
  const [f, setF] = useState<(typeof PFILTERS)[number]>("Everyone");
  const [q, setQ] = useState("");
  const [added, setAdded] = useState<string[]>([]);
  const [playersList, setPlayersList] = useState(PLAYERS);

  useEffect(() => {
    playersService.getPlayers().then((data) => {
      if (data && data.length > 0) {
        setPlayersList(
          data.map((p, idx) => ({
            name: p.name,
            game: p.game,
            rank: "Tier " + (idx + 1),
            style: idx % 2 === 0 ? "Competitive" : "Casual",
            city: idx % 3 === 0 ? "Addis Ababa" : idx % 3 === 1 ? "Hawassa" : "Adama",
            match: p.match,
            online: p.online,
            tone: p.color || "#a3e635",
          })),
        );
      }
    });
  }, []);

  const handleAdd = (name: string) => {
    if (!added.includes(name)) {
      setAdded([...added, name]);
      if (user) {
        playersService.sendFriendRequest(user.id, "target-id");
      }
    } else {
      setAdded(added.filter((x) => x !== name));
    }
  };

  const list = playersList.filter(
    (p) =>
      (f === "Everyone" || (f === "Online now" ? p.online : p.style === f)) &&
      `${p.name} ${p.game} ${p.city}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className="page wrap">
      <PageHead
        index="04"
        kicker="Players"
        title="Find your"
        accent="duo, trio, five"
        lead="Players across Ethiopia, ranked by how well they match your games, rank and hours."
      />
      <div className="toolbar">
        <label className="field field--search">
          <Icon name="search" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, game or city"
            aria-label="Search players"
          />
        </label>
        <Chips items={PFILTERS} value={f} onChange={setF} label="Filter players" />
      </div>
      <div className="players">
        {list.map((p) => {
          const on = added.includes(p.name);
          return (
            <Spot as="article" key={p.name} className="pcard">
              <div className="pcard__top">
                <Avatar name={p.name} tone={p.tone} online={p.online} size={56} />
                <span className="match" style={{ "--p": p.match } as CSSProperties}>
                  {p.match}%
                </span>
              </div>
              <h3>{p.name}</h3>
              <p className="muted">
                <Icon name="pin" size={14} /> {p.city} · {p.online ? "Online" : "Offline"}
              </p>
              <div className="pcard__tags">
                <span className="tag">{p.game}</span>
                <span className="tag">{p.rank}</span>
                <span className="tag">{p.style}</span>
              </div>
              <button
                className={`btn btn--sm ${on ? "btn--ghost" : "btn--lime"}`}
                onClick={() => handleAdd(p.name)}
              >
                {on ? (
                  <>
                    <Icon name="check" size={15} /> Request sent
                  </>
                ) : (
                  <>
                    <Icon name="plus" size={15} /> Add teammate
                  </>
                )}
              </button>
            </Spot>
          );
        })}
        {list.length === 0 && <p className="empty">No players match that search.</p>}
      </div>
    </div>
  );
}

export default Players;
