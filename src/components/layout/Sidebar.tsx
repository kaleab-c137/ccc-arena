import React from "react";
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

const PAGE_NUMBERS: Record<Page, string> = {
  Home: "01",
  "Discover Games": "02",
  "GameGuide AI": "03",
  Players: "04",
  "Looking for Group": "05",
  Tournaments: "06",
  Live: "07",
  Communities: "08",
  Messages: "09",
  "Developer Hub": "10",
  Profile: "11",
  Admin: "12",
};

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
    : "Guest Player";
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
          <Icon name={collapsed ? "chevron" : "menu"} size={17} />
        </button>
        <button className="mobile-close" onClick={onCloseMobile} aria-label="Close navigation">
          <Icon name="close" size={18} />
        </button>
      </div>

      <nav className="side-nav" aria-label="Main Navigation">
        <ul className="nav-list">
          {navItems.map((n) => {
            const num = PAGE_NUMBERS[n.page] || "00";
            const isActive = page === n.page;
            return (
              <li key={n.page}>
                <button
                  className={`nav-item-btn ${isActive ? "active" : ""}`}
                  onClick={() => onNavigate(n.page)}
                  title={n.page}
                >
                  <span className="nav-icon-wrap">
                    <Icon name={n.icon} size={18} />
                  </span>
                  {!collapsed && (
                    <span className="nav-label-wrap">
                      <span className="nav-label">{n.page}</span>
                      <sup className="nav-sup">{num}</sup>
                    </span>
                  )}
                  {n.page === "Messages" && !collapsed && (
                    <span className="nav-unread-badge">3</span>
                  )}
                  {isActive && <span className="nav-dot-active" />}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="side-bottom">
        <div className="side-tools">
          <button
            onClick={() => onNavigate("Admin")}
            className={`tool-btn ${page === "Admin" ? "active" : ""}`}
            title="Admin Console"
          >
            <Icon name="shield" size={17} />
            {!collapsed && <span>Admin Console</span>}
          </button>
        </div>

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
            color={profile?.avatar_color || "#4f7bff"}
            online={profile?.is_online ?? true}
            size={collapsed ? 36 : 38}
          />
          {!collapsed && (
            <div className="user-text-info">
              <b className="user-name">{displayName}</b>
              <span className="user-sub">{user ? levelLabel : "Sign in to compete"}</span>
            </div>
          )}
          {!collapsed && <Icon name="chevron" size={14} />}
        </div>
      </div>
    </aside>
  );
}
