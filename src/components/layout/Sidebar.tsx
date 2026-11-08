import { Brand } from "../ui/Brand";
import { Avatar } from "../ui/Avatar";
import { Icon } from "../ui/Icon";
import { navItems } from "../../lib/mockData";
import { useAuth } from "../../hooks/useAuth";
import type { Page } from "../../types";

export interface SidebarProps {
  page: Page;
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onNavigate: (p: Page) => void;
  onOpenAuth: () => void;
}

export function Sidebar({
  page,
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
  onNavigate,
  onOpenAuth,
}: SidebarProps) {
  const { profile, user } = useAuth();

  const initials = user
    ? (profile?.display_name || profile?.username || "U").slice(0, 2).toUpperCase()
    : "G";
  const displayName = user
    ? profile?.display_name || profile?.username || "Arena Player"
    : "Guest User";
  const levelLabel = `Level ${profile?.level || 1}`;

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
      <div className="side-top">
        <Brand compact={collapsed} onClick={() => onNavigate("Home")} />
        <button
          className="collapse-btn"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <Icon name={collapsed ? "chevron" : "menu"} />
        </button>
        <button className="mobile-close" onClick={onCloseMobile} aria-label="Close navigation">
          <Icon name="close" />
        </button>
      </div>
      <nav>
        {navItems.map((n) => (
          <button
            key={n.page}
            className={page === n.page ? "active" : ""}
            onClick={() => onNavigate(n.page)}
            title={n.page}
          >
            <Icon name={n.icon} />
            <span>{n.page}</span>
            {n.page === "Messages" && <b>3</b>}
          </button>
        ))}
      </nav>
      <div className="side-bottom">
        <button onClick={() => onNavigate("Admin")} className={page === "Admin" ? "active" : ""}>
          <Icon name="shield" />
          <span>Admin Console</span>
        </button>
        <button>
          <Icon name="settings" />
          <span>Settings</span>
        </button>
        <div
          className="sidebar-user"
          onClick={() => {
            if (!user) {
              onOpenAuth();
            } else {
              onNavigate("Profile");
            }
          }}
          role="button"
          tabIndex={0}
        >
          <Avatar
            initials={initials}
            color={profile?.avatar_color || "#a878ff"}
            online={profile?.is_online}
          />
          {!collapsed && (
            <div>
              <b>{displayName}</b>
              <span>{user ? levelLabel : "Click to sign in"}</span>
            </div>
          )}
          <Icon name="chevron" size={15} />
        </div>
      </div>
    </aside>
  );
}
