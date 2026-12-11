import { useEffect, useState, type FormEvent } from "react";
import { COMMUNITIES, IMG } from "../data";
import { Bar, Icon, Magnetic, PageHead, Spot } from "../components/ui";
import { useAuth } from "../hooks";
import { adminService, communitiesService } from "../services";

interface CommunityRow {
  id: string;
  name: string;
  about: string;
  members: number;
  activity: number;
  image: string;
  isLiveRecord: boolean;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function Communities({ openAuth }: { openAuth?: () => void }) {
  const { user } = useAuth();
  const [joined, setJoined] = useState<string[]>([]);
  const [commList, setCommList] = useState<CommunityRow[]>(() =>
    COMMUNITIES.map((c, idx) => ({
      ...c,
      id: `mock-comm-${idx}`,
      isLiveRecord: false,
    })),
  );
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({ name: "", description: "", category: "Competitive" });
  const [notice, setNotice] = useState("");

  useEffect(() => {
    communitiesService.getCommunitiesDetailed().then((data) => {
      if (data && data.length > 0) {
        setCommList(
          data.map((c, idx) => ({
            id: c.id,
            name: c.name,
            about: c.description,
            members: c.memberCount,
            activity: Math.max(40, Math.min(96, Math.round(92 - idx * 6))),
            image: c.image || COMMUNITIES[idx % COMMUNITIES.length].image,
            isLiveRecord: c.isLiveRecord,
          })),
        );
      }
    });
  }, []);

  useEffect(() => {
    if (!user) {
      setJoined([]);
      return;
    }
    communitiesService.getUserCommunityIds(user.id).then(setJoined);
  }, [user]);

  const handleJoin = async (c: CommunityRow) => {
    setNotice("");
    const isJoined = joined.includes(c.id);
    if (!user && !isJoined) {
      openAuth?.();
      return;
    }

    const prev = joined;
    setJoined(isJoined ? joined.filter((x) => x !== c.id) : [...joined, c.id]);

    if (user && c.isLiveRecord && UUID_RE.test(c.id)) {
      const { error } = isJoined
        ? await communitiesService.leaveCommunity(c.id, user.id)
        : await communitiesService.joinCommunity(c.id, user.id);
      if (error) {
        setJoined(prev);
        setNotice(error.message || "Could not update community membership.");
      }
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuth?.();
      return;
    }
    if (!draft.name.trim()) return;
    setNotice("");

    const { data, error } = await communitiesService.createCommunity({
      name: draft.name.trim(),
      description: draft.description.trim() || "Local gaming hub on CCC Arena.",
      cover_image: IMG.city,
      category: draft.category,
      created_by: user.id,
    });
    if (error) {
      setNotice(error.message || "Could not create community.");
      return;
    }
    if (data) {
      setCommList((prev) => [
        {
          id: data.id,
          name: data.name,
          about: data.description,
          members: 1,
          activity: 65,
          image: data.cover_image,
          isLiveRecord: true,
        },
        ...prev,
      ]);
      setJoined((prev) => [...prev, data.id]);
    }
    setCreating(false);
    setDraft({ name: "", description: "", category: "Competitive" });
  };

  const handleReport = async (c: CommunityRow) => {
    if (!user) {
      openAuth?.();
      return;
    }
    if (!UUID_RE.test(c.id)) {
      setNotice(`Flagged ${c.name} for review.`);
      return;
    }
    const { error } = await adminService.submitReport({
      reporter_id: user.id,
      target_type: "community",
      target_id: c.id,
      target_title: c.name,
      category: "moderation",
      reason: `Community reported (${c.name})`,
    });
    setNotice(error ? error.message : `Report submitted for ${c.name}.`);
  };

  return (
    <div className="page wrap">
      <PageHead
        index="08"
        kicker="Communities"
        title="Your city,"
        accent="your game"
        lead="Hubs for the places and games you care about, each with its members and how busy it is this week."
      >
        <Magnetic className="btn--lime" onClick={() => (user ? setCreating(true) : openAuth?.())}>
          <Icon name="plus" /> Start a hub
        </Magnetic>
      </PageHead>
      {notice && (
        <p className="small muted" style={{ marginBottom: 16 }}>
          {notice}
        </p>
      )}
      <div className="hubs">
        {commList.map((c, i) => {
          const on = joined.includes(c.id);
          return (
            <Spot as="article" key={c.id} className={`hub ${i === 1 ? "is-big" : ""}`}>
              <img src={c.image} alt="" loading="lazy" />
              <div className="hub__shade" />
              <div className="hub__body">
                <h3>{c.name}</h3>
                <p>{c.about}</p>
                <div className="hub__stats">
                  <span>
                    <b>{(c.members + (on ? 1 : 0)).toLocaleString()}</b> members
                  </span>
                  <span className="hub__act">
                    Activity <Bar value={c.activity} />
                  </span>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    className={`btn btn--sm ${on ? "btn--ghost" : "btn--lime"}`}
                    onClick={() => handleJoin(c)}
                  >
                    {on ? "Joined" : "Join community"}
                  </button>
                  {user && (
                    <button
                      type="button"
                      className="btn btn--sm btn--ghost"
                      onClick={() => handleReport(c)}
                    >
                      Report
                    </button>
                  )}
                </div>
              </div>
            </Spot>
          );
        })}
      </div>

      {creating && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Start a community hub">
          <button className="modal__scrim" aria-label="Close" onClick={() => setCreating(false)} />
          <form className="modal__panel" onSubmit={handleCreate}>
            <header>
              <h2>Start a community hub</h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close"
                onClick={() => setCreating(false)}
              >
                <Icon name="close" />
              </button>
            </header>
            <label className="field">
              <span>Hub name</span>
              <input
                required
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="Tekken Addis"
              />
            </label>
            <label className="field">
              <span>Category</span>
              <select
                value={draft.category}
                onChange={(e) => setDraft({ ...draft, category: e.target.value })}
              >
                <option>Competitive</option>
                <option>Esports</option>
                <option>Development</option>
                <option>General</option>
              </select>
            </label>
            <label className="field">
              <span>Description</span>
              <textarea
                rows={3}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                placeholder="Weekly locals, brackets, and sparring."
              />
            </label>
            <button className="btn btn--lime btn--lg" type="submit">
              Create community
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default Communities;
