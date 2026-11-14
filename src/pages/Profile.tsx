import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ACHIEVEMENTS, GAMES, IMG, PLAYERS } from "../data";
import { Avatar, Counter, GameCard, Icon, Spot } from "../components/ui";
import { useAuth } from "../hooks";

const PTABS = ["Overview", "Games", "Achievements", "Tournament history", "Friends"] as const;
const TONES = ["#a3e635", "#8b5cf6", "#f97316", "#38bdf8", "#f472b6", "#facc15"];

type ProfileData = { name: string; bio: string; location: string; city: string; tone: string };

export function Profile({ openAuth }: { openAuth?: () => void }) {
  const { user, profile, updateProfile, signOut } = useAuth();

  const currentProfile: ProfileData = useMemo(() => {
    if (profile) {
      return {
        name: profile.display_name || profile.username || "Arena Player",
        bio: profile.bio || "Ranked most nights, LAN on weekends.",
        location: profile.country || "Ethiopia",
        city: profile.city || "Addis Ababa",
        tone: profile.avatar_color || "#a3e635",
      };
    }
    return {
      name: "Guest Explorer",
      bio: "Browsing CCC Arena as Guest. Sign in to track stats and tournaments.",
      location: "Ethiopia",
      city: "Addis Ababa",
      tone: "#8a93a3",
    };
  }, [profile]);

  const [p, setP] = useState<ProfileData>(currentProfile);
  useEffect(() => {
    setP(currentProfile);
  }, [currentProfile]);

  const [edit, setEdit] = useState<ProfileData | null>(null);
  const [tab, setTab] = useState<(typeof PTABS)[number]>("Overview");
  const [saved, setSaved] = useState(false);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!edit) return;
    setP(edit);
    if (user) {
      await updateProfile({
        display_name: edit.name,
        bio: edit.bio,
        city: edit.city,
        country: edit.location,
        avatar_color: edit.tone,
      });
    }
    setEdit(null);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div className="page wrap">
      <section className="profile">
        <img className="profile__cover" src={IMG.setup} alt="" />
        <div className="profile__shade" />
        <div className="profile__id">
          <Avatar name={p.name} tone={p.tone} online={!!user} size={96} />
          <div>
            <span className="mono muted">
              {user ? `Player · Level ${profile?.level ?? 1}` : "Visitor · Guest Mode"}
            </span>
            <h1>{p.name}</h1>
            <p>{p.bio}</p>
            <small className="muted">
              <Icon name="pin" size={14} /> {p.city}, {p.location}
            </small>
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {user ? (
              <>
                <button className="btn btn--ghost" onClick={() => setEdit(p)}>
                  <Icon name="edit" size={16} /> Edit profile
                </button>
                <button className="btn btn--ghost" onClick={() => signOut()}>
                  Sign out
                </button>
              </>
            ) : (
              <button className="btn btn--lime" onClick={openAuth}>
                Sign in / Register
              </button>
            )}
          </div>
        </div>
        {saved && <span className="toast">Profile saved</span>}
      </section>

      {edit && (
        <form className="editor" onSubmit={save}>
          <label className="field">
            <span>Display name</span>
            <input
              required
              value={edit.name}
              onChange={(e) => setEdit({ ...edit, name: e.target.value })}
            />
          </label>
          <label className="field">
            <span>Preferred city</span>
            <input value={edit.city} onChange={(e) => setEdit({ ...edit, city: e.target.value })} />
          </label>
          <label className="field">
            <span>Location</span>
            <input
              value={edit.location}
              onChange={(e) => setEdit({ ...edit, location: e.target.value })}
            />
          </label>
          <label className="field editor__bio">
            <span>Bio</span>
            <textarea
              rows={3}
              value={edit.bio}
              onChange={(e) => setEdit({ ...edit, bio: e.target.value })}
            />
          </label>
          <fieldset className="editor__tones">
            <legend>Avatar colour</legend>
            {TONES.map((t) => (
              <button
                type="button"
                key={t}
                aria-label={`Colour ${t}`}
                aria-pressed={edit.tone === t}
                className={edit.tone === t ? "is-on" : ""}
                style={{ background: t }}
                onClick={() => setEdit({ ...edit, tone: t })}
              />
            ))}
          </fieldset>
          <div className="editor__actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEdit(null)}>
              Cancel
            </button>
            <button className="btn btn--lime btn--sm" type="submit">
              Save profile
            </button>
          </div>
        </form>
      )}

      <div className="tabs" role="tablist">
        {PTABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            className={tab === t ? "is-on" : ""}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="tab-body" key={tab}>
        {tab === "Overview" && (
          <>
            <div className="pstats">
              <Spot className="stat">
                <small className="mono">Matches played</small>
                <b>
                  <Counter to={profile?.matches_played ?? 1284} />
                </b>
              </Spot>
              <Spot className="stat">
                <small className="mono">Win rate</small>
                <b>
                  <Counter to={profile?.win_rate_pct ?? 58.4} decimals={1} suffix="%" />
                </b>
              </Spot>
              <Spot className="stat">
                <small className="mono">Average K/D</small>
                <b>
                  <Counter to={profile?.kd_ratio ?? 1.37} decimals={2} />
                </b>
              </Spot>
              <Spot className="stat">
                <small className="mono">Hours played</small>
                <b>
                  <Counter to={profile?.playtime_hours ?? 942} />
                </b>
              </Spot>
            </div>
            <h3 className="board__title">Favourite games</h3>
            <div className="fav">
              {GAMES.slice(0, 3).map((g) => (
                <GameCard key={g.name} g={g} />
              ))}
            </div>
          </>
        )}
        {tab === "Games" && (
          <div className="fav">
            {GAMES.slice(0, 6).map((g) => (
              <GameCard key={g.name} g={g} />
            ))}
          </div>
        )}
        {tab === "Achievements" && (
          <div className="achievements">
            {ACHIEVEMENTS.map((a) => (
              <Spot key={a.name} className={`ach ${a.unlocked ? "is-on" : ""}`}>
                <span className="ach__badge">
                  <Icon name={a.unlocked ? "trophy" : "spark"} size={22} />
                </span>
                <b>{a.name}</b>
                <small className="muted">{a.detail}</small>
                <span className="mono">{a.unlocked ? "Unlocked" : "Locked"}</span>
              </Spot>
            ))}
          </div>
        )}
        {tab === "Tournament history" && (
          <div className="history">
            {[
              ["Addis Masters · Season 02", "Champions", "1st"],
              ["Horn of Africa Open", "Semifinal", "3rd"],
              ["Night Shift Series #4", "Group stage", "9th"],
            ].map(([n, r, pl]) => (
              <div key={n} className="log">
                <span className="mono lime">{pl}</span>
                <span>
                  <b>{n}</b>
                  <small className="muted">{r}</small>
                </span>
                <Icon name="trophy" />
              </div>
            ))}
          </div>
        )}
        {tab === "Friends" && (
          <div className="friends">
            {PLAYERS.slice(0, 5).map((f) => (
              <div key={f.name} className="friend">
                <Avatar name={f.name} tone={f.tone} online={f.online} />
                <span>
                  <b>{f.name}</b>
                  <small className="muted">{f.online ? `Playing ${f.game}` : "Offline"}</small>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
