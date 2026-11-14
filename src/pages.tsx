import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";

// three.js loads in its own chunk, after the page has painted.
const LazyScene = lazy(() => import("./ArenaScene"));
function ArenaScene({ mode, className = "" }: { mode?: "controller" | "orb"; className?: string }) {
  return (
    <Suspense fallback={<div className={`arena-scene ${className}`} aria-hidden="true" />}>
      <LazyScene mode={mode} className={className} />
    </Suspense>
  );
}

import {
  ACHIEVEMENTS,
  COMMUNITIES,
  EVENTS,
  GAMES,
  IMG,
  LOBBIES,
  PLAYERS,
  STREAMS,
  type Game,
  type Lobby,
  type Route,
} from "./data";
import { Avatar, Chips, Counter, Icon, Magnetic, Marquee, PageHead, Rise, Spot } from "./ui";
import { useAuth } from "./hooks/useAuth";
import { gamesService } from "./services/games";
import { tournamentsService, type TournamentDetail } from "./services/tournaments";
import { lfgService, type LfgSessionItem } from "./services/lfg";
import { playersService } from "./services/players";
import { communitiesService } from "./services/communities";
import { messagingService, type MessageItem } from "./services/messaging";
import { adminService } from "./services/admin";

type Go = (r: Route) => void;

function Pips({ filled, size }: { filled: number; size: number }) {
  return (
    <span className="pips" aria-label={`${filled} of ${size} filled`}>
      {Array.from({ length: size }, (_, i) => (
        <i key={i} className={i < filled ? "on" : ""} />
      ))}
    </span>
  );
}

function Bar({ value, max = 100 }: { value: number; max?: number }) {
  return (
    <span className="bar">
      <i style={{ "--w": `${Math.min(100, (value / max) * 100)}%` } as CSSProperties} />
    </span>
  );
}

function GameCard({ g, onClick }: { g: Game; onClick?: () => void }) {
  return (
    <Spot as="article" className="gcard" onClick={onClick}>
      <div className="gcard__img">
        <img src={g.image} alt="" loading="lazy" />
        <span className="gcard__rating">
          <Icon name="star" size={13} /> {g.rating.toFixed(1)}
        </span>
      </div>
      <div className="gcard__body">
        <span className="mono muted">{g.genre}</span>
        <h3>{g.name}</h3>
        <div className="gcard__meta">
          <span>
            <i className="dot" /> {g.players} playing
          </span>
          <span>{g.platforms.join(" · ")}</span>
        </div>
      </div>
    </Spot>
  );
}

/* ───────────────────────── 01 Home ───────────────────────── */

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
                      value={e.teams ? (typeof e.teams === "number" ? e.teams : parseInt(e.teams.split("/")[0]) || 20) : 20}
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

/* ───────────────────────── 02 Games ───────────────────────── */

const CATS = ["All", "Competitive", "Indie ET", "Strategy", "Mobile", "RPG"] as const;

