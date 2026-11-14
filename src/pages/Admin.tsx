import { useEffect, useState, type CSSProperties } from "react";
import { Counter, PageHead, Spot } from "../components/ui";
import { adminService } from "../services";

export function Admin() {
  const [platformStats, setPlatformStats] = useState({
    totalUsers: 48230,
    activeGames: 64,
    tournaments: 12,
    openReports: 4,
  });

  const [queue, setQueue] = useState([
    { id: "1", kind: "Game submission", title: "Kiros: Origins 0.9.5", status: "Pending" },
    { id: "2", kind: "Community report", title: "Spam in PUBG Mobile ET", status: "Pending" },
    { id: "3", kind: "Game submission", title: "Gebeta Wars 1.2", status: "Pending" },
    { id: "4", kind: "Community report", title: "Name change abuse, Valorant Addis", status: "Pending" },
  ]);

  useEffect(() => {
    adminService.getPlatformStats().then((data) => {
      if (data) {
        setPlatformStats({
          totalUsers: data.totalUsers,
          activeGames: data.activeGames,
          tournaments: data.tournaments,
          openReports: data.openReports,
        });
      }
    });

    adminService.getReports().then(({ data }) => {
      if (data && data.length > 0) {
        setQueue(
          data.map((r) => ({
            id: r.id,
            kind: r.target_type === "community" ? "Community report" : "Player report",
            title: r.reason || "Reported content",
            status:
              r.status === "under_review"
                ? "Pending"
                : r.status === "resolved"
                  ? "Approved"
                  : "Rejected",
          })),
        );
      }
    });
  }, []);

  const act = async (id: string, idx: number, status: string) => {
    setQueue(queue.map((q, j) => (j === idx ? { ...q, status } : q)));
    await adminService.updateReportStatus(
      id,
      status === "Approved" ? "resolved" : "dismissed",
    );
  };

  const weeks = [42, 55, 48, 66, 72, 61, 84, 90, 78, 96, 88, 104];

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
          {queue.map((q, i) => (
            <div key={q.id + q.title} className={`qrow is-${q.status.toLowerCase()}`}>
              <span>
                <small className="mono muted">{q.kind}</small>
                <b>{q.title}</b>
              </span>
              {q.status === "Pending" ? (
                <span className="qrow__act">
                  <button
                    className="btn btn--sm btn--ghost"
                    onClick={() => act(q.id, i, "Rejected")}
                  >
                    Reject
                  </button>
                  <button
                    className="btn btn--sm btn--lime"
                    onClick={() => act(q.id, i, "Approved")}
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
          ))}
        </div>
      </div>
    </div>
  );
}

export default Admin;
