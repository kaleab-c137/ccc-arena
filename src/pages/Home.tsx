import { useEffect, useRef, useState, type CSSProperties } from "react";
import { EVENTS, IMG, LOBBIES, ROUTES, type Route } from "../data";
import { Counter, Icon } from "../components/ui";
import { useAuth } from "../hooks";
import {
  adminService,
  lfgService,
  tournamentsService,
  type LfgSessionItem,
  type TournamentDetail,
} from "../services";

type Go = (r: Route) => void;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formatPrize(prize: string): string {
  const trimmed = prize.trim();
  if (/etb|\$|usd/i.test(trimmed)) return trimmed;
  return `${trimmed} ETB`;
}

function MorphGlyph({ letter, index }: { letter: string; index: number }) {
  const [variant, setVariant] = useState(0);
  const interval = useRef<number>(0);
  const touchTimer = useRef<number>(0);

  const pick = () => {
    setVariant((current) => {
      let next = current;
      while (next === current) next = Math.floor(Math.random() * 5) + 1;
      return next;
    });
  };

  const stop = () => {
    window.clearInterval(interval.current);
    window.clearTimeout(touchTimer.current);
    interval.current = 0;
    setVariant(0);
  };

  const start = () => {
    if (interval.current) return;
    pick();
    interval.current = window.setInterval(pick, 170);
  };

  useEffect(
    () => () => {
      window.clearInterval(interval.current);
      window.clearTimeout(touchTimer.current);
    },
    [],
  );

  return (
    <span
      className="home-cover__glyph-slot"
      style={{ "--i": index } as CSSProperties}
      onMouseEnter={start}
      onMouseLeave={stop}
      onTouchStart={() => {
        start();
        touchTimer.current = window.setTimeout(stop, 1600);
      }}
    >
      <span
        className={`home-cover__glyph ${variant ? `is-variant-${variant}` : ""}`}
        data-char={letter}
      >
        {letter}
      </span>
    </span>
  );
}

