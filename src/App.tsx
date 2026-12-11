import { Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ROUTES, type Route } from "./data";
import { Home } from "./pages/Home";
import {
  Header,
  Footer,
  Loader,
  PageWipe,
  MobileMenu,
  SearchModal,
  BuyCreditsModal,
  AuthModal,
  Cursor,
} from "./components/layout";
import { AuthProvider, useAuth, useAddisClock } from "./hooks";

const Games = lazy(() => import("./pages/Games"));
const Guide = lazy(() => import("./pages/Guide"));
const Players = lazy(() => import("./pages/Players"));
const LFG = lazy(() => import("./pages/LFG"));
const Tournaments = lazy(() => import("./pages/Tournaments"));
const Live = lazy(() => import("./pages/Live"));
const Communities = lazy(() => import("./pages/Communities"));
const Messages = lazy(() => import("./pages/Messages"));
const Developers = lazy(() => import("./pages/Developers"));
const Profile = lazy(() => import("./pages/Profile"));
const Admin = lazy(() => import("./pages/Admin"));

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const num = (id: Route) => String(ROUTES.findIndex((r) => r.id === id) + 1).padStart(2, "0");

const routeFromPath = (path: string): Route => {
  const clean = path.replace(/\/+$/, "") || "/";
  return ROUTES.find((r) => r.path === clean)?.id ?? "home";
};

function MainApp() {
  const { user, profile, isPasswordRecovery } = useAuth();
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

  const meta = ROUTES.find((r) => r.id === route)!;

  useEffect(() => {
    document.title =
      route === "home" ? "CCC Arena: Ethiopia's gaming arena" : `${meta.label} · CCC Arena`;
  }, [route, meta.label]);

  useEffect(() => {
    if (isPasswordRecovery) setAuthOpen(true);
  }, [isPasswordRecovery]);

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
    games: <Games openAuth={() => setAuthOpen(true)} />,
    guide: <Guide go={navigate} />,
    players: <Players openAuth={() => setAuthOpen(true)} />,
    lfg: <LFG openAuth={() => setAuthOpen(true)} />,
    tournaments: <Tournaments openAuth={() => setAuthOpen(true)} />,
    live: <Live />,
    communities: <Communities openAuth={() => setAuthOpen(true)} />,
    messages: <Messages openAuth={() => setAuthOpen(true)} />,
    developers: <Developers openAuth={() => setAuthOpen(true)} />,
    profile: <Profile openAuth={() => setAuthOpen(true)} />,
    admin: <Admin openAuth={() => setAuthOpen(true)} />,
  };

  return (
    <div className={`app ${booted ? "is-booted" : ""}`}>
      <Cursor />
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
          onOpenAuth={() => setAuthOpen(true)}
        />
      )}

      <main id="main" className={`main main--${route}`} key={route}>
        <Suspense fallback={<div className="page wrap"><p className="muted mono">Loading...</p></div>}>
          {pages[route]}
        </Suspense>
      </main>

      {route === "home" && <Footer onNavigate={navigate} />}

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
