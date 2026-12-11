import { useEffect, useState, type FormEvent } from "react";
import { GAMES, LOBBIES, type Lobby } from "../data";
import { Chips, Icon, Magnetic, PageHead, Pips, Spot } from "../components/ui";
import { useAuth } from "../hooks";
import { gamesService, lfgService } from "../services";

interface LobbyRow extends Omit<Lobby, "id"> {
  id: string;
  hostId?: string;
  isLiveRecord: boolean;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function LFG({ openAuth }: { openAuth?: () => void }) {
  const { user, profile } = useAuth();
  const [lobbies, setLobbies] = useState<LobbyRow[]>(() =>
    LOBBIES.map((l) => ({ ...l, id: `mock-lfg-${l.id}`, isLiveRecord: false })),
  );
  const [mine, setMine] = useState<string[]>([]);
  const [game, setGame] = useState("All");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [gameIdsByTitle, setGameIdsByTitle] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState({
    title: "",
    game: "Valorant",
    mode: "Competitive",
    rank: "Any",
    voice: "Voice optional" as Lobby["voice"],
    size: 5,
  });

  const loadSessions = async () => {
    const data = await lfgService.getSessions();
    if (data && data.length > 0) {
      setLobbies(
        data.map((s) => ({
          id: s.id,
          hostId: s.hostId,
          isLiveRecord: s.isLiveRecord,
          title: s.title,
          game: s.game,
          mode: s.mode,
          rank: s.requirement,
          voice: s.hasMic ? "Voice optional" : "Text only",
          filled: s.squadCount,
          size: s.maxSquadSize,
          host: s.host,
        })),
      );
    }
  };

  useEffect(() => {
    loadSessions();
    gamesService.getPublishedGameIdsByTitle().then(setGameIdsByTitle);
    return lfgService.subscribeToSessions(() => {
      loadSessions();
    });
  }, []);

  useEffect(() => {
    if (!user) {
      setMine([]);
      return;
    }
    lfgService.getUserJoinedSessionIds(user.id).then(setMine);
  }, [user]);

  const gamesList = ["All", ...Array.from(new Set(lobbies.map((l) => l.game)))];
  const shown = lobbies.filter((l) => game === "All" || l.game === game);

  const toggle = async (l: LobbyRow) => {
    setError("");
    const inIt = mine.includes(l.id);
    if (!inIt && l.filled >= l.size) return;
    if (!user && !inIt) {
      openAuth?.();
      return;
    }

    const prevLobbies = lobbies;
    const prevMine = mine;
    setLobbies(
      lobbies.map((x) => (x.id === l.id ? { ...x, filled: Math.max(0, x.filled + (inIt ? -1 : 1)) } : x)),
    );
    setMine(inIt ? mine.filter((x) => x !== l.id) : [...mine, l.id]);

    if (user && l.isLiveRecord && UUID_RE.test(l.id)) {
      const { error: dbErr } = inIt
        ? await lfgService.leaveSession(l.id, user.id)
        : await lfgService.joinSession(l.id, user.id);
      if (dbErr) {
        setLobbies(prevLobbies);
        setMine(prevMine);
        setError(dbErr.message || "Could not update lobby seat.");
      }
    }
  };

  const handleCloseLobby = async (l: LobbyRow) => {
    if (!user || l.hostId !== user.id || !UUID_RE.test(l.id)) return;
    const { error: dbErr } = await lfgService.closeSession(l.id, user.id);
    if (dbErr) {
      setError(dbErr.message || "Could not close lobby.");
    } else {
      setLobbies((prev) => prev.filter((x) => x.id !== l.id));
      setMine((prev) => prev.filter((id) => id !== l.id));
    }
  };

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    if (!user) {
      openAuth?.();
      return;
    }
    setError("");

    const matchedGameId = gameIdsByTitle[draft.game.toLowerCase()] ?? null;
    const { data, error: dbErr } = await lfgService.createSession({
      host_id: user.id,
      title: draft.title.trim(),
      game_id: matchedGameId,
      max_squad_size: draft.size,
      mode: draft.mode,
      rank_requirement: draft.rank,
      has_mic: draft.voice !== "Text only",
    });

    if (dbErr) {
      setError(dbErr.message || "Could not create session.");
      return;
    }

    const newId = data?.id || `local-${Date.now()}`;
    const hostName =
      profile?.display_name || profile?.username || user.email?.split("@")[0] || "You";
    const newLobby: LobbyRow = {
      id: newId,
      hostId: user.id,
      isLiveRecord: Boolean(data?.id),
      ...draft,
      title: draft.title.trim(),
      filled: 1,
      host: hostName,
    };

    setLobbies([newLobby, ...lobbies]);
    setMine([...mine, newId]);
    setCreating(false);
    setDraft({ ...draft, title: "" });
  };

