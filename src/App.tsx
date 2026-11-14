import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { PRIMARY_NAV, ROUTES, TELEGRAM, type Route } from "./data";
import {
  Admin,
  Communities,
  Developers,
  Games,
  Guide,
  Home,
  LFG,
  Live,
  Messages,
  Players,
  Profile,
  Tournaments,
} from "./pages";
import { Avatar, Icon, type IconName } from "./ui";
import { AuthProvider, useAuth } from "./hooks/useAuth";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const num = (id: Route) => String(ROUTES.findIndex((r) => r.id === id) + 1).padStart(2, "0");
const routeFromPath = (path: string): Route => {
  const clean = path.replace(/\/+$/, "") || "/";
  return ROUTES.find((r) => r.path === clean)?.id ?? "home";
};

const ROUTE_ICON: Record<Route, IconName> = {
  home: "spark",
  games: "play",
  guide: "spark",
  players: "users",
  lfg: "plus",
  tournaments: "trophy",
  live: "play",
  communities: "users",
  messages: "send",
  developers: "upload",
  profile: "edit",
  admin: "check",
};

/* Intro: the name rises, a counter runs, the curtain lifts. */
function Loader({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0);
  const [out, setOut] = useState(false);
  useEffect(() => {
    if (reducedMotion()) {
      onDone();
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1500);
      setN(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setOut(true);
        window.setTimeout(onDone, 800);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);
  return (
    <div className={`loader ${out ? "is-out" : ""}`} aria-hidden="true">
      <div className="loader__name">
        {"CCC ARENA".split("").map((ch, i) => (
          <span key={i} style={{ animationDelay: `${0.05 * i}s` }}>
            {ch === " " ? "\u00a0" : ch}
          </span>
        ))}
      </div>
      <div className="loader__foot mono">
        <span>Season 03</span>
        <span>{String(n).padStart(3, "0")}</span>
      </div>
      <span className="loader__bar" style={{ transform: `scaleX(${n / 100})` }} />
    </div>
  );
}

/* Page transition: a wave rolls up over the page carrying the next page's number and name. */
function Wipe({
  phase,
  label,
}: {
  phase: "idle" | "in" | "out";
  label: { n: string; name: string };
}) {
  return (
    <div className={`wipe is-${phase}`} aria-hidden="true">
      <svg className="wipe__wave wipe__wave--top" viewBox="0 0 800 100" preserveAspectRatio="none">
        <path d="M0,55 Q50,5 100,55 T200,55 T300,55 T400,55 T500,55 T600,55 T700,55 T800,55 V100 H0 Z" />
      </svg>
      <div className="wipe__label">
        <span className="mono">{label.n}</span>
        <strong>
          {label.name.split(" ").map((w, i) => (
            <span key={i} style={{ animationDelay: `${0.25 + i * 0.07}s` }}>
              {w}
            </span>
          ))}
        </strong>
      </div>
      <svg
        className="wipe__wave wipe__wave--bottom"
        viewBox="0 0 800 100"
        preserveAspectRatio="none"
      >
        <path d="M0,55 Q50,5 100,55 T200,55 T300,55 T400,55 T500,55 T600,55 T700,55 T800,55 V100 H0 Z" />
      </svg>
    </div>
  );
}

function useAddisClock() {
  const fmt = useMemo(
    () =>
      new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Africa/Addis_Ababa",
      }),
    [],
  );
  const [now, setNow] = useState(() => fmt.format(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => setNow(fmt.format(new Date())), 15000);
    return () => window.clearInterval(id);
  }, [fmt]);
  return now;
}

