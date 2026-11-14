import { useEffect, useState } from "react";
import { EVENTS, IMG } from "../data";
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

export function Tournaments({ openAuth }: { openAuth?: () => void }) {
  const { user } = useAuth();
  const [events, setEvents] = useState(EVENTS);
  const [reg, setReg] = useState<string[]>([]);
  const [round, setRound] = useState<Round>("Quarterfinals");
  const [team, setTeam] = useState<string | null>("Nova ET");
  const [error, setError] = useState("");
  const featured = events[0];

  useEffect(() => {
    tournamentsService.getTournaments().then((data) => {
      if (data && data.length > 0) {
        setEvents(
          data.map((t) => ({
            name: t.title,
            game: `${t.game} · ${t.is_online ? "Online" : "LAN"}`,
            date: t.date,
            status: t.status === "registration_open" ? "Registration open" : "In progress",
            venue: t.venue,
            prize: t.prize,
            teams: t.registered_teams,
            cap: t.max_teams,
            image: t.image || IMG.arcade,
          })),
        );
      }
    });

    if (user) {
      tournamentsService.getUserRegistrations(user.id).then((regs) => {
        if (regs && regs.length > 0) {
          setReg(regs);
        }
      });
    }
  }, [user]);

  const toggle = async (name: string) => {
    if (!user) {
      if (openAuth) openAuth();
      return;
    }

    const e = events.find((x) => x.name === name)!;
    const inIt = reg.includes(name);
    if (!inIt && e.teams >= e.cap) {
      setError(`${name} is full.`);
      return;
    }
    setError("");
    setEvents(
      events.map((x) => (x.name === name ? { ...x, teams: x.teams + (inIt ? -1 : 1) } : x)),
    );
    setReg(inIt ? reg.filter((x) => x !== name) : [...reg, name]);

    if (inIt) {
      await tournamentsService.cancelRegistration(name, user.id);
    } else {
      await tournamentsService.registerTeam(name, "Team CCC", user.id);
    }
  };

  return (
    <div className="page wrap">
      <PageHead
        index="06"
        kicker="Tournaments"
        title="Brackets with"
        accent="real stakes"
        lead="Prize pools paid in birr, seats checked live, venues from Millennium Hall to your own room."
      />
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
                <Counter to={150000} suffix=" ETB" />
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
              className={reg.includes(featured.name) ? "btn--ghost" : "btn--lime"}
              onClick={() => toggle(featured.name)}
            >
              {reg.includes(featured.name) ? "Cancel registration" : "Register your team"}
            </Magnetic>
          </div>
          {error && <p className="error">{error}</p>}
        </div>
      </article>

      <div className="events">
        {events.slice(1).map((e) => {
          const inIt = reg.includes(e.name);
          const full = e.teams >= e.cap && !inIt;
          return (
            <Spot as="article" key={e.name} className="ecard">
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
                  <small className="muted">Prize</small> <b>{e.prize} ETB</b>
                </span>
                <span className="mono">
                  {e.teams}/{e.cap}
                </span>
              </div>
              <Bar value={e.teams} max={e.cap} />
              <button
                className={`btn btn--sm ${inIt ? "btn--ghost" : "btn--lime"}`}
                disabled={full || e.status === "In progress"}
                onClick={() => toggle(e.name)}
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
                      className={`${team === t ? "is-path" : ""} ${j === 0 && r !== "Final" ? "" : ""}`}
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
    </div>
  );
}

export default Tournaments;