  return (
    <div className="page wrap">
      <PageHead
        index="05"
        kicker="Looking for group"
        title="Open lobbies,"
        accent="live seats"
        lead="Every lobby shows its seats, the rank it needs and whether you need a mic. Join, leave, or start your own."
      >
        <Magnetic className="btn--lime" onClick={() => (user ? setCreating(true) : openAuth?.())}>
          <Icon name="plus" /> Create a session
        </Magnetic>
      </PageHead>
      <div className="toolbar">
        <Chips items={gamesList} value={game} onChange={setGame} label="Filter by game" />
        <span className="live-pill">
          <i /> {lobbies.reduce((n, l) => n + Math.max(0, l.size - l.filled), 0)} open seats
        </span>
      </div>
      {error && (
        <p className="error" style={{ marginBottom: 16 }}>
          {error}
        </p>
      )}
      <div className="lobbies">
        {shown.map((l) => {
          const inIt = mine.includes(l.id);
          const full = l.filled >= l.size && !inIt;
          const isHost = Boolean(user && l.hostId === user.id);
          return (
            <Spot as="article" key={l.id} className={`lobby ${inIt ? "is-in" : ""}`}>
              <div className="lobby__main">
                <span className="mono muted">
                  {l.game} · {l.mode}
                </span>
                <h3>{l.title}</h3>
                <small className="muted">Hosted by {l.host}</small>
              </div>
              <div className="lobby__req">
                <span className="tag">{l.rank}</span>
                <span className="tag">
                  <Icon name="mic" size={13} /> {l.voice}
                </span>
              </div>
              <div className="lobby__seats">
                <Pips filled={l.filled} size={l.size} />
                <span className="mono">
                  {l.filled}/{l.size} filled
                </span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  className={`btn btn--sm ${inIt ? "btn--ghost" : "btn--lime"}`}
                  disabled={full}
                  onClick={() => toggle(l)}
                >
                  {full ? "Lobby full" : inIt ? "Leave lobby" : "Join lobby"}
                </button>
                {isHost && (
                  <button
                    type="button"
                    className="btn btn--sm btn--ghost"
                    onClick={() => handleCloseLobby(l)}
                  >
                    Close
                  </button>
                )}
              </div>
            </Spot>
          );
        })}
        {shown.length === 0 && <p className="empty">No open lobbies match that game filter.</p>}
      </div>

      {creating && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Create a session">
          <button className="modal__scrim" aria-label="Close" onClick={() => setCreating(false)} />
          <form className="modal__panel" onSubmit={create}>
            <header>
              <h2>Create a session</h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close"
                onClick={() => setCreating(false)}
              >
                <Icon name="close" />
              </button>
            </header>
            <label className="field">
              <span>Session name</span>
              <input
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="Ranked climb after work"
              />
            </label>
            <div className="field-row">
              <label className="field">
                <span>Game</span>
                <select
                  value={draft.game}
                  onChange={(e) => setDraft({ ...draft, game: e.target.value })}
                >
                  {GAMES.map((g) => (
                    <option key={g.name}>{g.name}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Mode</span>
                <input
                  value={draft.mode}
                  onChange={(e) => setDraft({ ...draft, mode: e.target.value })}
                />
              </label>
            </div>
            <div className="field-row">
              <label className="field">
                <span>Rank needed</span>
                <input
                  value={draft.rank}
                  onChange={(e) => setDraft({ ...draft, rank: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Squad size</span>
                <select
                  value={draft.size}
                  onChange={(e) => setDraft({ ...draft, size: Number(e.target.value) })}
                >
                  {[2, 3, 4, 5, 6, 11].map((n) => (
                    <option key={n} value={n}>
                      {n} players
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="field">
              <span>Voice</span>
              <select
                value={draft.voice}
                onChange={(e) => setDraft({ ...draft, voice: e.target.value as Lobby["voice"] })}
              >
                <option>Voice required</option>
                <option>Voice optional</option>
                <option>Text only</option>
              </select>
            </label>
            <button className="btn btn--lime btn--lg" type="submit">
              Open the lobby
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default LFG;