function Search({ close, go }: { close: () => void; go: (r: Route) => void }) {
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const list = ROUTES.filter((r) =>
    `${r.label} ${r.blurb}`.toLowerCase().includes(q.toLowerCase()),
  );
  useEffect(() => setI(0), [q]);
  return (
    <div className="modal modal--top" role="dialog" aria-modal="true" aria-label="Search CCC Arena">
      <button className="modal__scrim" aria-label="Close search" onClick={close} />
      <div className="palette">
        <label className="palette__in">
          <Icon name="search" size={20} />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search pages, games, people"
            aria-label="Search"
            onKeyDown={(e) => {
              if (e.key === "ArrowDown")
                (e.preventDefault(), setI(Math.min(list.length - 1, i + 1)));
              if (e.key === "ArrowUp") (e.preventDefault(), setI(Math.max(0, i - 1)));
              if (e.key === "Enter" && list[i]) go(list[i].id);
            }}
          />
          <kbd>Esc</kbd>
        </label>
        <div className="palette__list">
          {list.map((r, j) => (
            <button
              key={r.id}
              className={j === i ? "is-on" : ""}
              onMouseEnter={() => setI(j)}
              onClick={() => go(r.id)}
            >
              <span className="mono">{num(r.id)}</span>
              <span>
                <b>{r.label}</b>
                <small>{r.blurb}</small>
              </span>
              <Icon name="arrow" />
            </button>
          ))}
          {list.length === 0 && <p className="empty">Nothing called “{q}”.</p>}
        </div>
      </div>
    </div>
  );
}

const PACKS = [
  { game: "Valorant", unit: "VP", packs: ["475", "1,000", "2,050"] },
  { game: "PUBG Mobile", unit: "UC", packs: ["325", "660", "1,800"] },
  { game: "EA FC 25", unit: "Points", packs: ["500", "1,050", "2,200"] },
  { game: "Apex Legends", unit: "Coins", packs: ["500", "1,000", "2,150"] },
];

function Buy({ close }: { close: () => void }) {
  const [g, setG] = useState(0);
  const [p, setP] = useState(1);
  const sel = PACKS[g];
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Buy in-game currency">
      <button className="modal__scrim" aria-label="Close" onClick={close} />
      <div className="modal__panel buy">
        <header>
          <div>
            <span className="mono muted">Partner checkout</span>
            <h2>Buy in-game currency</h2>
          </div>
          <button className="icon-btn" aria-label="Close" onClick={close}>
            <Icon name="close" />
          </button>
        </header>
        <div className="chips">
          {PACKS.map((x, i) => (
            <button
              key={x.game}
              className={i === g ? "is-on" : ""}
              aria-pressed={i === g}
              onClick={() => setG(i)}
            >
              {x.game}
            </button>
          ))}
        </div>
        <div className="buy__packs">
          {sel.packs.map((amount, i) => (
            <button
              key={amount}
              className={`pack ${i === p ? "is-on" : ""}`}
              onClick={() => setP(i)}
            >
              <Icon name="coins" size={22} />
              <b>{amount}</b>
              <small>{sel.unit}</small>
            </button>
          ))}
        </div>
        <p className="buy__note">
          <Icon name="check" size={16} /> Payment and delivery happen in our partner’s Telegram bot.
          CCC Arena never holds your money or a balance.
        </p>
        <a
          className="btn btn--lime btn--lg"
          href={TELEGRAM}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="telegram" /> Pay {sel.packs[p]} {sel.unit} on Telegram
        </a>
      </div>
    </div>
  );
}

