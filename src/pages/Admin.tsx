import { useEffect, useState } from "react";
import { Icon } from "../components/ui/Icon";
import { Avatar } from "../components/ui/Avatar";
import { PageHeading } from "../components/ui/PageHeading";
import { SectionTitle } from "../components/ui/SectionTitle";
import { adminService } from "../services/admin";
import { players } from "../lib/mockData";

export function Admin() {
  const [stats, setStats] = useState({
    totalUsers: 42891,
    activeGames: 286,
    tournaments: 48,
    openReports: 23,
  });

  const [reviewItems, setReviewItems] = useState([
    ["Game submission", "Kiros: Origins v1.4", "High"],
    ["Community report", "Spam · Valorant Addis", "Medium"],
    ["Developer verification", "Blue Nile Interactive", "Normal"],
    ["Tournament request", "Hawassa FC Open", "Normal"],
  ]);

  useEffect(() => {
    adminService.getPlatformStats().then(setStats);
  }, []);

  const handleDismiss = (index: number) => {
    setReviewItems((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="page-stack">
      <PageHeading
        kicker="ADMIN CONTROL CENTER"
        title="Platform overview."
        copy="Monitor growth, review submissions, moderate communities, and keep the arena healthy."
      />
      <div className="metric-grid">
        <div>
          <Icon name="users" />
          <span>TOTAL USERS</span>
          <b>{stats.totalUsers.toLocaleString()}</b>
          <small>+12.8% vs last month</small>
        </div>
        <div>
          <Icon name="gamepad" />
          <span>ACTIVE GAMES</span>
          <b>{stats.activeGames}</b>
          <small>14 pending review</small>
        </div>
        <div>
          <Icon name="trophy" />
          <span>TOURNAMENTS</span>
          <b>{stats.tournaments}</b>
          <small>12 active now</small>
        </div>
        <div>
          <Icon name="shield" />
          <span>OPEN REPORTS</span>
          <b>{stats.openReports}</b>
          <small>8 high priority</small>
        </div>
      </div>
      <div className="admin-grid">
        <section className="panel chart-panel">
          <SectionTitle title="Platform activity" action="Last 30 days" />
          <div className="fake-chart">
            {[38, 54, 43, 68, 63, 82, 71, 93, 78, 100, 89, 112].map((h, i) => (
              <i style={{ height: h }} key={i} />
            ))}
          </div>
          <div className="chart-labels">
            <span>JUN 01</span>
            <span>JUN 08</span>
            <span>JUN 15</span>
            <span>JUN 22</span>
          </div>
        </section>
        <section className="panel review-queue">
          <SectionTitle title="Review queue" action="View all" />
          {reviewItems.map((r, idx) => (
            <div key={r[1]}>
              <span className={r[2].toLowerCase()}>{r[2]}</span>
              <div>
                <small>{r[0]}</small>
                <b>{r[1]}</b>
              </div>
              <button
                aria-label={`Review ${r[1]}`}
                onClick={() => handleDismiss(idx)}
                title="Mark reviewed"
              >
                <Icon name="check" size={15} />
              </button>
            </div>
          ))}
        </section>
      </div>
      <section className="panel admin-table">
        <SectionTitle title="Recent users" action="Manage users" />
        <div className="table-row head">
          <span>USER</span>
          <span>ROLE</span>
          <span>STATUS</span>
          <span>JOINED</span>
          <span>LAST ACTIVE</span>
        </div>
        {players.map((p, i) => (
          <div className="table-row" key={p.name}>
            <span>
              <Avatar initials={p.initials} color={p.color} />
              <b>{p.name}</b>
            </span>
            <span>{i === 1 ? "Developer" : "Player"}</span>
            <span className="status-active">
              <i /> Active
            </span>
            <span>Jun {12 + i}, 2025</span>
            <span>{i + 2} min ago</span>
          </div>
        ))}
      </section>
    </div>
  );
}
