import { ROUTES, type Route } from "../../data";
import { useAuth } from "../../hooks";
import { Icon, type IconName } from "../ui";

const num = (id: Route) => String(ROUTES.findIndex((r) => r.id === id) + 1).padStart(2, "0");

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

export function MobileMenu({
  route,
  clock,
  onNavigate,
  onClose,
  onOpenBuy,
  onOpenAuth,
}: {
  route: Route;
  clock: string;
  onNavigate: (r: Route) => void;
  onClose: () => void;
  onOpenBuy: () => void;
  onOpenAuth?: () => void;
}) {
  const { user, signOut } = useAuth();

  return (
    <div className="menu" role="dialog" aria-modal="true" aria-label="All pages">
      <button className="menu__scrim" aria-label="Close menu" onClick={onClose} />
      <nav className="menu__panel">
        {ROUTES.map((r, i) => (
          <button
            key={r.id}
            className={route === r.id ? "is-on" : ""}
            style={{ animationDelay: `${i * 0.035}s` }}
            onClick={() => onNavigate(r.id)}
          >
            <sup className="mono">{num(r.id)}</sup>
            <span className="menu__label">{r.label}</span>
            <small>{r.blurb}</small>
            <Icon name={ROUTE_ICON[r.id]} />
          </button>
        ))}
        <div className="menu__foot">
          <button
            className="btn btn--lime"
            onClick={() => {
              onClose();
              onOpenBuy();
            }}
          >
            <Icon name="coins" /> Buy credits
          </button>
          {user ? (
            <button
              className="btn btn--ghost"
              onClick={() => {
                onClose();
                signOut();
              }}
            >
              Sign out
            </button>
          ) : (
            onOpenAuth && (
              <button
                className="btn btn--ghost"
                onClick={() => {
                  onClose();
                  onOpenAuth();
                }}
              >
                Sign in
              </button>
            )
          )}
          <span className="mono muted">Addis {clock}</span>
        </div>
      </nav>
    </div>
  );
}