function AuthModal({ close }: { close: () => void }) {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ text: string; error: boolean } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    if (mode === "signin") {
      const { error } = await signIn(email, password);
      setLoading(false);
      if (error) {
        setMsg({ text: error.message || "Failed to sign in", error: true });
      } else {
        close();
      }
    } else {
      const uname = username.trim() || email.split("@")[0];
      const dname = displayName.trim() || uname;
      const { error } = await signUp(email, password, uname, dname);
      setLoading(false);
      if (error) {
        setMsg({ text: error.message || "Failed to create account", error: true });
      } else {
        setMsg({ text: "Account created! Check your email to confirm, or sign in.", error: false });
      }
    }
  };

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Sign In or Register">
      <button className="modal__scrim" aria-label="Close" onClick={close} />
      <div className="modal__panel" style={{ maxWidth: 460 }}>
        <header>
          <div>
            <span className="mono muted">CCC Arena Account</span>
            <h2>{mode === "signin" ? "Sign In" : "Create Account"}</h2>
          </div>
          <button className="icon-btn" aria-label="Close" onClick={close}>
            <Icon name="close" />
          </button>
        </header>

        <div className="chips" style={{ marginBottom: 20 }}>
          <button
            className={mode === "signin" ? "is-on" : ""}
            onClick={() => { setMode("signin"); setMsg(null); }}
          >
            Sign In
          </button>
          <button
            className={mode === "signup" ? "is-on" : ""}
            onClick={() => { setMode("signup"); setMsg(null); }}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {mode === "signup" && (
            <>
              <label className="field">
                <span>Display Name</span>
                <input
                  required
                  placeholder="Nahom Alemu"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </label>
              <label className="field">
                <span>Username</span>
                <input
                  required
                  placeholder="nahom_et"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </label>
            </>
          )}

          <label className="field">
            <span>Email Address</span>
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              required
              minLength={6}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {msg && (
            <p className={msg.error ? "error" : "lime"} style={{ fontSize: 13, margin: "4px 0" }}>
              {msg.text}
            </p>
          )}

          <button className="btn btn--lime btn--lg" type="submit" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? "Processing..." : mode === "signin" ? "Sign In" : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

