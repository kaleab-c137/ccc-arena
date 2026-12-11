import { useEffect, useState, type FormEvent } from "react";
import { EVENTS, GAMES, IMG } from "../data";
import { Bar, Chips, Counter, Icon, Magnetic, PageHead, Rise, Spot } from "../components/ui";
import { useAuth } from "../hooks";
import { tournamentsService } from "../services";

const BRACKET = {
  Quarterfinals: [
    ["Axum Five", "Nova ET"],
    ["Lion Esports", "Habesha Hawks"],
    ["Entoto Kings", "Rift Runners"],
    ["Blue Nile", "Sheba Squad"],
  ],
  Semifinals: [
    ["Nova ET", "Lion Esports"],
    ["Entoto Kings", "Blue Nile"],
  ],
  Final: [["Nova ET", "Entoto Kings"]],
} as const;
type Round = keyof typeof BRACKET;

interface EventRow {
  id: string;
  name: string;
  game: string;
  date: string;
  status: string;
  venue: string;
  prize: string;
  teams: number;
  cap: number;
  image: string;
  isLiveRecord: boolean;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formatPrize(prize: string): string {
  const trimmed = prize.trim();
  if (/etb|\$|usd/i.test(trimmed)) return trimmed;
  return `${trimmed} ETB`;
}

export function Tournaments({ openAuth }: { openAuth?: () => void }) {
  const { user, profile } = useAuth();
  const [events, setEvents] = useState<EventRow[]>(() =>
    EVENTS.map((e, idx) => ({ ...e, id: `mock-tourney-${idx}`, isLiveRecord: false })),
  );
  const [reg, setReg] = useState<string[]>([]);
  const [round, setRound] = useState<Round>("Quarterfinals");
  const [team, setTeam] = useState<string | null>("Nova ET");
  const [error, setError] = useState("");
  const [registerTarget, setRegisterTarget] = useState<EventRow | null>(null);
  const [teamNameDraft, setTeamNameDraft] = useState("");
  const [creatingEvent, setCreatingEvent] = useState(false);
  const [eventDraft, setEventDraft] = useState({
    title: "",
    game_title: "Valorant",
    prize_pool: "50,000 ETB",
    max_teams: 32,
    venue: "Online",
    daysOut: 10,
  });

  const featured = events[0];
  const isAdmin = profile?.role === "admin";

  const loadTournaments = async () => {
    const data = await tournamentsService.getTournaments();
    if (data && data.length > 0) {
      setEvents(
        data.map((t) => ({
          id: t.id,
          name: t.title,
          game: `${t.game} · ${t.is_online ? "Online" : "LAN"}`,
          date: t.date,
          status: t.status === "registration_open" ? "Registration open" : "In progress",
          venue: t.venue,
          prize: t.prize,
          teams: t.registered_teams,
          cap: t.max_teams,
          image: t.image || IMG.arcade,
          isLiveRecord: Boolean(t.isLiveRecord),
        })),
      );
    }
  };

  useEffect(() => {
    loadTournaments();
    return tournamentsService.subscribeToTournaments(() => {
      loadTournaments();
    });
  }, []);

  useEffect(() => {
    if (!user) {
      setReg([]);
      return;
    }
    tournamentsService.getUserRegistrations(user.id).then(setReg);
  }, [user]);

  const handleToggle = async (e: EventRow) => {
    if (!user) {
      openAuth?.();
      return;
    }

    const inIt = reg.includes(e.id);
    if (!inIt) {
      if (e.teams >= e.cap) {
        setError(`${e.name} is full.`);
        return;
      }
      setTeamNameDraft(`${profile?.username || "Team"} Squad`);
      setRegisterTarget(e);
      return;
    }

    setError("");
    const prevEvents = events;
    const prevReg = reg;
    setEvents(events.map((x) => (x.id === e.id ? { ...x, teams: Math.max(0, x.teams - 1) } : x)));
    setReg(reg.filter((x) => x !== e.id));

    if (e.isLiveRecord && UUID_RE.test(e.id)) {
      const { error: dbErr } = await tournamentsService.cancelRegistration(e.id, user.id);
      if (dbErr) {
        setEvents(prevEvents);
        setReg(prevReg);
        setError(dbErr.message || "Could not cancel registration.");
      }
    }
  };

  const confirmRegister = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!user || !registerTarget) return;
    const chosenTeam = teamNameDraft.trim() || `${profile?.username || "Team"} Squad`;
    const target = registerTarget;
    setRegisterTarget(null);
    setError("");

