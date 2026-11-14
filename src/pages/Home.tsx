import { useEffect, useState } from "react";
import { EVENTS, GAMES, IMG, LOBBIES, type Route } from "../data";
import { Bar, Counter, Icon, Magnetic, Marquee, Pips, Rise, Spot } from "../components/ui";
import { ArenaScene } from "../components/scene";
import { useAuth } from "../hooks";
import {
  adminService,
  lfgService,
  tournamentsService,
  type LfgSessionItem,
  type TournamentDetail,
} from "../services";

type Go = (r: Route) => void;

export function Home({ go, openAuth }: { go: Go; openAuth?: () => void }) {
  const { user } = useAuth();
  const [joined, setJoined] = useState<number[]>([]);
  const [liveTourneys, setLiveTourneys] = useState<TournamentDetail[]>([]);
  const [liveSessions, setLiveSessions] = useState<LfgSessionItem[]>([]);
  const [stats, setStats] = useState({ online: 24.8, openLobbies: 148, tourneys: 12 });

  useEffect(() => {
    tournamentsService.getTournaments().then((data) => {
      if (data && data.length > 0) setLiveTourneys(data);
    });
    lfgService.getSessions().then((data) => {
      if (data && data.length > 0) setLiveSessions(data);
    });
    adminService.getPlatformStats().then((s) => {
      if (s) {
        setStats({
          online: Number((s.totalUsers / 1000).toFixed(1)) || 24.8,
          openLobbies: s.activeGames * 2 || 148,
          tourneys: s.tournaments || 12,
        });
      }
    });
  }, []);

  const handleSquadToggle = async (id: number) => {
    const isJoined = joined.includes(id);
    if (!user && !isJoined) {
      if (openAuth) openAuth();
      return;
    }
    setJoined(isJoined ? joined.filter((x) => x !== id) : [...joined, id]);
  };

  const displayTourneys = liveTourneys.length > 0 ? liveTourneys.slice(0, 3) : EVENTS.slice(0, 3);
  const displayLobbies =
    liveSessions.length > 0
      ? liveSessions.slice(0, 3).map((s, idx) => ({
          id: idx + 100,
          title: s.title,
          game: s.game,
          mode: s.mode,
          rank: s.requirement,
          voice: "Voice optional" as const,
          filled: s.squadCount,
          size: parseInt(s.squad.split("/")[1]) || 5,
          host: s.host,
        }))
      : LOBBIES.slice(0, 3);

  return (
    <>
      <section className="hero" data-enter>
        <ArenaScene className="hero__scene" />
        <div className="hero__veil" />
        <div className="wrap hero__grid">
          <div className="hero__copy">
            <button className="season" onClick={() => go("tournaments")}>
              <i /> Season 03 is live <span className="mono">· ends 30 Jun</span>
            </button>
            <h1 className="hero__title">
              <span className="line">
                <span>The arena for</span>
              </span>
              <span className="line">
                <span>
                  Ethiopia’s <em className="serif">players,</em>
                </span>
              </span>
              <span className="line">
                <span>squads and events</span>
              </span>
            </h1>
            <p className="hero__lead">
              Find a squad in minutes, enter tournaments in Addis and online, and watch the matches
              everyone is talking about.
            </p>
            <div className="hero__cta">
              <Magnetic className="btn--lime" onClick={() => go("lfg")}>
                Join a squad <Icon name="arrow" />
              </Magnetic>
              <Magnetic className="btn--ghost" onClick={() => go("games")}>
                Browse games
              </Magnetic>
            </div>
          </div>
          <dl className="hero__stats">
            <div>
              <dt>Online now</dt>
              <dd>
                <Counter to={stats.online} decimals={1} suffix="K" />
              </dd>
            </div>
            <div>
              <dt>Open sessions</dt>
              <dd>
                <Counter to={stats.openLobbies} />
              </dd>
            </div>
            <div>
              <dt>Tournaments</dt>
              <dd>
                <Counter to={stats.tourneys} />
              </dd>
            </div>
          </dl>
          <span className="hero__hint mono">Tap the controller</span>
        </div>
      </section>

      <Marquee items={GAMES.map((g) => g.name)} />

      <section className="block">
        <div className="wrap">
          <div className="block__head">
            <Rise text="Jump back in" />
            <button className="link" onClick={() => go("games")}>
              All games <Icon name="arrow" />
            </button>
          </div>
          <div className="jump">
            {GAMES.slice(0, 4).map((g, i) => (
              <Spot
                as="button"
                key={g.name}
                className={`jump__card ${i === 0 ? "is-wide" : ""}`}
                onClick={() => go("games")}
              >
                <img src={g.image} alt="" loading="lazy" />
                <div className="jump__info">
                  <span className="mono">{g.genre}</span>
                  <strong>{g.name}</strong>
                  <span className="jump__progress">
                    <Bar value={[72, 45, 88, 30][i]} />
                    <span className="mono">{[72, 45, 88, 30][i]}% season pass</span>
                  </span>
                </div>
                <span className="jump__play">
                  <Icon name="play" size={20} />
                </span>
              </Spot>
            ))}
          </div>
        </div>
      </section>

      <section className="block block--alt">
        <div className="wrap">
          <div className="block__head">
            <Rise text="Tonight on the board" />
            <span className="live-pill">
              <i /> Updating live
            </span>
          </div>
          <div className="board">
            <div className="board__col">
              <h3 className="board__title">
                <Icon name="trophy" /> Upcoming tournaments
              </h3>
              {displayTourneys.map((e: any) => (
                <Spot
                  as="button"
                  key={e.name || e.title}
                  className="event-row"
                  onClick={() => go("tournaments")}
                >
                  <span className="event-row__date">
                    <b>{(e.date || "JUN 28").split(" ")[0]}</b>
                    <small>{(e.date || "JUN 28").split(" ")[1] ?? ""}</small>
                  </span>
                  <span className="event-row__main">
                    <strong>{e.name || e.title}</strong>
                    <small>
                      {e.game} · {e.venue || "Online"}
                    </small>
                    <Bar
                      value={
                        e.teams
                          ? typeof e.teams === "number"
                            ? e.teams
                            : parseInt(e.teams.split("/")[0]) || 20
                          : 20
                      }
                      max={e.cap || 32}
                    />
                  </span>
                  <span className="event-row__prize">
                    <small>Prize pool</small>
                    <b>{e.prize} ETB</b>
                  </span>
                </Spot>
              ))}
            </div>
            <div className="board__col">
              <h3 className="board__title">
                <Icon name="users" /> Suggested squads
              </h3>
              {displayLobbies.map((l) => {
                const on = joined.includes(l.id);
                return (
                  <Spot key={l.id} className="squad-row">
                    <span className="squad-row__main">
                      <strong>{l.title}</strong>
                      <small>
                        {l.game} · {l.rank} · {l.voice}
                      </small>
                    </span>
                    <Pips filled={l.filled + (on ? 1 : 0)} size={l.size} />
                    <button
                      className={`btn btn--sm ${on ? "btn--ghost" : "btn--lime"}`}
                      onClick={() => handleSquadToggle(l.id)}
                    >
                      {on ? "Leave" : "Join"}
                    </button>
                  </Spot>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap">
          <Spot className="guide-banner">
            <div className="guide-banner__copy">
              <span className="tag tag--violet">
                <Icon name="spark" size={14} /> GameGuide AI
              </span>
              <Rise text="Not sure what to play tonight?" />
              <p>
                Tell GameGuide how you like to play and what you play on. It picks titles that run
                on your machine and fit your evening.
              </p>
              <Magnetic className="btn--lime" onClick={() => go("guide")}>
                Ask GameGuide <Icon name="arrow" />
              </Magnetic>
            </div>
            <ArenaScene mode="orb" className="guide-banner__scene" />
          </Spot>
        </div>
      </section>

      <section className="local">
        <img src={IMG.addis} alt="Addis Ababa at dusk" loading="lazy" />
        <div className="local__shade" />
        <div className="wrap local__copy">
          <span className="mono">09°01′ N · Addis Ababa</span>
          <Rise text="Built in Addis. Played everywhere." />
          <p>
            Local studios, city hubs and LAN nights sit next to the international games you already
            play.
          </p>
          <div className="hero__cta">
            <Magnetic className="btn--lime" onClick={() => go("communities")}>
              Find your hub
            </Magnetic>
            <Magnetic className="btn--ghost" onClick={() => go("developers")}>
              Meet local studios
            </Magnetic>
          </div>
        </div>
      </section>
    </>
  );
}

export default Home;