function MainApp() {
  const { user, profile } = useAuth();
  const [route, setRoute] = useState<Route>(() => routeFromPath(window.location.pathname));
  const [booted, setBooted] = useState(false);
  const [phase, setPhase] = useState<"idle" | "in" | "out">("idle");
  const [label, setLabel] = useState({ n: "01", name: "Home" });
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [buy, setBuy] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const busy = useRef(false);
  const clock = useAddisClock();
  const meta = ROUTES.find((r) => r.id === route)!;
  const finishBoot = useCallback(() => setBooted(true), []);

  useEffect(() => {
    document.title = "ccc-arena";
  }, [route]);

  const navigate = useCallback(
    (next: Route, push = true) => {
      setMenu(false);
      setSearch(false);
      if (next === route || busy.current) return;
      const r = ROUTES.find((x) => x.id === next)!;
      if (push) window.history.pushState({}, "", r.path);
      if (reducedMotion()) {
        setRoute(next);
        window.scrollTo(0, 0);
        return;
      }
      busy.current = true;
      setLabel({ n: num(next), name: r.label });
      setPhase("in");
      window.setTimeout(() => {
        setRoute(next);
        window.scrollTo(0, 0);
        setPhase("out");
        window.setTimeout(() => {
          setPhase("idle");
          busy.current = false;
        }, 700);
      }, 820);
    },
    [route],
  );

  useEffect(() => {
    const onPop = () => navigate(routeFromPath(window.location.pathname), false);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [navigate]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch((s) => !s);
      }
      if (e.key === "Escape") {
        setSearch(false);
        setMenu(false);
        setBuy(false);
        setAuthOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Soft glow follows the pointer across the page.
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      document.documentElement.style.setProperty("--gx", `${e.clientX}px`);
      document.documentElement.style.setProperty("--gy", `${e.clientY}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menu || search || buy || authOpen ? "hidden" : "";
  }, [menu, search, buy, authOpen]);

  const userDisplayName = user
    ? profile?.display_name || profile?.username || user.email?.split("@")[0] || "Player"
    : null;

  const pages: Record<Route, ReactNode> = {
    home: <Home go={navigate} openAuth={() => setAuthOpen(true)} />,
    games: <Games />,
    guide: <Guide go={navigate} />,
    players: <Players />,
    lfg: <LFG openAuth={() => setAuthOpen(true)} />,
    tournaments: <Tournaments openAuth={() => setAuthOpen(true)} />,
    live: <Live />,
    communities: <Communities openAuth={() => setAuthOpen(true)} />,
    messages: <Messages />,
    developers: <Developers openAuth={() => setAuthOpen(true)} />,
    profile: <Profile openAuth={() => setAuthOpen(true)} />,
    admin: <Admin />,
  };

  return (
    <div className={`app ${booted ? "is-booted" : ""}`}>
      {!booted && <Loader onDone={finishBoot} />}
      <Wipe phase={phase} label={label} />
      <div className="glow" aria-hidden="true" />
      <a className="skip" href="#main">
        Skip to content
      </a>

      <header className={`chrome ${menu ? "is-menu" : ""}`}>
        <button className="brand" onClick={() => navigate("home")} aria-label="CCC Arena home">
          <span className="brand__mark" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="brand__name">CCC Arena</span>
        </button>

        <nav className="chrome__nav" aria-label="Main">
          {PRIMARY_NAV.map((id) => {
            const r = ROUTES.find((x) => x.id === id)!;
            return (
              <button
                key={id}
                aria-current={route === id ? "page" : undefined}
                onClick={() => navigate(id)}
              >
                <span className="roll">
                  <span>{r.short.toUpperCase()}</span>
                  <span aria-hidden="true">{r.short.toUpperCase()}</span>
                </span>
                <sup>{num(id)}</sup>
              </button>
            );
          })}
        </nav>

        <div className="chrome__right">
          <span className="clock mono">
            Addis <b>{clock}</b>
          </span>
          <button className="search-btn" onClick={() => setSearch(true)} aria-label="Search">
            <Icon name="search" size={16} />
            <kbd>⌘K</kbd>
          </button>
          <button className="btn btn--lime btn--sm buy-btn" onClick={() => setBuy(true)}>
            <Icon name="coins" size={16} /> Buy credits
          </button>

          {user ? (
            <button className="me" onClick={() => navigate("profile")} aria-label="Your profile">
              <Avatar
                name={userDisplayName || "Player"}
                tone={profile?.avatar_color || "#a3e635"}
                online
                size={36}
              />
            </button>
          ) : (
            <button
              className="btn btn--ghost btn--sm"
              onClick={() => setAuthOpen(true)}
              aria-label="Sign in"
            >
              Sign In
            </button>
          )}

          <button
            className="menu-btn"
            onClick={() => setMenu(!menu)}
            aria-expanded={menu}
            aria-label={menu ? "Close menu" : "Open menu"}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      {menu && (
        <div className="menu" role="dialog" aria-modal="true" aria-label="All pages">
          <button className="menu__scrim" aria-label="Close menu" onClick={() => setMenu(false)} />
          <nav className="menu__panel">
            {ROUTES.map((r, i) => (
              <button
                key={r.id}
                className={route === r.id ? "is-on" : ""}
                style={{ animationDelay: `${i * 0.035}s` }}
                onClick={() => navigate(r.id)}
              >
                <sup className="mono">{num(r.id)}</sup>
                <span className="menu__label">{r.label}</span>
                <small>{r.blurb}</small>
                <Icon name={ROUTE_ICON[r.id]} />
              </button>
            ))}
            <div className="menu__foot">
              <button className="btn btn--lime" onClick={() => (setMenu(false), setBuy(true))}>
                <Icon name="coins" /> Buy credits
              </button>
              <span className="mono muted">Addis {clock}</span>
            </div>
          </nav>
        </div>
      )}

      <main id="main" className={`main main--${route}`} key={route}>
        {pages[route]}
      </main>

      {route !== "messages" && (
        <footer className="foot">
          <div className="wrap">
            <button className="foot__big" onClick={() => navigate("lfg")}>
              <span>Ready</span>
              <em className="serif">up?</em>
              <Icon name="arrowUp" size={64} />
            </button>
            <div className="foot__row">
              <nav aria-label="Footer">
                {ROUTES.slice(1).map((r) => (
                  <button key={r.id} onClick={() => navigate(r.id)}>
                    {r.label}
                  </button>
                ))}
              </nav>
              <div className="foot__meta">
                <span>CCC Arena · Addis Ababa, Bole</span>
                <span>Photographs via Unsplash</span>
              </div>
            </div>
          </div>
        </footer>
      )}

      {search && <Search close={() => setSearch(false)} go={navigate} />}
      {buy && <Buy close={() => setBuy(false)} />}
      {authOpen && <AuthModal close={() => setAuthOpen(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