export function Home({ go, openAuth }: { go: Go; openAuth?: () => void }) {
  const { user } = useAuth();
  const [joined, setJoined] = useState<(number | string)[]>([]);
  const [liveTourneys, setLiveTourneys] = useState<TournamentDetail[]>([]);
  const [liveSessions, setLiveSessions] = useState<LfgSessionItem[]>([]);
  const [stats, setStats] = useState({ online: 24800, openLobbies: 148, tourneys: 12 });
  const [loadingBoard, setLoadingBoard] = useState(true);
  const [squadError, setSquadError] = useState("");

  useEffect(() => {
    let active = true;
    setLoadingBoard(true);
    Promise.all([
      tournamentsService.getTournaments(),
      lfgService.getSessions(),
      adminService.getPublicHomeStats(),
    ]).then(([tourneys, sessions, publicStats]) => {
      if (!active) return;
      if (tourneys.length > 0) setLiveTourneys(tourneys);
      if (sessions.length > 0) setLiveSessions(sessions);
      if (publicStats.hasLiveData) {
        setStats({
          online: publicStats.totalUsers,
          openLobbies: publicStats.openLobbies,
          tourneys: publicStats.tournaments,
        });
      }
      setLoadingBoard(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setJoined([]);
      return;
    }
    lfgService.getUserJoinedSessionIds(user.id).then((ids) => {
      setJoined(ids);
    });
  }, [user]);

  const handleSquadToggle = async (id: number | string, isLiveRecord?: boolean) => {
    const isJoined = joined.includes(id);
    if (!user && !isJoined) {
      openAuth?.();
      return;
    }
    setSquadError("");
    const prev = joined;
    setJoined(isJoined ? joined.filter((x) => x !== id) : [...joined, id]);

    if (user && isLiveRecord && typeof id === "string" && UUID_RE.test(id)) {
      const { error } = isJoined
        ? await lfgService.leaveSession(id, user.id)
        : await lfgService.joinSession(id, user.id);
      if (error) {
        setJoined(prev);
        setSquadError(error.message || "Could not update squad membership.");
      }
    }
  };

  const displayTourneys =
    liveTourneys.length > 0
      ? liveTourneys.slice(0, 3).map((t) => ({
          name: t.title,
          game: `${t.game} · ${t.is_online ? "Online" : "LAN"}`,
          venue: t.venue,
          date: t.date,
          prize: t.prize,
        }))
      : EVENTS.slice(0, 3);

  const displayLobbies =
    liveSessions.length > 0
      ? liveSessions.slice(0, 3).map((s) => ({
          id: s.id,
          isLiveRecord: s.isLiveRecord,
          title: s.title,
          game: s.game,
          rank: s.requirement,
          voice: s.hasMic ? "Voice optional" : "Text only",
        }))
      : LOBBIES.slice(0, 3).map((l) => ({
          id: l.id,
          isLiveRecord: false,
          title: l.title,
          game: l.game,
          rank: l.rank,
          voice: l.voice,
        }));

  return (
    <div className="minimal-home">
      <section className="home-cover">
        <div className="wrap home-cover__inner">
          <div className="home-cover__top">
            <div className="home-cover__position">
              <span className="mono">Community · Competition · Culture</span>
              <p>
                Competitive gaming,
                <br />
                built in Ethiopia.
              </p>
            </div>
            <div className="home-cover__intro">
              <span className="mono">Your next chapter starts here</span>
              <p>
                Find your people.
                <br />
                Make your <em className="serif">mark.</em>
              </p>
              <div className="home-cover__links">
                <button onClick={() => go("games")}>
                  <span className="mono">01</span>
                  <strong>Discover games</strong>
                  <Icon name="arrow" size={15} />
                </button>
                <button onClick={() => go("lfg")}>
                  <span className="mono">02</span>
                  <strong>Find your squad</strong>
                  <Icon name="arrow" size={15} />
                </button>
              </div>
            </div>
          </div>

          <h1 className="home-cover__wordmark" aria-label="CCC Arena">
            <span className="home-cover__word">
              {"ccc".split("").map((letter, index) => (
                <MorphGlyph letter={letter} index={index} key={`${letter}-${index}`} />
              ))}
            </span>
            <i
              aria-hidden="true"
              style={{
                width: "0.12em",
                height: 1,
                margin: 0,
                background: "transparent",
                opacity: 0,
                animation: "none",
              }}
            />
            <span className="home-cover__word">
              {"arena".split("").map((letter, index) => (
                <MorphGlyph letter={letter} index={index + 3} key={`${letter}-${index}`} />
              ))}
            </span>
          </h1>

          <div className="home-cover__bottom">
            <button className="home-cover__season" onClick={() => go("tournaments")}>
              <i /> Season 03 registration is open <Icon name="arrow" size={15} />
            </button>
            <dl>
              <div>
                <dt>Players online</dt>
                <dd>
                  <Counter
                    to={stats.online >= 1000 ? Number((stats.online / 1000).toFixed(1)) : stats.online}
                    decimals={stats.online >= 1000 ? 1 : 0}
                    suffix={stats.online >= 1000 ? "K" : ""}
                  />
                </dd>
              </div>
              <div>
                <dt>Open squads</dt>
                <dd>
                  <Counter to={stats.openLobbies} />
                </dd>
              </div>
              <div>
                <dt>Live events</dt>
                <dd>
                  <Counter to={stats.tourneys} />
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="home-purpose">
        <div className="wrap">
          <header className="home-section__head">
            <div>
              <span className="mono">Made for the whole journey</span>
              <h2>From first queue to final trophy.</h2>
            </div>
            <p>CCC Arena brings the fragmented parts of gaming into one trusted local platform.</p>
          </header>
          <div className="home-purpose__steps">
            <article>
              <span className="home-purpose__number">01</span>
              <Icon name="play" size={22} />
              <h3>Discover</h3>
              <p>Find international favourites and games made by Ethiopian studios.</p>
              <button className="link" onClick={() => go("games")}>
                Browse games <Icon name="arrow" />
              </button>
            </article>
            <article>
              <span className="home-purpose__number">02</span>
              <Icon name="users" size={22} />
              <h3>Connect</h3>
              <p>Meet compatible players, join communities and fill your squad quickly.</p>
              <button className="link" onClick={() => go("players")}>
                Meet players <Icon name="arrow" />
              </button>
            </article>
            <article>
              <span className="home-purpose__number">03</span>
              <Icon name="trophy" size={22} />
              <h3>Compete</h3>
              <p>Enter organised tournaments, follow brackets and build your reputation.</p>
              <button className="link" onClick={() => go("tournaments")}>
                View tournaments <Icon name="arrow" />
              </button>
            </article>
          </div>
        </div>
      </section>

      <section className="home-section wrap">
        <header className="home-section__head">
          <div>
            <span className="mono">One connected platform</span>
            <h2>Your entire gaming life, organised.</h2>
          </div>
          <p>
            Move from discovery to community, competition and progress without leaving the arena.
          </p>
        </header>
        <div className="home-links">
          {ROUTES.slice(1).map((r) => (
            <button key={r.id} onClick={() => go(r.id)}>
              <span>
                <strong>{r.label}</strong>
                <small>{r.blurb}</small>
              </span>
              <Icon name="arrow" />
            </button>
          ))}
        </div>
      </section>

      <section className="home-section home-section--panel">
        <div className="wrap home-today">
          <header className="home-section__head">
            <div>
              <span className="mono">The arena is active</span>
              <h2>Your next match starts here.</h2>
            </div>
            <span className="live-pill">
              <i /> {loadingBoard ? "Syncing board" : "Live updates"}
            </span>
          </header>
          <div className="home-today__grid">
            <div className="home-list">
              <h3>Upcoming tournaments</h3>
              {displayTourneys.map((event) => (
                <button key={event.name} onClick={() => go("tournaments")}>
                  <span>
                    <strong>{event.name}</strong>
                    <small>
                      {event.game} · {event.venue} · {event.date}
                    </small>
                  </span>
                  <b>{formatPrize(event.prize)}</b>
                  <Icon name="arrow" />
                </button>
              ))}
              {displayTourneys.length === 0 && (
                <p className="muted small" style={{ paddingBlock: 18 }}>
                  No upcoming tournaments scheduled right now.
                </p>
              )}
            </div>
            <div className="home-list">
              <h3>Open squads</h3>
              {displayLobbies.map((lobby) => {
                const isJoined = joined.includes(lobby.id);
                return (
                  <div className="home-squad" key={String(lobby.id)}>
                    <span>
                      <strong>{lobby.title}</strong>
                      <small>
                        {lobby.game} · {lobby.rank} · {lobby.voice}
                      </small>
                    </span>
                    <button
                      className={`btn btn--sm ${isJoined ? "btn--ghost" : "btn--lime"}`}
                      onClick={() => handleSquadToggle(lobby.id, lobby.isLiveRecord)}
                    >
                      {isJoined ? "Leave" : "Join"}
                    </button>
                  </div>
                );
              })}
              {displayLobbies.length === 0 && (
                <p className="muted small" style={{ paddingBlock: 18 }}>
                  No open squads right now. Start one on the Squads page.
                </p>
              )}
              {squadError && <p className="error">{squadError}</p>}
            </div>
          </div>
        </div>
      </section>

      <section className="home-section wrap home-tools">
        <article className="home-tool home-tool--guide">
          <span className="mono">GameGuide AI</span>
          <h2>Not sure what to play?</h2>
          <p>Get a practical recommendation based on your device, play style and available time.</p>
          <button className="btn btn--lime" onClick={() => go("guide")}>
            Ask GameGuide <Icon name="arrow" />
          </button>
        </article>
        <article className="home-tool home-tool--local">
          <img src={IMG.addis} alt="Addis Ababa at dusk" loading="lazy" />
          <div>
            <span className="mono">Built in Addis</span>
            <h2>Local roots. Global lobbies.</h2>
            <div className="home-actions">
              <button className="btn btn--lime" onClick={() => go("communities")}>
                Find a community
              </button>
              <button className="btn btn--ghost" onClick={() => go("developers")}>
                Developer hub
              </button>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}

export default Home;