export function Games() {
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const [q, setQ] = useState("");
  const [lib, setLib] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("ccc-library") || "[]");
    } catch {
      return [];
    }
  });

  const toggleLib = (name: string) => {
    const updated = lib.includes(name) ? lib.filter((x) => x !== name) : [...lib, name];
    setLib(updated);
    try {
      localStorage.setItem("ccc-library", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const list = GAMES.filter(
    (g) =>
      (cat === "All" ||
        g.category === cat ||
        (cat === "Mobile" && g.platforms.includes("Mobile"))) &&
      `${g.name} ${g.genre} ${g.publisher}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className="page wrap">
      <PageHead
        index="02"
        kicker="Discover"
        title="Every game,"
        accent="one catalogue"
        lead="International hits and games made in Ethiopia. Filter by what you like and what you play on."
      />
      <div className="toolbar">
        <label className="field field--search">
          <Icon name="search" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search games or publishers"
            aria-label="Search games"
          />
        </label>
        <Chips items={CATS} value={cat} onChange={setCat} label="Category" />
      </div>
      <div className="games-grid">
        {list.map((g) => {
          const on = lib.includes(g.name);
          return (
            <Spot as="article" key={g.name} className="gtile">
              <div className="gtile__img">
                <img src={g.image} alt="" loading="lazy" />
                <span className="gtile__cat mono">{g.category}</span>
              </div>
              <div className="gtile__body">
                <div className="gtile__top">
                  <h3>{g.name}</h3>
                  <span className="gtile__rating">
                    <Icon name="star" size={14} /> {g.rating.toFixed(1)}
                  </span>
                </div>
                <p className="muted">
                  {g.genre} · {g.publisher}
                </p>
                <div className="gtile__plat">
                  {g.platforms.map((p) => (
                    <span key={p}>{p}</span>
                  ))}
                </div>
                <div className="gtile__foot">
                  <span>
                    <i className="dot" /> {g.players} playing now
                  </span>
                  <button
                    className={`btn btn--sm ${on ? "btn--ghost" : "btn--lime"}`}
                    onClick={() => toggleLib(g.name)}
                  >
                    {on ? (
                      <>
                        <Icon name="check" size={15} /> In library
                      </>
                    ) : (
                      <>
                        <Icon name="plus" size={15} /> Add game
                      </>
                    )}
                  </button>
                </div>
              </div>
            </Spot>
          );
        })}
        {list.length === 0 && (
          <p className="empty">
            No games match “{q}” in {cat}.
          </p>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── 03 GameGuide AI ───────────────────────── */

const STYLES = ["Competitive", "Casual", "Story", "Strategy", "Team play"] as const;
const HARDWARE = ["Phone", "Laptop", "Gaming PC", "Console"] as const;
const TIME = ["30 minutes", "1 to 2 hours", "All night"] as const;

export function Guide({ go }: { go: Go }) {
  const [styles, setStyles] = useState<string[]>(["Competitive", "Team play"]);
  const [hw, setHw] = useState<(typeof HARDWARE)[number]>("Laptop");
  const [time, setTime] = useState<(typeof TIME)[number]>("1 to 2 hours");
  const [state, setState] = useState<"idle" | "thinking" | "done">("idle");
  const timer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const picks = useMemo(() => {
    const hwKey = { Phone: "phone", Laptop: "laptop", "Gaming PC": "pc", Console: "console" }[
      hw
    ] as Game["hardware"][number];
    const tagFor: Record<string, string> = {
      Competitive: "competitive",
      Casual: "casual",
      Story: "story",
      Strategy: "strategy",
      "Team play": "team",
    };
    return GAMES.map((g) => {
      const runs = g.hardware.includes(hwKey);
      const hits = styles.filter((s) => g.tags.includes(tagFor[s]));
      const fast =
        time === "30 minutes" ? (g.tags.includes("fast") || g.tags.includes("casual") ? 8 : 0) : 0;
      const long =
        time === "All night" ? (g.tags.includes("story") || g.tags.includes("explore") ? 8 : 0) : 0;
      const score = Math.min(
        98,
        Math.round((runs ? 46 : 8) + hits.length * 18 + g.rating * 4 + fast + long),
      );
      const why = runs
        ? `Runs on your ${hw.toLowerCase()}${hits.length ? ` and fits ${hits.map((h) => h.toLowerCase()).join(" and ")}` : ""}.`
        : `Not built for a ${hw.toLowerCase()}, so it ranks lower.`;
      return { g, score, why };
    })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [styles, hw, time]);

  const ask = () => {
    setState("thinking");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("done"), 1300);
  };
  const toggleStyle = (s: string) => {
    setStyles(styles.includes(s) ? styles.filter((x) => x !== s) : [...styles, s]);
    setState("idle");
  };

  return (
    <div className="page wrap">
      <PageHead
        index="03"
        kicker="GameGuide AI"
        title="Tell us how"
        accent="you play"
        lead="Three questions about your style, your machine and your time. GameGuide ranks the catalogue for you."
      />
      <div className="guide">
        <div className="guide__form">
          <fieldset>
            <legend>
              <span className="mono">01</span> How do you like to play?
            </legend>
            <div className="chips">
              {STYLES.map((s) => (
                <button
                  key={s}
                  className={styles.includes(s) ? "is-on" : ""}
                  aria-pressed={styles.includes(s)}
                  onClick={() => toggleStyle(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>
              <span className="mono">02</span> What do you play on?
            </legend>
            <Chips
              items={HARDWARE}
              value={hw}
              onChange={(v) => (setHw(v), setState("idle"))}
              label="Hardware"
            />
          </fieldset>
          <fieldset>
            <legend>
              <span className="mono">03</span> How long tonight?
            </legend>
            <Chips
              items={TIME}
              value={time}
              onChange={(v) => (setTime(v), setState("idle"))}
              label="Time"
            />
          </fieldset>
          <Magnetic className="btn--lime btn--lg" onClick={ask}>
            <Icon name="spark" /> Find my games
          </Magnetic>
        </div>
        <div className={`guide__out is-${state}`}>
          <ArenaScene mode="orb" className="guide__orb" />
          {state === "idle" && (
            <p className="guide__note">Answer the three questions, then ask for your picks.</p>
          )}
          {state === "thinking" && (
            <div className="guide__thinking">
              <span className="scanline" />
              <p className="mono">Reading {GAMES.length} games against your answers…</p>
            </div>
          )}
          {state === "done" && (
            <ol className="picks">
              {picks.map(({ g, score, why }, i) => (
                <li key={g.name} style={{ "--i": i } as CSSProperties}>
                  <img src={g.image} alt="" />
                  <div>
                    <strong>{g.name}</strong>
                    <small>{why}</small>
                  </div>
                  <span className="match" style={{ "--p": score } as CSSProperties}>
                    {score}%
                  </span>
                </li>
              ))}
              <button className="link" onClick={() => go("lfg")}>
                Find a squad for these <Icon name="arrow" />
              </button>
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── 04 Players ───────────────────────── */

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

/* ───────────────────────── 05 LFG ───────────────────────── */

export function LFG({ openAuth }: { openAuth?: () => void }) {
  const { user, profile } = useAuth();
  const [lobbies, setLobbies] = useState<Lobby[]>(LOBBIES);
  const [mine, setMine] = useState<number[]>([]);
  const [game, setGame] = useState("All");
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({
    title: "",
    game: "Valorant",
    mode: "Competitive",
    rank: "Any",
    voice: "Voice optional" as Lobby["voice"],
    size: 5,
  });

  useEffect(() => {
    lfgService.getSessions().then((data) => {
      if (data && data.length > 0) {
        setLobbies(
          data.map((s, idx) => ({
            id: idx + 1,
            title: s.title,
            game: s.game,
            mode: s.mode,
            rank: s.requirement,
            voice: "Voice optional",
            filled: s.squadCount,
            size: parseInt(s.squad.split("/")[1]) || 5,
            host: s.host,
          })),
        );
      }
    });
  }, []);

  const gamesList = ["All", ...Array.from(new Set(lobbies.map((l) => l.game)))];
  const shown = lobbies.filter((l) => game === "All" || l.game === game);

  const toggle = (l: Lobby) => {
    const inIt = mine.includes(l.id);
    if (!inIt && l.filled >= l.size) return;
    if (!user && !inIt) {
      if (openAuth) openAuth();
      return;
    }
    setLobbies(
      lobbies.map((x) => (x.id === l.id ? { ...x, filled: x.filled + (inIt ? -1 : 1) } : x)),
    );
    setMine(inIt ? mine.filter((x) => x !== l.id) : [...mine, l.id]);
    if (user) {
      if (inIt) {
        lfgService.leaveSession(String(l.id), user.id);
      } else {
        lfgService.joinSession(String(l.id), user.id);
      }
    }
  };

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    if (!user) {
      if (openAuth) openAuth();
      return;
    }

    const id = Date.now();
    const hostName = profile?.display_name || profile?.username || user.email?.split("@")[0] || "You";
    const newLobby: Lobby = {
      id,
      ...draft,
      title: draft.title.trim(),
      filled: 1,
      host: hostName,
    };

    setLobbies([newLobby, ...lobbies]);
    setMine([...mine, id]);
    setCreating(false);
    setDraft({ ...draft, title: "" });

    await lfgService.createSession({
      host_id: user.id,
      title: draft.title.trim(),
      max_squad_size: draft.size,
      mode: draft.mode,
      rank_requirement: draft.rank,
    });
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
          <i /> {lobbies.reduce((n, l) => n + (l.size - l.filled), 0)} open seats
        </span>
      </div>
      <div className="lobbies">
        {shown.map((l) => {
          const inIt = mine.includes(l.id);
          const full = l.filled >= l.size && !inIt;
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
              <button
                className={`btn btn--sm ${inIt ? "btn--ghost" : "btn--lime"}`}
                disabled={full}
                onClick={() => toggle(l)}
              >
                {full ? "Lobby full" : inIt ? "Leave lobby" : "Join lobby"}
              </button>
            </Spot>
          );
        })}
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

/* ───────────────────────── 06 Tournaments ───────────────────────── */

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

/* ───────────────────────── 07 Live ───────────────────────── */

export function Live() {
  const [sel, setSel] = useState(0);
  const [playing, setPlaying] = useState(false);
  const s = STREAMS[sel];
  return (
    <div className="page wrap">
      <PageHead
        index="07"
        kicker="Live streams"
        title="On air"
        accent="right now"
        lead="Tournament feeds, Ethiopian casters and studio shows, sorted by who is watching."
      />
      <div className="live">
        <div className={`stage ${playing ? "is-playing" : ""}`}>
          <img key={s.title} src={s.image} alt={`${s.title} broadcast`} />
          <div className="stage__hud">
            <span className="tag tag--red">
              <i className="dot" /> Live
            </span>
            <span className="mono">
              <Icon name="users" size={14} /> {s.viewers.toLocaleString()} watching
            </span>
          </div>
          <button
            className="stage__play"
            onClick={() => setPlaying(!playing)}
            aria-label={playing ? "Pause stream" : "Play stream"}
          >
            {playing ? (
              <span className="eq">
                <i />
                <i />
                <i />
                <i />
              </span>
            ) : (
              <Icon name="play" size={30} />
            )}
          </button>
          <div className="stage__foot">
            <div>
              <h2>{s.title}</h2>
              <p>
                {s.caster} · {s.game}
              </p>
            </div>
          </div>
        </div>
        <div className="streams">
          <h3 className="board__title">Top channels</h3>
          {STREAMS.map((x, i) => (
            <button
              key={x.title}
              className={`stream ${i === sel ? "is-on" : ""}`}
              onClick={() => (setSel(i), setPlaying(false))}
            >
              <img src={x.image} alt="" />
              <span>
                <b>{x.title}</b>
                <small>
                  {x.caster} · {x.game}
                </small>
              </span>
              <span className="mono stream__v">
                <i className="dot dot--red" /> {(x.viewers / 1000).toFixed(1)}K
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── 08 Communities ───────────────────────── */

export function Communities({ openAuth }: { openAuth?: () => void }) {
  const { user } = useAuth();
  const [joined, setJoined] = useState<string[]>([]);
  const [commList, setCommList] = useState(COMMUNITIES);

  useEffect(() => {
    communitiesService.getCommunities().then((data) => {
      if (data && data.length > 0) {
        setCommList(
          data.map((c, idx) => ({
            name: c.name,
            about: c.description,
            members: parseInt(c.members.replace(/[^0-9]/g, "")) || (idx + 1) * 1200,
            activity: 80 - idx * 5,
            image: c.image || COMMUNITIES[idx % COMMUNITIES.length].image,
          })),
        );
      }
    });
  }, []);

  const handleJoin = (name: string) => {
    const isJoined = joined.includes(name);
    if (!user && !isJoined) {
      if (openAuth) openAuth();
      return;
    }
    setJoined(isJoined ? joined.filter((x) => x !== name) : [...joined, name]);
  };

  return (
    <div className="page wrap">
      <PageHead
        index="08"
        kicker="Communities"
        title="Your city,"
        accent="your game"
        lead="Hubs for the places and games you care about, each with its members and how busy it is this week."
      />
      <div className="hubs">
        {commList.map((c, i) => {
          const on = joined.includes(c.name);
          return (
            <Spot as="article" key={c.name} className={`hub ${i === 1 ? "is-big" : ""}`}>
              <img src={c.image} alt="" loading="lazy" />
              <div className="hub__shade" />
              <div className="hub__body">
                <h3>{c.name}</h3>
                <p>{c.about}</p>
                <div className="hub__stats">
                  <span>
                    <b>{(c.members + (on ? 1 : 0)).toLocaleString()}</b> members
                  </span>
                  <span className="hub__act">
                    Activity <Bar value={c.activity} />
                  </span>
                </div>
                <button
                  className={`btn btn--sm ${on ? "btn--ghost" : "btn--lime"}`}
                  onClick={() => handleJoin(c.name)}
                >
                  {on ? "Joined" : "Join community"}
                </button>
              </div>
            </Spot>
          );
        })}
      </div>
    </div>
  );
}

/* ───────────────────────── 09 Messages ───────────────────────── */

type Msg = { from: "me" | "them"; text: string; invite?: boolean };

export function Messages() {
  const { user } = useAuth();
  const convos = [
    {
      name: "Arena public chat",
      sub: "128 online",
      tone: "#a3e635",
      unread: 12,
      status: "Public channel",
      game: "",
      mutual: [] as string[],
    },
    {
      name: "NovaET",
      sub: "Queue after the match?",
      tone: "#a3e635",
      unread: 2,
      status: "In game",
      game: "Valorant · Competitive · 9–7",
      mutual: ["Valorant Addis", "Ethio Esports Network"],
    },
    {
      name: "Kiro",
      sub: "Lobby is open",
      tone: "#8b5cf6",
      unread: 0,
      status: "Online",
      game: "Apex Legends · Lobby",
      mutual: ["PUBG Mobile ET"],
    },
    {
      name: "Selam",
      sub: "gg! same time tomorrow",
      tone: "#f472b6",
      unread: 0,
      status: "Away",
      game: "",
      mutual: ["Strategy Table"],
    },
  ];
  const [active, setActive] = useState(1);
  const [threads, setThreads] = useState<Record<number, Msg[]>>({
    0: [
      { from: "them", text: "NovaET: Anyone joining the community customs tonight?" },
      { from: "them", text: "Kiro: I can host an Apex lobby after the stream." },
    ],
    1: [
      { from: "them", text: "Are you free for two ranked games?" },
      { from: "me", text: "Yes. I’ll join after the qualifier." },
      { from: "them", text: "", invite: true },
    ],
    2: [{ from: "them", text: "Lobby is open, code is in the invite." }],
    3: [{ from: "them", text: "gg! same time tomorrow" }],
  });
  const [unread, setUnread] = useState(convos.map((c) => c.unread));
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [partied, setPartied] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const c = convos[active];

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [threads, active, typing]);

  const open = (i: number) => {
    setActive(i);
    setUnread(unread.map((u, j) => (j === i ? 0 : u)));
  };

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setThreads({ ...threads, [active]: [...(threads[active] ?? []), { from: "me", text }] });
    setDraft("");

    if (user) {
      await messagingService.sendMessage({
        conversation_id: "general-public-chat",
        sender_id: user.id,
        message_text: text,
      });
    }
  };

  // Typing indicator when the other side is in game.
  useEffect(() => {
    if (active !== 1) return;
    const a = window.setTimeout(() => setTyping(true), 1800);
    const b = window.setTimeout(() => setTyping(false), 4200);
    return () => (window.clearTimeout(a), window.clearTimeout(b));
  }, [active, threads]);

  return (
    <div className="chat">
      <aside className="chat__list">
        <h1>Messages</h1>
        {convos.map((x, i) => (
          <button
            key={x.name}
            className={`convo ${i === active ? "is-on" : ""}`}
            onClick={() => open(i)}
          >
            {i === 0 ? (
              <span className="convo__public">
                <Icon name="users" />
              </span>
            ) : (
              <Avatar name={x.name} tone={x.tone} online={x.status !== "Away"} size={42} />
            )}
            <span className="convo__text">
              <b>{x.name}</b>
              <small>{x.sub}</small>
            </span>
            {unread[i] > 0 && <span className="badge">{unread[i]}</span>}
          </button>
        ))}
      </aside>
      <section className="chat__thread">
        <header>
          <b>{c.name}</b>
          <small className={c.status === "In game" ? "lime" : "muted"}>{c.status}</small>
        </header>
        <div className="thread">
          {(threads[active] ?? []).map((m, i) =>
            m.invite ? (
              <div key={i} className="invite">
                <span className="invite__icon">
                  <Icon name="play" />
                </span>
                <span>
                  <small className="mono">Game invite</small>
                  <b>Valorant · Competitive · 3/5</b>
                </span>
                <button
                  className={`btn btn--sm ${partied ? "btn--ghost" : "btn--lime"}`}
                  onClick={() => setPartied(!partied)}
                >
                  {partied ? "In party" : "Join party"}
                </button>
              </div>
            ) : (
              <p key={i} className={`bubble ${m.from === "me" ? "is-me" : ""}`}>
                {m.text}
              </p>
            ),
          )}
          {typing && (
            <p className="bubble typing" aria-label={`${c.name} is typing`}>
              <i />
              <i />
              <i />
            </p>
          )}
          <div ref={end} />
        </div>
        <form onSubmit={send}>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Message ${c.name}`}
            aria-label="Message"
          />
          <button className="btn btn--lime" aria-label="Send">
            <Icon name="send" />
          </button>
        </form>
      </section>
      <aside className="chat__side">
        {active === 0 ? (
          <>
            <span className="convo__public is-big">
              <Icon name="users" size={28} />
            </span>
            <h2>Arena public chat</h2>
            <p className="muted">Everyone on CCC Arena can read and post here. Keep it friendly.</p>
          </>
        ) : (
          <>
            <Avatar name={c.name} tone={c.tone} online={c.status !== "Away"} size={80} />
            <h2>{c.name}</h2>
            <span className={`tag ${c.status === "In game" ? "tag--lime" : ""}`}>{c.status}</span>
            {c.game && <p className="muted">{c.game}</p>}
            <h3 className="mono">Mutual communities</h3>
            <ul>
              {c.mutual.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </>
        )}
      </aside>
    </div>
  );
}

/* ───────────────────────── 10 Developer hub ───────────────────────── */

function Spark({ points }: { points: number[] }) {
  const max = Math.max(...points);
  const d = points
    .map((p, i) => `${(i / (points.length - 1)) * 100},${40 - (p / max) * 36}`)
    .join(" ");
  return (
    <svg className="spark" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={d} pathLength={1} />
    </svg>
  );
}

const STEPS = ["Game details", "Build upload", "Store page", "Review"] as const;

export function Developers({ openAuth }: { openAuth?: () => void }) {
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    title: "",
    genre: "Action RPG",
    version: "1.0.0",
    file: "",
    blurb: "",
  });
  const [log, setLog] = useState([
    {
      v: "0.9.4",
      date: "12 Jun",
      note: "New Lalibela map, fixed save bug on laptops",
      status: "Live",
    },
    { v: "0.9.3", date: "28 May", note: "Amharic voice pack, controller support", status: "Live" },
  ]);

  const submit = async () => {
    if (!user) {
      if (openAuth) openAuth();
      return;
    }

    setLog([
      {
        v: form.version,
        date: "Today",
        note: form.blurb || `${form.title || "New build"} submitted`,
        status: "In review",
      },
      ...log,
    ]);

    await gamesService.submitGame({
      title: form.title || "Indie Game Title",
      genre: form.genre,
      description: form.blurb,
      cover_image: IMG.arcade,
      platforms: ["PC"],
      is_ethiopian_spotlight: true,
    });

    setStep(0);
    setForm({ ...form, title: "", file: "", blurb: "" });
  };

  return (
    <div className="page wrap">
      <PageHead
        index="10"
        kicker="Developer hub"
        title="Ship your game"
        accent="to Ethiopia"
        lead="A dashboard for indie studios across Ethiopia and Africa: submit builds, track versions and read what players say."
      />
      <div className="dev-stats">
        {[
          { k: "Impressions", v: 182400, pts: [8, 12, 10, 18, 22, 19, 28, 34] },
          { k: "Downloads", v: 12860, pts: [3, 5, 4, 7, 9, 8, 12, 15] },
          { k: "Community reviews", v: 940, pts: [1, 2, 2, 3, 5, 4, 6, 8] },
        ].map((s) => (
          <Spot key={s.k} className="stat">
            <small className="mono">{s.k} · 30 days</small>
            <b>
              <Counter to={s.v} />
            </b>
            <Spark points={s.pts} />
          </Spot>
        ))}
      </div>
      <div className="dev">
        <Spot className="submit">
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s} className={i === step ? "is-on" : i < step ? "is-done" : ""}>
                <span className="mono">
                  {i < step ? <Icon name="check" size={14} /> : `0${i + 1}`}
                </span>{" "}
                {s}
              </li>
            ))}
          </ol>
          <div className="submit__body" key={step}>
            {step === 0 && (
              <>
                <label className="field">
                  <span>Game title</span>
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Kiros: Origins"
                  />
                </label>
                <label className="field">
                  <span>Genre</span>
                  <select
                    value={form.genre}
                    onChange={(e) => setForm({ ...form, genre: e.target.value })}
                  >
                    {["Action RPG", "Strategy", "Shooter", "Sports", "Puzzle", "Casual"].map(
                      (g) => (
                        <option key={g}>{g}</option>
                      ),
                    )}
                  </select>
                </label>
              </>
            )}
            {step === 1 && (
              <>
                <label className="field">
                  <span>Version</span>
                  <input
                    value={form.version}
                    onChange={(e) => setForm({ ...form, version: e.target.value })}
                  />
                </label>
                <label className="drop">
                  <Icon name="upload" size={26} />
                  <b>{form.file || "Choose a build file"}</b>
                  <small className="muted">.zip, .apk or .exe</small>
                  <input
                    type="file"
                    onChange={(e) => setForm({ ...form, file: e.target.files?.[0]?.name ?? "" })}
                  />
                </label>
              </>
            )}
            {step === 2 && (
              <label className="field">
                <span>What's new in this version</span>
                <textarea
                  rows={5}
                  value={form.blurb}
                  onChange={(e) => setForm({ ...form, blurb: e.target.value })}
                  placeholder="New map, Amharic subtitles, faster loading on phones"
                />
              </label>
            )}
            {step === 3 && (
              <dl className="review">
                <div>
                  <dt>Title</dt>
                  <dd>{form.title || "Untitled"}</dd>
                </div>
                <div>
                  <dt>Genre</dt>
                  <dd>{form.genre}</dd>
                </div>
                <div>
                  <dt>Version</dt>
                  <dd>{form.version}</dd>
                </div>
                <div>
                  <dt>Build</dt>
                  <dd>{form.file || "No file chosen"}</dd>
                </div>
              </dl>
            )}
          </div>
          <div className="submit__nav">
            <button
              className="btn btn--ghost btn--sm"
              disabled={step === 0}
              onClick={() => setStep(step - 1)}
            >
              Back
            </button>
            {step < 3 ? (
              <button className="btn btn--lime btn--sm" onClick={() => setStep(step + 1)}>
                Next step <Icon name="arrow" size={15} />
              </button>
            ) : (
              <button className="btn btn--lime btn--sm" onClick={submit}>
                Submit for review
              </button>
            )}
          </div>
        </Spot>
        <div className="changelog">
          <h3 className="board__title">Changelog</h3>
          {log.map((l) => (
            <div key={l.v + l.date} className="log">
              <span className="mono lime">v{l.v}</span>
              <span>
                <b>{l.note}</b>
                <small className="muted">{l.date}</small>
              </span>
              <span className={`tag ${l.status === "Live" ? "tag--lime" : "tag--violet"}`}>
                {l.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── 11 Profile ───────────────────────── */

const PTABS = ["Overview", "Games", "Achievements", "Tournament history", "Friends"] as const;
const TONES = ["#a3e635", "#8b5cf6", "#f97316", "#38bdf8", "#f472b6", "#facc15"];

type ProfileData = { name: string; bio: string; location: string; city: string; tone: string };

export function Profile({ openAuth }: { openAuth?: () => void }) {
  const { user, profile, updateProfile, signOut } = useAuth();

  const currentProfile: ProfileData = useMemo(() => {
    if (profile) {
      return {
        name: profile.display_name || profile.username || "Arena Player",
        bio: profile.bio || "Ranked most nights, LAN on weekends.",
        location: profile.country || "Ethiopia",
        city: profile.city || "Addis Ababa",
        tone: profile.avatar_color || "#a3e635",
      };
    }
    return {
      name: "Guest Explorer",
      bio: "Browsing CCC Arena as Guest. Sign in to track stats and tournaments.",
      location: "Ethiopia",
      city: "Addis Ababa",
      tone: "#8a93a3",
    };
  }, [profile]);

  const [p, setP] = useState<ProfileData>(currentProfile);
  useEffect(() => {
    setP(currentProfile);
  }, [currentProfile]);

  const [edit, setEdit] = useState<ProfileData | null>(null);
  const [tab, setTab] = useState<(typeof PTABS)[number]>("Overview");
  const [saved, setSaved] = useState(false);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!edit) return;
    setP(edit);
    if (user) {
      await updateProfile({
        display_name: edit.name,
        bio: edit.bio,
        city: edit.city,
        country: edit.location,
        avatar_color: edit.tone,
      });
    }
    setEdit(null);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div className="page wrap">
      <section className="profile">
        <img className="profile__cover" src={IMG.setup} alt="" />
        <div className="profile__shade" />
        <div className="profile__id">
          <Avatar name={p.name} tone={p.tone} online={!!user} size={96} />
          <div>
            <span className="mono muted">
              {user ? `Player · Level ${profile?.level ?? 1}` : "Visitor · Guest Mode"}
            </span>
            <h1>{p.name}</h1>
            <p>{p.bio}</p>
            <small className="muted">
              <Icon name="pin" size={14} /> {p.city}, {p.location}
            </small>
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {user ? (
              <>
                <button className="btn btn--ghost" onClick={() => setEdit(p)}>
                  <Icon name="edit" size={16} /> Edit profile
                </button>
                <button className="btn btn--ghost" onClick={() => signOut()}>
                  Sign out
                </button>
              </>
            ) : (
              <button className="btn btn--lime" onClick={openAuth}>
                Sign in / Register
              </button>
            )}
          </div>
        </div>
        {saved && <span className="toast">Profile saved</span>}
      </section>

      {edit && (
        <form className="editor" onSubmit={save}>
          <label className="field">
            <span>Display name</span>
            <input
              required
              value={edit.name}
              onChange={(e) => setEdit({ ...edit, name: e.target.value })}
            />
          </label>
          <label className="field">
            <span>Preferred city</span>
            <input value={edit.city} onChange={(e) => setEdit({ ...edit, city: e.target.value })} />
          </label>
          <label className="field">
            <span>Location</span>
            <input
              value={edit.location}
              onChange={(e) => setEdit({ ...edit, location: e.target.value })}
            />
          </label>
          <label className="field editor__bio">
            <span>Bio</span>
            <textarea
              rows={3}
              value={edit.bio}
              onChange={(e) => setEdit({ ...edit, bio: e.target.value })}
            />
          </label>
          <fieldset className="editor__tones">
            <legend>Avatar colour</legend>
            {TONES.map((t) => (
              <button
                type="button"
                key={t}
                aria-label={`Colour ${t}`}
                aria-pressed={edit.tone === t}
                className={edit.tone === t ? "is-on" : ""}
                style={{ background: t }}
                onClick={() => setEdit({ ...edit, tone: t })}
              />
            ))}
          </fieldset>
          <div className="editor__actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEdit(null)}>
              Cancel
            </button>
            <button className="btn btn--lime btn--sm">Save profile</button>
          </div>
        </form>
      )}

      <div className="tabs" role="tablist">
        {PTABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            className={tab === t ? "is-on" : ""}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="tab-body" key={tab}>
        {tab === "Overview" && (
          <>
            <div className="pstats">
              <Spot className="stat">
                <small className="mono">Matches played</small>
                <b>
                  <Counter to={profile?.matches_played ?? 1284} />
                </b>
              </Spot>
              <Spot className="stat">
                <small className="mono">Win rate</small>
                <b>
                  <Counter to={profile?.win_rate_pct ?? 58.4} decimals={1} suffix="%" />
                </b>
              </Spot>
              <Spot className="stat">
                <small className="mono">Average K/D</small>
                <b>
                  <Counter to={profile?.kd_ratio ?? 1.37} decimals={2} />
                </b>
              </Spot>
              <Spot className="stat">
                <small className="mono">Hours played</small>
                <b>
                  <Counter to={profile?.playtime_hours ?? 942} />
                </b>
              </Spot>
            </div>
            <h3 className="board__title">Favourite games</h3>
            <div className="fav">
              {GAMES.slice(0, 3).map((g) => (
                <GameCard key={g.name} g={g} />
              ))}
            </div>
          </>
        )}
        {tab === "Games" && (
          <div className="fav">
            {GAMES.slice(0, 6).map((g) => (
              <GameCard key={g.name} g={g} />
            ))}
          </div>
        )}
        {tab === "Achievements" && (
          <div className="achievements">
            {ACHIEVEMENTS.map((a) => (
              <Spot key={a.name} className={`ach ${a.unlocked ? "is-on" : ""}`}>
                <span className="ach__badge">
                  <Icon name={a.unlocked ? "trophy" : "spark"} size={22} />
                </span>
                <b>{a.name}</b>
                <small className="muted">{a.detail}</small>
                <span className="mono">{a.unlocked ? "Unlocked" : "Locked"}</span>
              </Spot>
            ))}
          </div>
        )}
        {tab === "Tournament history" && (
          <div className="history">
            {[
              ["Addis Masters · Season 02", "Champions", "1st"],
              ["Horn of Africa Open", "Semifinal", "3rd"],
              ["Night Shift Series #4", "Group stage", "9th"],
            ].map(([n, r, pl]) => (
              <div key={n} className="log">
                <span className="mono lime">{pl}</span>
                <span>
                  <b>{n}</b>
                  <small className="muted">{r}</small>
                </span>
                <Icon name="trophy" />
              </div>
            ))}
          </div>
        )}
        {tab === "Friends" && (
          <div className="friends">
            {PLAYERS.slice(0, 5).map((f) => (
              <div key={f.name} className="friend">
                <Avatar name={f.name} tone={f.tone} online={f.online} />
                <span>
                  <b>{f.name}</b>
                  <small className="muted">{f.online ? `Playing ${f.game}` : "Offline"}</small>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── 12 Admin ───────────────────────── */

export function Admin() {
  const [platformStats, setPlatformStats] = useState({
    totalUsers: 48230,
    activeGames: 64,
    tournaments: 12,
    openReports: 4,
  });

  const [queue, setQueue] = useState([
    { id: "1", kind: "Game submission", title: "Kiros: Origins 0.9.5", status: "Pending" },
    { id: "2", kind: "Community report", title: "Spam in PUBG Mobile ET", status: "Pending" },
    { id: "3", kind: "Game submission", title: "Gebeta Wars 1.2", status: "Pending" },
    { id: "4", kind: "Community report", title: "Name change abuse, Valorant Addis", status: "Pending" },
  ]);

  useEffect(() => {
    adminService.getPlatformStats().then((data) => {
      if (data) {
        setPlatformStats({
          totalUsers: data.totalUsers,
          activeGames: data.activeGames,
          tournaments: data.tournaments,
          openReports: data.openReports,
        });
      }
    });

    adminService.getReports().then(({ data }) => {
      if (data && data.length > 0) {
        setQueue(
          data.map((r) => ({
            id: r.id,
            kind: r.target_type === "community" ? "Community report" : "Player report",
            title: r.reason || "Reported content",
            status: r.status === "under_review" ? "Pending" : r.status === "resolved" ? "Approved" : "Rejected",
          })),
        );
      }
    });
  }, []);

  const act = async (id: string, idx: number, status: string) => {
    setQueue(queue.map((q, j) => (j === idx ? { ...q, status } : q)));
    await adminService.updateReportStatus(
      id,
      status === "Approved" ? "resolved" : "dismissed",
    );
  };

  const weeks = [42, 55, 48, 66, 72, 61, 84, 90, 78, 96, 88, 104];

  return (
    <div className="page wrap">
      <PageHead
        index="12"
        kicker="Admin console"
        title="The arena,"
        accent="at a glance"
        lead="Registered users, active games, running tournaments and the reports waiting on you."
      />
      <div className="dev-stats dev-stats--4">
        <Spot className="stat">
          <small className="mono">Registered users</small>
          <b>
            <Counter to={platformStats.totalUsers} />
          </b>
        </Spot>
        <Spot className="stat">
          <small className="mono">Active games</small>
          <b>
            <Counter to={platformStats.activeGames} />
          </b>
        </Spot>
        <Spot className="stat">
          <small className="mono">Ongoing tournaments</small>
          <b>
            <Counter to={platformStats.tournaments} />
          </b>
        </Spot>
        <Spot className="stat">
          <small className="mono">Open reports</small>
          <b>
            <Counter
              to={queue.filter((q) => q.status === "Pending").length}
            />
          </b>
        </Spot>
      </div>
      <div className="admin">
        <Spot className="chart">
          <h3 className="board__title">Weekly active players (thousands)</h3>
          <div className="chart__bars">
            {weeks.map((w, i) => (
              <span key={i} style={{ "--h": `${(w / 104) * 100}%`, "--i": i } as CSSProperties}>
                <b className="mono">{w}</b>
              </span>
            ))}
          </div>
        </Spot>
        <div className="queue">
          <h3 className="board__title">Review queue</h3>
          {queue.map((q, i) => (
            <div key={q.id + q.title} className={`qrow is-${q.status.toLowerCase()}`}>
              <span>
                <small className="mono muted">{q.kind}</small>
                <b>{q.title}</b>
              </span>
              {q.status === "Pending" ? (
                <span className="qrow__act">
                  <button className="btn btn--sm btn--ghost" onClick={() => act(q.id, i, "Rejected")}>
                    Reject
                  </button>
                  <button className="btn btn--sm btn--lime" onClick={() => act(q.id, i, "Approved")}>
                    Approve
                  </button>
                </span>
              ) : (
                <span className={`tag ${q.status === "Approved" ? "tag--lime" : "tag--red"}`}>
                  {q.status}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
