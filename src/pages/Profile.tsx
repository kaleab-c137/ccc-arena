import { useEffect, useState } from "react";
import { Icon } from "../components/ui/Icon";
import { Avatar } from "../components/ui/Avatar";
import { SectionTitle } from "../components/ui/SectionTitle";
import { GameCard } from "../components/games/GameCard";
import { IMG } from "../lib/constants";
import { games } from "../lib/mockData";
import { useAuth } from "../hooks/useAuth";
import type { IconName } from "../types";

export function Profile() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [isEditing, setIsEditing] = useState(false);
  const { user, profile, updateProfile } = useAuth();

  const [displayName, setDisplayName] = useState(
    profile?.display_name || profile?.username || user?.email?.split("@")[0] || "Arena Player",
  );
  const [bio, setBio] = useState(
    profile?.bio || (user ? "Competitive player & gaming enthusiast" : "Sign in to customize your player profile"),
  );
  const [city, setCity] = useState(profile?.city || "Addis Ababa");

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name || profile.username);
      setBio(profile.bio || "Competitive player & gaming enthusiast");
      setCity(profile.city || "Addis Ababa");
    } else if (user) {
      setDisplayName(user.email?.split("@")[0] || "Arena Player");
      setBio("Competitive player & gaming enthusiast");
    } else {
      setDisplayName("Guest User");
      setBio("Sign in to customize your player profile");
    }
  }, [profile, user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      display_name: displayName,
      bio,
      city,
    });
    setIsEditing(false);
  };

  const tabs = ["Overview", "Games", "Achievements", "Tournament history"];

  return (
    <div className="page-stack">
      <section className="profile-hero">
        <img src={IMG.setup} alt="Gaming setup" />
        <div className="profile-shade" />
        <div className="profile-main">
          <Avatar
            initials={(displayName || "NA").slice(0, 2).toUpperCase()}
            color={profile?.avatar_color || "#a878ff"}
            online={profile?.is_online}
          />
          <div>
            <small>FOUNDER MEMBER · #00482</small>
            <h1>{displayName}</h1>
            <p>{bio}</p>
          </div>
          <button className="ghost-btn" onClick={() => setIsEditing(!isEditing)}>
            {isEditing ? "Close" : "Edit profile"}
          </button>
        </div>
      </section>

      {isEditing && (
        <div className="panel" style={{ marginTop: "16px" }}>
          <SectionTitle title="Edit Profile Details" />
          <form
            onSubmit={handleSaveProfile}
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "12px",
                  color: "var(--muted)",
                  marginBottom: "4px",
                }}
              >
                Display Name
              </label>
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                style={{
                  width: "100%",
                  height: "40px",
                  background: "var(--surface)",
                  border: "1px solid var(--line)",
                  borderRadius: "8px",
                  padding: "0 12px",
                  color: "white",
                }}
              />
            </div>
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "12px",
                  color: "var(--muted)",
                  marginBottom: "4px",
                }}
              >
                Bio & Location
              </label>
              <input
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                style={{
                  width: "100%",
                  height: "40px",
                  background: "var(--surface)",
                  border: "1px solid var(--line)",
                  borderRadius: "8px",
                  padding: "0 12px",
                  color: "white",
                }}
              />
            </div>
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "12px",
                  color: "var(--muted)",
                  marginBottom: "4px",
                }}
              >
                City
              </label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                style={{
                  width: "100%",
                  height: "40px",
                  background: "var(--surface)",
                  border: "1px solid var(--line)",
                  borderRadius: "8px",
                  padding: "0 12px",
                  color: "white",
                }}
              />
            </div>
            <button type="submit" className="primary-btn" style={{ width: "fit-content" }}>
              Save changes
            </button>
          </form>
        </div>
      )}

      <div className="profile-tabs">
        {tabs.map((tab) => (
          <button
            key={tab}
            className={activeTab === tab ? "active" : ""}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
        <button
          className={activeTab === "Friends" ? "active" : ""}
          onClick={() => setActiveTab("Friends")}
        >
          Friends <span>184</span>
        </button>
      </div>

      <div className="profile-grid">
        <section className="panel">
          <SectionTitle eyebrow="Competitive record" title="Gaming statistics" />
          <div className="profile-stats">
            <div>
              <b>{profile?.matches_played || 1284}</b>
              <span>MATCHES</span>
            </div>
            <div>
              <b>{profile?.win_rate_pct || 58.4}%</b>
              <span>WIN RATE</span>
            </div>
            <div>
              <b>{profile?.kd_ratio || 1.38}</b>
              <span>AVG K/D</span>
            </div>
            <div>
              <b>{profile?.playtime_hours || 2840}h</b>
              <span>PLAYTIME</span>
            </div>
          </div>
          <SectionTitle title="Favorite games" />
          <div className="favorite-games">
            {games.slice(0, 3).map((g) => (
              <GameCard game={g} key={g.title} />
            ))}
          </div>
        </section>
        <aside className="panel achievement-list">
          <SectionTitle eyebrow="Collection" title="Recent achievements" />
          {[
            ["trophy", "Arena Champion", "Won a community tournament"],
            ["shield", "Trusted Teammate", "100 positive squad ratings"],
            ["sparkles", "Early Adopter", "Joined CCC Arena in Season 01"],
          ].map((a) => (
            <div key={a[1]}>
              <span>
                <Icon name={a[0] as IconName} />
              </span>
              <div>
                <b>{a[1]}</b>
                <p>{a[2]}</p>
              </div>
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}
