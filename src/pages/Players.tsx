import { useEffect, useState, type CSSProperties } from "react";
import { PLAYERS } from "../data";
import { Avatar, Chips, Icon, PageHead, Spot } from "../components/ui";
import { useAuth } from "../hooks";
import { adminService, playersService, type FriendshipRecord, type PlayerDetail } from "../services";

const PFILTERS = ["Everyone", "Competitive", "Casual", "Online now"] as const;

export function Players({ openAuth }: { openAuth?: () => void }) {
  const { user } = useAuth();
  const [f, setF] = useState<(typeof PFILTERS)[number]>("Everyone");
  const [q, setQ] = useState("");
  const [playersList, setPlayersList] = useState<PlayerDetail[]>(() =>
    PLAYERS.map((p, idx) => ({
      name: p.name,
      displayName: p.name,
      game: p.game,
      rank: p.rank,
      style: p.style,
      city: p.city,
      match: p.match,
      online: p.online,
      color: p.tone,
      initials: p.name.slice(0, 2).toUpperCase(),
      level: 20 - idx * 2,
      xp: 2000,
      matchesPlayed: 100,
      winRatePct: 55,
    })),
  );
  const [friendships, setFriendships] = useState<FriendshipRecord[]>([]);
  const [blockedIds, setBlockedIds] = useState<string[]>([]);
  const [localRequests, setLocalRequests] = useState<string[]>([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    playersService.getPlayersDetailed().then((data) => {
      if (data && data.length > 0) {
        setPlayersList(data);
      }
    });
  }, []);

  useEffect(() => {
    if (!user) {
      setFriendships([]);
      setBlockedIds([]);
      return;
    }
    playersService.getFriendships(user.id).then(setFriendships);
    playersService.getBlockedUserIds(user.id).then(setBlockedIds);
  }, [user]);

  const getRelation = (playerId?: string) => {
    if (!user || !playerId) return null;
    return friendships.find(
      (fs) =>
        (fs.requester_id === user.id && fs.addressee_id === playerId) ||
        (fs.addressee_id === user.id && fs.requester_id === playerId),
    );
  };

  const handleFriendAction = async (p: PlayerDetail) => {
    setNotice("");
    if (!user) {
      openAuth?.();
      return;
    }
    if (!p.id) {
      setLocalRequests((prev) =>
        prev.includes(p.name) ? prev.filter((x) => x !== p.name) : [...prev, p.name],
      );
      return;
    }
    if (p.id === user.id) return;

    const rel = getRelation(p.id);
    if (!rel) {
      const { data, error } = await playersService.sendFriendRequest(user.id, p.id);
      if (error) {
        setNotice(error.message || "Could not send friend request.");
      } else if (data) {
        setFriendships((prev) => [...prev, data as FriendshipRecord]);
      }
    } else if (rel.status === "pending" && rel.addressee_id === user.id) {
      const { error } = await playersService.respondFriendRequest(rel.id, true);
      if (!error) {
        setFriendships((prev) =>
          prev.map((x) => (x.id === rel.id ? { ...x, status: "accepted" } : x)),
        );
      }
    } else {
      const { error } = await playersService.removeFriendship(rel.id);
      if (!error) {
        setFriendships((prev) => prev.filter((x) => x.id !== rel.id));
      }
    }
  };

  const handleBlockToggle = async (p: PlayerDetail) => {
    if (!user) {
      openAuth?.();
      return;
    }
    if (!p.id || p.id === user.id) return;
    const isBlocked = blockedIds.includes(p.id);
    const { error } = isBlocked
      ? await playersService.unblockUser(user.id, p.id)
      : await playersService.blockUser(user.id, p.id);
    if (!error) {
      setBlockedIds((prev) =>
        isBlocked ? prev.filter((id) => id !== p.id) : [...prev, p.id!],
      );
    }
  };

  const handleReport = async (p: PlayerDetail) => {
    if (!user) {
      openAuth?.();
      return;
    }
    if (!p.id || p.id === user.id) return;
    const { error } = await adminService.submitReport({
      reporter_id: user.id,
      target_type: "user",
      target_id: p.id,
      target_title: p.displayName || p.name,
      category: "conduct",
      reason: `Player reported from Players directory (${p.name})`,
    });
    setNotice(error ? error.message : `Report submitted for ${p.displayName || p.name}.`);
  };

  const list = playersList.filter(
    (p) =>
      (!user || p.id !== user.id) &&
      (!p.id || !blockedIds.includes(p.id)) &&
      (f === "Everyone" || (f === "Online now" ? p.online : p.style === f)) &&
      `${p.name} ${p.displayName} ${p.game} ${p.city}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className="page wrap">
      <PageHead
        index="04"
        kicker="Players"
        title="Find your"
        accent="duo, trio, five"
        lead="Players across Ethiopia, ranked by how well they match your games, rank and hours."
      />
      <div className="toolbar">
        <label className="field field--search">
          <Icon name="search" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, game or city"
            aria-label="Search players"
          />
        </label>
        <Chips items={PFILTERS} value={f} onChange={setF} label="Filter players" />
      </div>
      {notice && (
        <p className="small muted" style={{ marginBottom: 16 }}>
          {notice}
        </p>
      )}
      <div className="players">
        {list.map((p) => {
          const rel = getRelation(p.id);
          const isLocalRequested = localRequests.includes(p.name);
          const isIncoming = rel?.status === "pending" && rel.addressee_id === user?.id;
          const isPending = (rel?.status === "pending" && rel.requester_id === user?.id) || isLocalRequested;
          const isAccepted = rel?.status === "accepted";

          return (
            <Spot as="article" key={p.id || p.name} className="pcard">
              <div className="pcard__top">
                <Avatar name={p.displayName || p.name} tone={p.color} online={p.online} size={56} />
                <span className="match" style={{ "--p": p.match } as CSSProperties}>
                  {p.match}%
                </span>
              </div>
              <h3>{p.displayName || p.name}</h3>
              <p className="muted">
                <Icon name="pin" size={14} /> {p.city} · {p.online ? "Online" : "Offline"}
              </p>
              <div className="pcard__tags">
                <span className="tag">{p.game}</span>
                <span className="tag">{p.rank}</span>
                <span className="tag">{p.style}</span>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", width: "100%" }}>
                <button
                  className={`btn btn--sm ${isPending || isAccepted ? "btn--ghost" : "btn--lime"}`}
                  style={{ flex: 1 }}
                  onClick={() => handleFriendAction(p)}
                >
                  {isAccepted ? (
                    <>
                      <Icon name="check" size={15} /> Teammate
                    </>
                  ) : isIncoming ? (
                    <>
                      <Icon name="check" size={15} /> Accept request
                    </>
                  ) : isPending ? (
                    <>
                      <Icon name="check" size={15} /> Request sent
                    </>
                  ) : (
                    <>
                      <Icon name="plus" size={15} /> Add teammate
                    </>
                  )}
                </button>
                {user && p.id && (
                  <>
                    <button
                      type="button"
                      className="btn btn--sm btn--ghost"
                      title="Block player"
                      onClick={() => handleBlockToggle(p)}
                    >
                      Block
                    </button>
                    <button
                      type="button"
                      className="btn btn--sm btn--ghost"
                      title="Report player"
                      onClick={() => handleReport(p)}
                    >
                      Report
                    </button>
                  </>
                )}
              </div>
            </Spot>
          );
        })}
        {list.length === 0 && <p className="empty">No players match that search.</p>}
      </div>
    </div>
  );
}

export default Players;
