import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ACHIEVEMENTS, GAMES, IMG } from "../data";
import { Avatar, Counter, GameCard, Icon, Spot } from "../components/ui";
import { useAuth } from "../hooks";
import {
  gamesService,
  playersService,
  tournamentsService,
  type LeaderboardPlayer,
  type LeaderboardTeam,
  type PlayerDetail,
  type UserRegistrationRecord,
} from "../services";

const PTABS = [
  "Overview",
  "Games",
  "Achievements",
  "Tournament history",
  "Leaderboard",
  "Friends",
] as const;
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
  const [saveError, setSaveError] = useState("");

  // Live database state
  const [leaderPlayers, setLeaderPlayers] = useState<LeaderboardPlayer[]>([]);
  const [leaderTeams, setLeaderTeams] = useState<LeaderboardTeam[]>([]);
  const [leaderLoading, setLeaderLoading] = useState(true);
  const [leaderError, setLeaderError] = useState<string | null>(null);
  const [libraryTitles, setLibraryTitles] = useState<string[]>([]);
  const [tourneyHistory, setTourneyHistory] = useState<UserRegistrationRecord[]>([]);
  const [friends, setFriends] = useState<PlayerDetail[]>([]);

  useEffect(() => {
    setLeaderLoading(true);
    playersService.getLeaderboardData().then((res) => {
      setLeaderPlayers(res.players);
      setLeaderTeams(res.teams);
      setLeaderError(res.error);
      setLeaderLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!user) {
      setLibraryTitles([]);
      setTourneyHistory([]);
      setFriends([]);
      return;
    }

    gamesService.getUserLibraryTitles(user.id).then(setLibraryTitles);
    tournamentsService.getUserRegistrationDetails(user.id).then(setTourneyHistory);

    Promise.all([
      playersService.getFriendships(user.id),
      playersService.getPlayersDetailed(),
    ]).then(([friendships, allPlayers]) => {
      const acceptedIds = new Set(
        friendships
          .filter((f) => f.status === "accepted")
          .map((f) => (f.requester_id === user.id ? f.addressee_id : f.requester_id)),
      );
      setFriends(allPlayers.filter((pl) => pl.id && acceptedIds.has(pl.id)));
    });
  }, [user]);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!edit) return;
    setSaveError("");
    if (user) {
      const { error } = await updateProfile({
        display_name: edit.name,
        bio: edit.bio,
        city: edit.city,
        country: edit.location,
        avatar_color: edit.tone,
      });
      if (error) {
        setSaveError(error.message || "Failed to save profile.");
        return;
      }
    }
    setP(edit);
    setEdit(null);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  const userGames =
    libraryTitles.length > 0
      ? GAMES.filter((g) => libraryTitles.some((t) => t.toLowerCase() === g.name.toLowerCase()))
      : [];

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
          {saveError && (
            <p className="error" style={{ gridColumn: "1 / -1" }}>
              {saveError}
            </p>
          )}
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
                  <Counter to={profile?.matches_played ?? 0} />
                </b>
              </Spot>
              <Spot className="stat">
                <small className="mono">Win rate</small>
                <b>
                  <Counter to={profile?.win_rate_pct ?? 0} decimals={1} suffix="%" />
                </b>
              </Spot>
              <Spot className="stat">
                <small className="mono">Average K/D</small>
                <b>
                  <Counter to={profile?.kd_ratio ?? 0} decimals={2} />
                </b>
              </Spot>
              <Spot className="stat">
                <small className="mono">Hours played</small>
                <b>
                  <Counter to={profile?.playtime_hours ?? 0} />
                </b>
              </Spot>
            </div>
            <h3 className="board__title">Favourite games</h3>
            <div className="fav">
              {(userGames.length > 0 ? userGames : GAMES.slice(0, 3)).map((g) => (
                <GameCard key={g.name} g={g} />
              ))}
            </div>
          </>
        )}
        {tab === "Games" && (
          <div className="fav">
            {user ? (
              userGames.length > 0 ? (
                userGames.map((g) => <GameCard key={g.name} g={g} />)
              ) : (
                <p className="empty">No games in your library yet. Add titles on the Games page.</p>
              )
            ) : (
              <p className="empty">Sign in to manage and sync your game library.</p>
            )}
          </div>
        )}
        {tab === "Achievements" && (
          <div className="achievements">
            {ACHIEVEMENTS.map((a) => (
              <Spot key={a.name} className={`ach ${user && a.unlocked ? "is-on" : ""}`}>
                <span className="ach__badge">
                  <Icon name={user && a.unlocked ? "trophy" : "spark"} size={22} />
                </span>
                <b>{a.name}</b>
                <small className="muted">{a.detail}</small>
                <span className="mono">{user && a.unlocked ? "Unlocked" : "Locked"}</span>
              </Spot>
            ))}
          </div>
        )}
        {tab === "Tournament history" && (
          <div className="history">
            {!user ? (
              <p className="empty">Sign in to view your tournament registrations and results.</p>
            ) : tourneyHistory.length === 0 ? (
              <p className="empty">You have not registered for any tournaments yet.</p>
            ) : (
              tourneyHistory.map((item) => (
                <div key={item.tournament_id + item.registered_at} className="log">
                  <span className="mono lime">{item.status}</span>
                  <span>
                    <b>{item.tournament_title || "Tournament"}</b>
                    <small className="muted">Team {item.team_name}</small>
                  </span>
                  <Icon name="trophy" />
                </div>
              ))
            )}
          </div>
        )}
        {tab === "Leaderboard" && (
          <div className="leaderboards">
            <section className="leaderboard">
              <div className="leaderboard__head">
                <div>
                  <span className="mono muted">Individual ranking</span>
                  <h3>Top players</h3>
                </div>
                <span className="mono muted">Season points</span>
              </div>
              <div className="leaderboard__rows">
                {leaderLoading ? (
                  <p className="empty">Loading live rankings...</p>
                ) : leaderError ? (
                  <p className="empty">Unable to load live player rankings ({leaderError}).</p>
                ) : leaderPlayers.length === 0 ? (
                  <p className="empty">No ranked players recorded yet.</p>
                ) : (
                  leaderPlayers.map((player, index) => (
                    <div className="leader-row" key={player.id}>
                      <span className="leader-row__rank">{String(index + 1).padStart(2, "0")}</span>
                      <Avatar name={player.name} tone={player.tone} size={42} />
                      <span className="leader-row__name">
                        <strong>{player.name}</strong>
                        <small>{player.team}</small>
                      </span>
                      <span className="leader-row__finals">
                        <small>Matches</small>
                        <b>{player.finals}</b>
                      </span>
                      <span className="leader-row__wins">
                        <b>{player.wins}</b>
                        <small>wins</small>
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="leaderboard">
              <div className="leaderboard__head">
                <div>
                  <span className="mono muted">Team ranking</span>
                  <h3>Top teams</h3>
                </div>
                <span className="mono muted">Confirmed entries</span>
              </div>
              <div className="leaderboard__rows">
                {leaderLoading ? (
                  <p className="empty">Loading team rankings...</p>
                ) : leaderError ? (
                  <p className="empty">Unable to load live team rankings ({leaderError}).</p>
                ) : leaderTeams.length === 0 ? (
                  <p className="empty">No team tournament registrations recorded yet.</p>
                ) : (
                  leaderTeams.map((team, index) => (
                    <div className="leader-row leader-row--team" key={team.name}>
                      <span className="leader-row__rank">{String(index + 1).padStart(2, "0")}</span>
                      <span className="leader-row__crest">{team.name.slice(0, 2).toUpperCase()}</span>
                      <span className="leader-row__name">
                        <strong>{team.name}</strong>
                        <small>{team.members} registered captain(s)</small>
                      </span>
                      <span className="leader-row__finals">
                        <small>Entries</small>
                        <b>{team.finals}</b>
                      </span>
                      <span className="leader-row__wins">
                        <b>{team.wins}</b>
                        <small>wins</small>
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        )}
        {tab === "Friends" && (
          <div className="friends">
            {!user ? (
              <p className="empty">Sign in to see your accepted teammates and friends.</p>
            ) : friends.length === 0 ? (
              <p className="empty">No accepted teammates yet. Connect on the Players page.</p>
            ) : (
              friends.map((f) => (
                <div key={f.id || f.name} className="friend">
                  <Avatar name={f.displayName || f.name} tone={f.color} online={f.online} />
                  <span>
                    <b>{f.displayName || f.name}</b>
                    <small className="muted">{f.online ? `Playing ${f.game}` : "Offline"}</small>
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
