import { PRIMARY_NAV, ROUTES, type Route } from "../../data";
import { Icon } from "../ui";

const getInitials = (name: string) =>
  name
    .replace(/[^A-Za-z ]/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || name.slice(0, 2).toUpperCase();

export function Header({
  route,
  menu,
  clock,
  userDisplayName,
  avatarTone,
  isLoggedIn,
  onNavigate,
  onToggleMenu,
  onOpenSearch,
  onOpenBuy,
  onOpenAuth,
}: {
  route: Route;
  menu: boolean;
  clock: string;
  userDisplayName: string | null;
  avatarTone?: string;
  isLoggedIn: boolean;
  onNavigate: (r: Route) => void;
  onToggleMenu: () => void;
  onOpenSearch: () => void;
  onOpenBuy: () => void;
  onOpenAuth: () => void;
}) {
  return (
    <header className={`chrome ${menu ? "is-menu" : ""}`}>
      <button className="brand" onClick={() => onNavigate("home")} aria-label="CCC Arena home">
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
              onClick={() => onNavigate(id)}
            >
              <span className="roll">
                <span>{r.short.toUpperCase()}</span>
                <span aria-hidden="true">{r.short.toUpperCase()}</span>
              </span>
            </button>
          );
        })}
      </nav>

      <div className="chrome__right">
        <span className="clock mono">
          Addis <b>{clock}</b>
        </span>
        <button
          className="search-btn search-btn--header"
          onClick={onOpenSearch}
          aria-label="Search"
        >
          <Icon name="search" size={16} />
          <span className="search-btn__label">Search</span>
        </button>
        <button className="btn btn--lime btn--sm buy-btn" onClick={onOpenBuy}>
          <Icon name="coins" size={16} /> Buy credits
        </button>

        {isLoggedIn ? (
          <button className="me" onClick={() => onNavigate("profile")} aria-label="Your profile">
            <span
              className="avatar"
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                border: "1px solid rgba(255, 255, 255, 0.16)",
                background: avatarTone || "rgba(255, 255, 255, 0.055)",
                color: avatarTone ? "#111" : "#f4f1eb",
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.02em",
              }}
            >
              {getInitials(userDisplayName || "NA")}
              <i className="on" />
            </span>
          </button>
        ) : (
          <button className="btn btn--ghost btn--sm" onClick={onOpenAuth} aria-label="Sign in">
            Sign In
          </button>
        )}

        <button
          className="menu-btn"
          onClick={onToggleMenu}
          aria-expanded={menu}
          aria-label={menu ? "Close menu" : "Open menu"}
        >
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
