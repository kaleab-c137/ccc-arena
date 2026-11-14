import { PRIMARY_NAV, ROUTES, type Route } from "../../data";
import { Avatar, Icon } from "../ui";

const num = (id: Route) => String(ROUTES.findIndex((r) => r.id === id) + 1).padStart(2, "0");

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
              <sup>{num(id)}</sup>
            </button>
          );
        })}
      </nav>

      <div className="chrome__right">
        <span className="clock mono">
          Addis <b>{clock}</b>
        </span>
        <button className="search-btn" onClick={onOpenSearch} aria-label="Search">
          <Icon name="search" size={16} />
          <kbd>⌘K</kbd>
        </button>
        <button className="btn btn--lime btn--sm buy-btn" onClick={onOpenBuy}>
          <Icon name="coins" size={16} /> Buy credits
        </button>

        {isLoggedIn ? (
          <button className="me" onClick={() => onNavigate("profile")} aria-label="Your profile">
            <Avatar
              name={userDisplayName || "Player"}
              tone={avatarTone || "#a3e635"}
              online
              size={36}
            />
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

