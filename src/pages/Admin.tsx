import { useEffect, useState, type CSSProperties } from "react";
import { Counter, PageHead, Spot } from "../components/ui";
import { useAuth } from "../hooks";
import { adminService, type ReviewItem } from "../services";

export function Admin({ openAuth }: { openAuth?: () => void }) {
  const { user, profile, loading } = useAuth();
  const isAdmin = profile?.role === "admin";

  const [platformStats, setPlatformStats] = useState({
    totalUsers: 0,
    activeGames: 0,
    tournaments: 0,
    openReports: 0,
  });
  const [queue, setQueue] = useState<ReviewItem[]>([]);
  const [queueError, setQueueError] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (!user || !isAdmin) return;

    adminService.getPlatformStats().then((data) => {
      if (data) setPlatformStats(data);
    });

    adminService.getReviewQueue().then(({ items, error }) => {
      setQueue(items);
      setQueueError(error);
    });
  }, [user, isAdmin]);

  const act = async (item: ReviewItem, approve: boolean) => {
    if (!user || !isAdmin) return;
    setActionError("");
    const nextStatus = approve ? "Approved" : "Rejected";
    const prev = queue;
    setQueue(queue.map((q) => (q.id === item.id ? { ...q, status: nextStatus } : q)));

    const { error } =
      item.itemType === "game"
        ? await adminService.reviewGameSubmission(item.id, approve, user.id)
        : await adminService.updateReportStatus(
            item.id,
            approve ? "resolved" : "dismissed",
            user.id,
            item.targetId,
            item.targetType,
          );

    if (error) {
      setQueue(prev);
      setActionError(error.message || "Moderation action rejected by server policy.");
    }
  };

  const weeks = [42, 55, 48, 66, 72, 61, 84, 90, 78, 96, 88, 104];

  if (loading) {
    return (
      <div className="page wrap">
        <PageHead
          index="12"
          kicker="Admin console"
          title="The arena,"
          accent="at a glance"
          lead="Verifying administrator session..."
        />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="page wrap">
        <PageHead
          index="12"
          kicker="Admin console"
          title="The arena,"
          accent="at a glance"
          lead="Platform moderation, report resolution, and game review queues are restricted to authorized administrators."
        />
        <Spot className="stat" style={{ maxWidth: 520, padding: 28, display: "grid", gap: 16 }}>
          <span className="mono muted">Authorization required</span>
          <p className="muted">
            {user
              ? `Signed in as ${profile?.username || user.email}. Your current role is "${profile?.role || "player"}", which does not grant admin moderation permissions.`
              : "Sign in with an administrator account to inspect reports and approve submissions."}
          </p>
          {!user && openAuth && (
            <button className="btn btn--lime btn--sm" onClick={openAuth}>
              Sign in as Admin
            </button>
          )}
        </Spot>
      </div>
    );
  }

  return (
    <div className="page wrap">
      <PageHead
        index="12"
        kicker="Admin console"
        title="The arena,"
        accent="at a glance"
        lead="Registered users, active games, running tournaments and the reports waiting on you."
      />
      <div className="dev-stats dev-stats--4">
        <Spot className="stat">
          <small className="mono">Registered users</small>
          <b>
            <Counter to={platformStats.totalUsers} />
          </b>
        </Spot>
        <Spot className="stat">
          <small className="mono">Active games</small>
          <b>
            <Counter to={platformStats.activeGames} />
          </b>
        </Spot>
        <Spot className="stat">
          <small className="mono">Ongoing tournaments</small>
          <b>
            <Counter to={platformStats.tournaments} />
          </b>
        </Spot>
        <Spot className="stat">
          <small className="mono">Open reports</small>
          <b>
            <Counter to={queue.filter((q) => q.status === "Pending").length} />
          </b>
        </Spot>
      </div>
      {actionError && (
        <p className="error" style={{ marginTop: 16 }}>
          {actionError}
        </p>
      )}
      <div className="admin">
        <Spot className="chart">
          <h3 className="board__title">Weekly active players (thousands)</h3>
          <div className="chart__bars">
            {weeks.map((w, i) => (
              <span key={i} style={{ "--h": `${(w / 104) * 100}%`, "--i": i } as CSSProperties}>
                <b className="mono">{w}</b>
              </span>
            ))}
          </div>
        </Spot>
        <div className="queue">
          <h3 className="board__title">Review queue</h3>
          {queueError ? (
            <p className="empty">Unable to load review queue ({queueError}).</p>
          ) : queue.length === 0 ? (
            <p className="empty">No pending game submissions or reports.</p>
          ) : (
            queue.map((q) => (
              <div key={q.id + q.itemType} className={`qrow is-${q.status.toLowerCase()}`}>
                <span>
                  <small className="mono muted">{q.kind}</small>
                  <b>{q.title}</b>
                </span>
                {q.status === "Pending" ? (
                  <span className="qrow__act">
                    <button
                      className="btn btn--sm btn--ghost"
                      onClick={() => act(q, false)}
                    >
                      Reject
                    </button>
                    <button
                      className="btn btn--sm btn--lime"
                      onClick={() => act(q, true)}
                    >
                      Approve
                    </button>
                  </span>
                ) : (
                  <span className={`tag ${q.status === "Approved" ? "tag--lime" : "tag--red"}`}>
                    {q.status}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Admin;
