import { useEffect, useState } from "react";
import { Icon } from "../components/ui/Icon";
import { PageHeading } from "../components/ui/PageHeading";
import { SectionTitle } from "../components/ui/SectionTitle";
import { TournamentCard } from "../components/tournaments/TournamentCard";
import { IMG } from "../lib/constants";
import { tournamentsService, type TournamentDetail } from "../services/tournaments";
import { useAuth } from "../hooks/useAuth";

export function Tournaments() {
  const [tournamentsList, setTournamentsList] = useState<TournamentDetail[]>([]);
  const [registeredTourneyIds, setRegisteredTourneyIds] = useState<string[]>([]);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    loadTournaments();
  }, [user]);

  async function loadTournaments() {
    const list = await tournamentsService.getTournaments();
    setTournamentsList(list);

    if (user) {
      const registeredIds = await tournamentsService.getUserRegistrations(user.id);
      setRegisteredTourneyIds(registeredIds);
    }
  }

  const featuredTourney = tournamentsList[0];
  const isFeaturedRegistered = featuredTourney && registeredTourneyIds.includes(featuredTourney.id);

  const handleToggleRegistration = async (tourney: TournamentDetail) => {
    if (!user) {
      setFeedbackMsg({ text: "Please sign in to register your team.", error: true });
      return;
    }

    setActionLoading(true);
    setFeedbackMsg(null);

    const isReg = registeredTourneyIds.includes(tourney.id);

    if (isReg) {
      const { error } = await tournamentsService.cancelRegistration(tourney.id, user.id);
      if (error) {
        setFeedbackMsg({ text: "Failed to cancel registration.", error: true });
      } else {
        setRegisteredTourneyIds((prev) => prev.filter((id) => id !== tourney.id));
        setFeedbackMsg({ text: `Registration cancelled for ${tourney.title}.` });
        loadTournaments();
      }
    } else {
      if (tourney.registered_teams >= tourney.max_teams) {
        setFeedbackMsg({ text: "Registration is full for this tournament.", error: true });
        setActionLoading(false);
        return;
      }

      const teamName = `${user.email?.split("@")[0] || "Squad"} Gaming`;
      const { error } = await tournamentsService.registerTeam(tourney.id, teamName, user.id);
      if (error) {
        setFeedbackMsg({ text: error.message || "Failed to register team.", error: true });
      } else {
        setRegisteredTourneyIds((prev) => [...prev, tourney.id]);
        setFeedbackMsg({ text: `Successfully registered ${teamName}!` });
        loadTournaments();
      }
    }
    setActionLoading(false);
  };

  return (
    <div className="page-stack">
      <PageHeading
        kicker="COMPETITIVE ARENA"
        title="Compete for more."
        copy="From local grassroots brackets to international qualifiers—your road to the podium starts here."
      />

      {feedbackMsg && (
        <div
          style={{
            padding: "10px 16px",
            borderRadius: "8px",
            background: feedbackMsg.error ? "rgba(244, 91, 105, 0.15)" : "rgba(163, 230, 53, 0.15)",
            border: `1px solid ${feedbackMsg.error ? "rgba(244, 91, 105, 0.3)" : "rgba(163, 230, 53, 0.3)"}`,
            color: feedbackMsg.error ? "#f45b69" : "#a3e635",
            fontSize: "13px",
            marginBottom: "16px",
          }}
        >
          {feedbackMsg.text}
        </div>
      )}

      <section className="featured-tourney">
        <img src={featuredTourney?.image || IMG.gamer} alt="Esports competitor" />
        <div className="featured-shade" />
        <div className="featured-copy">
          <span>
            <i /> {featuredTourney?.status === "registration_open" ? "REGISTRATION OPEN" : "IN PROGRESS"}
          </span>
          <small>CCC ARENA PRESENTS</small>
          <h1>
            {featuredTourney ? (
              featuredTourney.title.toUpperCase().replace("CUP", "\nMASTERS")
            ) : (
              <>ADDIS<br />MASTERS</>
            )}
          </h1>
          <p>{featuredTourney?.game.toUpperCase()} · 5V5 · {featuredTourney?.venue.toUpperCase()}</p>
          <div className="feature-numbers">
            <div>
              <b>{featuredTourney?.prize || "120K"}</b>
              <span>PRIZE</span>
            </div>
            <div>
              <b>{featuredTourney?.max_teams || 32}</b>
              <span>TEAMS</span>
            </div>
            <div>
              <b>{featuredTourney?.date || "06.28"}</b>
              <span>FINALS</span>
            </div>
          </div>
          {featuredTourney && (
            <button
              className="lime-btn"
              disabled={actionLoading}
              onClick={() => handleToggleRegistration(featuredTourney)}
            >
              {actionLoading
                ? "Updating..."
                : isFeaturedRegistered
                ? "Registered ✓ (Click to Cancel)"
                : "Register your team"}{" "}
              <Icon name="arrow" />
            </button>
          )}
        </div>
        <div className="event-location">
          <Icon name="location" />
          <div>
            <span>GRAND FINALS</span>
            <b>{featuredTourney?.venue || "Millennium Hall, Addis Ababa"}</b>
          </div>
        </div>
      </section>

      <div className="chip-row">
        <button className="active">All tournaments</button>
        <button>Online</button>
        <button>In-person</button>
        <button>Free entry</button>
        <i />
        <button>
          <Icon name="filter" size={15} /> More filters
        </button>
      </div>

      <section>
        <SectionTitle eyebrow="Next up" title="Open tournaments" action="View full calendar" />
        <div className="tourney-grid">
          {tournamentsList.map((t) => (
            <div key={t.id || t.title}>
              <TournamentCard tournament={t} />
              <div style={{ marginTop: "6px", display: "flex", justifyContent: "flex-end" }}>
                <button
                  className="text-btn"
                  style={{
                    fontSize: "12px",
                    color: registeredTourneyIds.includes(t.id) ? "var(--lime)" : "var(--purple2)",
                  }}
                  onClick={() => handleToggleRegistration(t)}
                >
                  {registeredTourneyIds.includes(t.id) ? "Registered (Cancel)" : "Quick Register"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bracket-preview">
        <div>
          <small>LIVE BRACKET</small>
          <h2>CCC Community Clash</h2>
          <p>Quarterfinals · Best of 3</p>
        </div>
        <div className="match-node">
          <span>NOVA ET</span>
          <b>2</b>
          <span>AXUM FIVE</span>
          <b>1</b>
        </div>
        <div className="bracket-line" />
        <div className="match-node next">
          <span>TBD</span>
          <b>—</b>
          <span>HORNETS</span>
          <b>—</b>
        </div>
        <button className="ghost-btn">
          Open bracket <Icon name="arrow" />
        </button>
      </section>
    </div>
  );
}
