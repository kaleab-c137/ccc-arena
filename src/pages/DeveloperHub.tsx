import { useState } from "react";
import { Icon } from "../components/ui/Icon";
import { PageHeading } from "../components/ui/PageHeading";
import { SectionTitle } from "../components/ui/SectionTitle";
import { IMG } from "../lib/constants";
import { gamesService } from "../services/games";

export function DeveloperHub() {
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [gameTitle, setGameTitle] = useState("");
  const [gameGenre, setGameGenre] = useState("");
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gameTitle) return;
    setSubmitting(true);
    await gamesService.submitGame({
      title: gameTitle,
      genre: gameGenre || "Action",
      description: "Exciting new title in development by Ethiopian creators.",
      cover_image: IMG.addis,
      platforms: ["PC"],
      is_ethiopian_spotlight: true,
    });
    setSubmitting(false);
    setSubmitSuccess(true);
    setTimeout(() => {
      setShowSubmitModal(false);
      setSubmitSuccess(false);
      setGameTitle("");
    }, 2000);
  };

  return (
    <div className="page-stack">
      <PageHeading
        kicker="DEVELOPER HUB"
        title="Build the worlds people remember."
        copy="Publish, promote, learn from your players, and grow with a community invested in African game development."
        action={
          <button className="lime-btn" onClick={() => setShowSubmitModal(true)}>
            <Icon name="upload" /> Submit a game
          </button>
        }
      />
      <section className="dev-hero">
        <img src={IMG.city} alt="Addis Ababa creative district" />
        <div className="dev-shade" />
        <div>
          <span>CREATOR SPOTLIGHT · ADDIS ABABA</span>
          <h1>
            MEET THE STUDIO
            <br />
            BEHIND <em>KIROS.</em>
          </h1>
          <p>
            Seven developers. Three years. One world inspired by Ethiopia's rich mythology and
            untold futures.
          </p>
          <button className="primary-btn">
            Read the studio story <Icon name="arrow" />
          </button>
        </div>
        <div className="studio-card">
          <small>BLUE NILE INTERACTIVE</small>
          <strong>14.8K</strong>
          <span>community followers</span>
          <strong>2</strong>
          <span>published games</span>
        </div>
      </section>
      <div className="metric-grid">
        <div>
          <Icon name="eye" />
          <span>PAGE VIEWS</span>
          <b>84.2K</b>
          <small>+18.4% this month</small>
        </div>
        <div>
          <Icon name="users" />
          <span>FOLLOWERS</span>
          <b>12,840</b>
          <small>+923 this month</small>
        </div>
        <div>
          <Icon name="gamepad" />
          <span>WISHLISTS</span>
          <b>8,291</b>
          <small>+31.2% this month</small>
        </div>
        <div>
          <Icon name="chart" />
          <span>ENGAGEMENT</span>
          <b>7.8%</b>
          <small>Top 10% of studios</small>
        </div>
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <SectionTitle eyebrow="Your studio" title="Published games" action="Manage all" />
          <div className="published-game">
            <img src={IMG.addis} alt="" />
            <div>
              <small>LIVE · VERSION 1.4</small>
              <h3>Kiros: Origins</h3>
              <p>Action RPG · PC, Console</p>
              <span>
                <Icon name="eye" size={14} /> 32.4K views
              </span>
              <span>
                <Icon name="users" size={14} /> 8.2K followers
              </span>
            </div>
            <button className="ghost-btn">Open dashboard</button>
          </div>
        </section>
        <section className="panel dev-resources">
          <SectionTitle eyebrow="Grow with us" title="Developer resources" />
          {["Launch checklist", "Player feedback lab", "Promotion toolkit"].map((x, i) => (
            <button key={x}>
              <span>0{i + 1}</span>
              <b>{x}</b>
              <Icon name="arrow" />
            </button>
          ))}
        </section>
      </div>

      {showSubmitModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(9, 11, 17, 0.8)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
          onClick={() => setShowSubmitModal(false)}
        >
          <div
            className="panel"
            style={{ width: "100%", maxWidth: "420px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "12px" }}>
              Submit Game for Review
            </h2>
            {submitSuccess ? (
              <p style={{ color: "var(--lime)" }}>Game submitted successfully for review!</p>
            ) : (
              <form
                onSubmit={handleSubmit}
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
                    Game Title *
                  </label>
                  <input
                    required
                    value={gameTitle}
                    onChange={(e) => setGameTitle(e.target.value)}
                    placeholder="e.g. Axum Chronicles"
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
                    Genre
                  </label>
                  <input
                    value={gameGenre}
                    onChange={(e) => setGameGenre(e.target.value)}
                    placeholder="e.g. Action RPG"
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
                <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={() => setShowSubmitModal(false)}
                    style={{ flex: 1 }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="primary-btn"
                    disabled={submitting}
                    style={{ flex: 1, justifyContent: "center" }}
                  >
                    {submitting ? "Submitting..." : "Submit"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
