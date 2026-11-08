import { Avatar } from "../ui/Avatar";
import { Icon } from "../ui/Icon";
import { useAuth } from "../../hooks/useAuth";
import type { Page } from "../../types";

export interface TopbarProps {
  page: Page;
  title: string;
  profileOpen: boolean;
  onOpenMobile: () => void;
  onToggleProfile: () => void;
  onNavigate: (p: Page) => void;
  onCloseProfile: () => void;
  onOpenAuth: () => void;
}

export function Topbar({
  page,
  title,
  profileOpen,
  onOpenMobile,
  onToggleProfile,
  onNavigate,
  onCloseProfile,
  onOpenAuth,
}: TopbarProps) {
  const { profile, user, signOut } = useAuth();

  const initials = user
    ? (profile?.display_name || profile?.username || "U").slice(0, 2).toUpperCase()
    : "G";
  const displayName = user
    ? profile?.display_name || profile?.username || "Arena Player"
    : "Guest";

  return (
    <header className="topbar">
      <button className="mobile-menu" onClick={onOpenMobile} aria-label="Open mobile navigation">
        <Icon name="menu" />
      </button>
      <div className="top-title">
        <small>{page === "Home" ? "CCC ARENA · ETHIOPIA" : ""}</small>
        <h2>{title}</h2>
      </div>
      <label className="global-search">
        <Icon name="search" />
        <input placeholder="Search games, players, communities..." />
        <kbd>⌘ K</kbd>
      </label>
      <button className="top-icon" aria-label="Notifications">
        <Icon name="bell" />
        <i />
      </button>

      {user ? (
        <button className="profile-trigger" onClick={onToggleProfile} aria-expanded={profileOpen}>
          <Avatar
            initials={initials}
            color={profile?.avatar_color || "#a878ff"}
            online={profile?.is_online}
          />
          <span>{displayName}</span>
          <Icon name="chevron" size={14} />
        </button>
      ) : (
        <button
          className="profile-trigger"
          onClick={onOpenAuth}
          style={{ background: "rgba(139, 92, 246, 0.2)", border: "1px solid var(--purple2)" }}
        >
          <Icon name="users" size={16} />
          <span>Sign In / Register</span>
        </button>
      )}

      {profileOpen && user && (
        <div className="profile-menu">
          <button
            onClick={() => {
              onNavigate("Profile");
              onCloseProfile();
            }}
          >
            <Icon name="users" />
            View profile
          </button>
          <button
            onClick={() => {
              onNavigate("Admin");
              onCloseProfile();
            }}
          >
            <Icon name="shield" />
            Admin console
          </button>
          <button
            onClick={() => {
              signOut();
              onCloseProfile();
            }}
          >
            <Icon name="close" />
            Sign out
          </button>
        </div>
      )}
    </header>
  );
}