    const prevEvents = events;
    const prevReg = reg;
    setEvents(events.map((x) => (x.id === target.id ? { ...x, teams: x.teams + 1 } : x)));
    setReg([...reg, target.id]);

    if (target.isLiveRecord && UUID_RE.test(target.id)) {
      const { error: dbErr } = await tournamentsService.registerTeam(target.id, chosenTeam, user.id);
      if (dbErr) {
        setEvents(prevEvents);
        setReg(prevReg);
        setError(dbErr.message || "Could not register team.");
      }
    }
  };

  const handleCreateEvent = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!user || !eventDraft.title.trim()) return;
    setError("");
    const startDate = new Date(Date.now() + eventDraft.daysOut * 86400000).toISOString();
    const { data, error: dbErr } = await tournamentsService.createTournament({
      created_by: user.id,
      title: eventDraft.title.trim(),
      game_title: eventDraft.game_title,
      prize_pool: eventDraft.prize_pool,
      max_teams: eventDraft.max_teams,
      venue: eventDraft.venue,
      is_online: eventDraft.venue.toLowerCase().includes("online"),
      start_date: startDate,
      banner_image: IMG.arcade,
    });
    if (dbErr) {
      setError(dbErr.message || "Could not create tournament (admin or creator permission required).");
      return;
    }
    setCreatingEvent(false);
    setEventDraft({ ...eventDraft, title: "" });
    if (data) loadTournaments();
  };

  const featuredPrizeNum = parseInt(featured?.prize.replace(/[^0-9]/g, "") || "150000", 10) || 150000;
  const featuredPrizePrefix = featured?.prize.trim().startsWith("$") ? "$" : "";
  const featuredPrizeSuffix = featured?.prize.trim().startsWith("$") ? "" : " ETB";

  return (
    <div className="page wrap">
      <PageHead
        index="06"
        kicker="Tournaments"
        title="Brackets with"
        accent="real stakes"
        lead="Prize pools paid in birr, seats checked live, venues from Millennium Hall to your own room."
      >
        {isAdmin && (
          <Magnetic className="btn--lime" onClick={() => setCreatingEvent(true)}>
            <Icon name="plus" /> New tournament
          </Magnetic>
        )}
      </PageHead>

      {featured && (
        <article className="feature">
          <img src={featured.image} alt="Tournament stage" />
          <div className="feature__shade" />
          <div className="feature__body">
            <span className="tag tag--lime">
              <i className="dot" /> {featured.status}
            </span>
            <h2>{featured.name}</h2>
            <p>
              {featured.game} · <Icon name="pin" size={14} /> {featured.venue} · Final on{" "}
              {featured.date}
            </p>
            <div className="feature__stats">
              <div>
                <small>Prize pool</small>
                <b>
                  <Counter
                    to={featuredPrizeNum}
                    prefix={featuredPrizePrefix}
                    suffix={featuredPrizeSuffix}
                  />
                </b>
              </div>
              <div className="feature__cap">
                <small>
                  Teams {featured.teams} / {featured.cap}
                </small>
                <Bar value={featured.teams} max={featured.cap} />
              </div>
            </div>
            <div className="hero__cta">
              <Magnetic
                className={reg.includes(featured.id) ? "btn--ghost" : "btn--lime"}
                onClick={() => handleToggle(featured)}
              >
                {reg.includes(featured.id) ? "Cancel registration" : "Register your team"}
              </Magnetic>
            </div>
            {error && <p className="error">{error}</p>}
          </div>
        </article>
      )}

      <div className="events">
        {events.slice(1).map((e) => {
          const inIt = reg.includes(e.id);
          const full = e.teams >= e.cap && !inIt;
          return (
            <Spot as="article" key={e.id} className="ecard">
              <div className="ecard__img">
                <img src={e.image} alt="" loading="lazy" />
                <span className={`tag ${e.status === "In progress" ? "tag--red" : "tag--lime"}`}>
                  {e.status}
                </span>
              </div>
              <h3>{e.name}</h3>
              <p className="muted">
                {e.game} · {e.venue} · {e.date}
              </p>
              <div className="ecard__row">
                <span>
                  <small className="muted">Prize</small> <b>{formatPrize(e.prize)}</b>
                </span>
                <span className="mono">
                  {e.teams}/{e.cap}
                </span>
              </div>
              <Bar value={e.teams} max={e.cap} />
              <button
                className={`btn btn--sm ${inIt ? "btn--ghost" : "btn--lime"}`}
                disabled={full || e.status === "In progress"}
                onClick={() => handleToggle(e)}
              >
                {e.status === "In progress"
                  ? "Registration closed"
                  : full
                    ? "Full"
                    : inIt
                      ? "Cancel"
                      : "Register"}
              </button>
            </Spot>
          );
        })}
      </div>

      <section className="bracket-wrap">
        <div className="block__head">
          <Rise text="Addis Masters bracket" />
          <Chips
            items={Object.keys(BRACKET) as Round[]}
            value={round}
            onChange={setRound}
            label="Round"
          />
        </div>
        <div className="bracket" data-round={round}>
          {(Object.keys(BRACKET) as Round[]).map((r) => (
            <div key={r} className={`bracket__col ${r === round ? "is-on" : ""}`}>
              <span className="mono">{r}</span>
              {BRACKET[r].map((m, i) => (
                <div key={i} className="match-card">
                  {m.map((t, j) => (
                    <button
                      key={t}
                      className={team === t ? "is-path" : ""}
                      onClick={() => setTeam(team === t ? null : t)}
                    >
                      <span>{t}</span>
                      <b className="mono">
                        {[13, 9, 11, 7, 13, 10, 8, 13][(i * 2 + j + r.length) % 8]}
                      </b>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
        <p className="muted small">Pick a team to trace its path through the bracket.</p>
      </section>

      {registerTarget && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Register your team">
          <button
            className="modal__scrim"
            aria-label="Close"
            onClick={() => setRegisterTarget(null)}
          />
          <form className="modal__panel" style={{ maxWidth: 440 }} onSubmit={confirmRegister}>
            <header>
              <div>
                <span className="mono muted">{registerTarget.game}</span>
                <h2>{registerTarget.name}</h2>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close"
                onClick={() => setRegisterTarget(null)}
              >
                <Icon name="close" />
              </button>
            </header>
            <label className="field" style={{ marginBottom: 18 }}>
              <span>Team name</span>
              <input
                required
                value={teamNameDraft}
                onChange={(e) => setTeamNameDraft(e.target.value)}
                placeholder="Nova ET"
              />
            </label>
            <button className="btn btn--lime btn--lg" type="submit" style={{ width: "100%" }}>
              Confirm registration
            </button>
          </form>
        </div>
      )}

      {creatingEvent && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Create tournament">
          <button
            className="modal__scrim"
            aria-label="Close"
            onClick={() => setCreatingEvent(false)}
          />
          <form className="modal__panel" onSubmit={handleCreateEvent}>
            <header>
              <h2>Create tournament</h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close"
                onClick={() => setCreatingEvent(false)}
              >
                <Icon name="close" />
              </button>
            </header>
            <label className="field">
              <span>Tournament title</span>
              <input
                required
                value={eventDraft.title}
                onChange={(e) => setEventDraft({ ...eventDraft, title: e.target.value })}
                placeholder="Bole Clash Cup"
              />
            </label>
            <div className="field-row">
              <label className="field">
                <span>Game</span>
                <select
                  value={eventDraft.game_title}
                  onChange={(e) => setEventDraft({ ...eventDraft, game_title: e.target.value })}
                >
                  {GAMES.map((g) => (
                    <option key={g.name}>{g.name}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Prize pool</span>
                <input
                  value={eventDraft.prize_pool}
                  onChange={(e) => setEventDraft({ ...eventDraft, prize_pool: e.target.value })}
                />
              </label>
            </div>
            <div className="field-row">
              <label className="field">
                <span>Venue</span>
                <input
                  value={eventDraft.venue}
                  onChange={(e) => setEventDraft({ ...eventDraft, venue: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Max teams</span>
                <input
                  type="number"
                  min={4}
                  max={256}
                  value={eventDraft.max_teams}
                  onChange={(e) =>
                    setEventDraft({ ...eventDraft, max_teams: Number(e.target.value) || 32 })
                  }
                />
              </label>
            </div>
            <button className="btn btn--lime btn--lg" type="submit">
              Publish tournament
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default Tournaments;
