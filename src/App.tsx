import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ROUTES, type Route } from "./data";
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
import {
  Header,
  Footer,
  Loader,
  PageWipe,
  MobileMenu,
  SearchModal,
  BuyCreditsModal,
  AuthModal,
} from "./components/layout";
import { AuthProvider, useAuth, useAddisClock } from "./hooks";

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const num = (id: Route) => String(ROUTES.findIndex((r) => r.id === id) + 1).padStart(2, "0");

const routeFromPath = (path: string): Route => {
  const clean = path.replace(/\/+$/, "") || "/";
  return ROUTES.find((r) => r.path === clean)?.id ?? "home";
};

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
      <PageWipe phase={phase} label={label} />
      <div className="glow" aria-hidden="true" />
      <a className="skip" href="#main">
        Skip to content
      </a>

      <Header
        route={route}
        menu={menu}
        clock={clock}
        userDisplayName={userDisplayName}
        avatarTone={profile?.avatar_color}
        isLoggedIn={!!user}
        onNavigate={navigate}
        onToggleMenu={() => setMenu(!menu)}
        onOpenSearch={() => setSearch(true)}
        onOpenBuy={() => setBuy(true)}
        onOpenAuth={() => setAuthOpen(true)}
      />

      {menu && (
        <MobileMenu
          route={route}
          clock={clock}
          onNavigate={navigate}
          onClose={() => setMenu(false)}
          onOpenBuy={() => setBuy(true)}
        />
      )}

      <main id="main" className={`main main--${route}`} key={route}>
        {pages[route]}
      </main>

      {route !== "messages" && <Footer onNavigate={navigate} />}

      {search && <SearchModal close={() => setSearch(false)} go={navigate} />}
      {buy && <BuyCreditsModal close={() => setBuy(false)} />}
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
