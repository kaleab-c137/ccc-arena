import React, { useEffect, useState } from "react";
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

const PAGE_INDICES: Record<Page, string> = {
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
  const [timeStr, setTimeStr] = useState("");

  // Live Addis Ababa clock like Natnael's site
  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Africa/Addis_Ababa",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        setTimeStr(now);
      } catch {
        const d = new Date();
        setTimeStr(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`);
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  const initials = user
    ? (profile?.display_name || profile?.username || "U").slice(0, 2).toUpperCase()
    : "G";
  const displayName = user
    ? profile?.display_name || profile?.username || "Arena Player"
    : "Guest";

  const pageNum = PAGE_INDICES[page] || "01";

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="mobile-menu" onClick={onOpenMobile} aria-label="Open mobile navigation">
          <Icon name="menu" />
        </button>
        <div className="top-stage-indicator">
          <span className="stage-num">STAGE {pageNum}</span>
          <span className="stage-sep">/</span>
          <h1 className="stage-title">{title}</h1>
        </div>
      </div>

      <div className="topbar-center">
        <label className="global-search">
          <Icon name="search" size={16} />
          <input placeholder="Search games, brackets, players..." />
          <kbd>⌘ K</kbd>
        </label>
      </div>

      <div className="topbar-right">
        {/* Addis live clock */}
        <div className="top-clock" title="Addis Ababa Local Time">
          <span className="clock-pulse" />
          <span className="clock-city">Addis</span>
          <b className="clock-digits">{timeStr || "--:--"}</b>
        </div>

        {/* Telegram gaming redirect button */}
        <a
          href="https://t.me/ccc_gaming"
          target="_blank"
          rel="noopener noreferrer"
          className="tele-cta"
          title="Buy game passes on Telegram"
        >
          <Icon name="telegram" size={15} />
          <span>Shop</span>
        </a>

        {/* Notifications */}
        <button className="top-icon-btn" aria-label="Notifications">
          <Icon name="bell" size={17} />
          <span className="badge-dot" />
        </button>

        {user ? (
          <div className="profile-container">
            <button
              className="profile-trigger"
              onClick={onToggleProfile}
              aria-expanded={profileOpen}
            >
              <Avatar
                initials={initials}
                color={profile?.avatar_color || "#4f7bff"}
                online={profile?.is_online ?? true}
                size={34}
              />
              <div className="profile-info-mini">
                <span className="profile-name">{displayName}</span>
                <span className="profile-level">LVL {profile?.level || 1}</span>
              </div>
              <Icon name="chevron" size={13} />
            </button>

            {profileOpen && (
              <div className="profile-dropdown-menu">
                <button
                  onClick={() => {
                    onNavigate("Profile");
                    onCloseProfile();
                  }}
                >
                  <Icon name="users" size={16} />
                  <span>View profile</span>
                </button>
                <button
                  onClick={() => {
                    onNavigate("Admin");
                    onCloseProfile();
                  }}
                >
                  <Icon name="shield" size={16} />
                  <span>Admin console</span>
                </button>
                <div className="dropdown-divider" />
                <button
                  className="logout-btn"
                  onClick={() => {
                    signOut();
                    onCloseProfile();
                  }}
                >
                  <Icon name="close" size={16} />
                  <span>Sign out</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <button className="book-cta" onClick={onOpenAuth}>
            <span>Sign In</span>
            <Icon name="arrow" size={14} />
          </button>
        )}
      </div>
    </header>
  );
}
