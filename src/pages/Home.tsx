import { useEffect, useState } from "react";
import { Icon } from "../components/ui/Icon";
import { Avatar } from "../components/ui/Avatar";
import { SectionTitle } from "../components/ui/SectionTitle";
import { GameCard } from "../components/games/GameCard";
import { Arena3DHero } from "../components/3d/Arena3DHero";
import { gamesService } from "../services/games";
import { tournamentsService } from "../services/tournaments";
import { playersService } from "../services/players";
import type { Game, Page, Player, Tournament } from "../types";

export interface HomeProps {
  go: (p: Page) => void;
}

export function Home({ go }: HomeProps) {
  const [featuredGames, setFeaturedGames] = useState<Game[]>([]);
  const [upcomingTournaments, setUpcomingTournaments] = useState<Tournament[]>([]);
  const [suggestedPlayers, setSuggestedPlayers] = useState<Player[]>([]);

  useEffect(() => {
    gamesService.getFeaturedGames().then(setFeaturedGames);
    tournamentsService.getTournaments().then(setUpcomingTournaments);
    playersService.getPlayers().then(setSuggestedPlayers);
  }, []);

  return (
    <div className="page-stack">
      {/* 3D Interactive Hero */}
      <section className="hero-stage">
        {/* Giant Watermark Text behind */}
        <div className="hero-ghost-text" aria-hidden="true">
          ARENA
        </div>

        {/* 3D Canvas Polyhedron & Cyber Particles */}
        <Arena3DHero />

        {/* Left Editorial Copy */}
        <div className="hero-content">
          <div className="hero-eyebrow">
            <span className="live-dot" />
            <span className="eyebrow-text">SEASON 03 IS LIVE · ADDIS ABABA</span>
          </div>

          <h1 className="hero-headline">
            <span className="headline-line">YOUR NEXT</span>
            <span className="headline-line italic-serif">GREAT GAME</span>
            <span className="headline-line">STARTS HERE.</span>
          </h1>

          <p className="hero-desc">
            Find your squad, enter the arena, and make your mark on Ethiopia's fastest-growing
            competitive esports and gaming ecosystem.
          </p>

          <div className="hero-actions">
            <button className="book-cta hero-btn" onClick={() => go("Discover Games")}>
              <span>Explore the Arena</span>
              <Icon name="arrow" size={16} />
            </button>
            <button className="ghost-cta-btn" onClick={() => go("Looking for Group")}>
              <Icon name="play" size={14} />
              <span>Find a Squad</span>
            </button>
          </div>

          <div className="hero-stats-row">
            <div className="stat-card">
              <span className="stat-dot" />
              <div>
                <strong className="stat-val">24.8K</strong>
                <span className="stat-label">Players online</span>
              </div>
            </div>
            <div className="stat-card">
              <span className="stat-dot cyan" />
              <div>
                <strong className="stat-val">148</strong>
                <span className="stat-label">Live lobbies</span>
              </div>
            </div>
            <div className="stat-card">
              <span className="stat-dot lime" />
              <div>
                <strong className="stat-val">12</strong>
                <span className="stat-label">Active Cups</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Games with 3D Tilt Cards */}
      <section className="home-section">
        <SectionTitle
          eyebrow="CURATED SPOTLIGHT"
          title="Jump back into action"
          action="Discover all games"
          onAction={() => go("Discover Games")}
        />
        <div className="games-grid">
          {featuredGames.map((game, i) => (
            <GameCard key={game.title} game={game} large={i === 0} />
          ))}
        </div>
      </section>

      {/* Tournaments & Squad Dashboard Grid */}
      <div className="dashboard-grid">
        {/* Tournament Highlights */}
        <section className="panel tournament-panel">
          <SectionTitle
            eyebrow="COMPETITIVE BRACKETS"
            title="Upcoming tournaments"
            action="View all cups"
            onAction={() => go("Tournaments")}
          />
          <div className="tournament-list">
            {upcomingTournaments.slice(0, 3).map((t, idx) => (
              <article key={t.title} className="tournament-row">
                <div className="tourney-idx">0{idx + 1}</div>
                <img src={t.image} alt={t.title} className="tourney-thumb" />
                <div className="date-tile">
                  <b>{t.date.split(" ")[1] || "28"}</b>
                  <span>{t.date.split(" ")[0] || "JUN"}</span>
                </div>
                <div className="tourney-info">
                  <h3>{t.title}</h3>
                  <p>
                    {t.game} · {t.teams || 16} TEAMS
                  </p>
                </div>
                <div className="prize">
                  <span className="prize-label">PRIZE POOL</span>
                  <strong className="prize-val">{t.prize}</strong>
                </div>
                <button
                  className="icon-btn"
                  aria-label={`View ${t.title}`}
                  onClick={() => go("Tournaments")}
                >
                  <Icon name="arrow" size={16} />
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* Players Matchmaker */}
        <section className="panel squad-panel">
          <SectionTitle
            eyebrow="SMART MATCHMAKER"
            title="Suggested teammates"
            action="Find players"
            onAction={() => go("Players")}
          />
          <div className="mini-player-list">
            {suggestedPlayers.slice(0, 4).map((p) => (
              <div className="mini-player" key={p.name}>
                <Avatar initials={p.initials} color={p.color} online={p.online} size={38} />
                <div className="player-meta">
                  <b>{p.name}</b>
                  <span>{p.game}</span>
                </div>
                <div className="match-pill">
                  <span className="match-num">{p.match}%</span>
                  <span className="match-text">SYNC</span>
                </div>
                <button
                  className="add-btn"
                  aria-label={`Add ${p.name}`}
                  onClick={() => go("Players")}
                >
                  <Icon name="plus" size={14} />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* GameGuide AI Futuristic Interactive Banner */}
      <section className="ai-banner">
        <div className="ai-orb-wrap">
          <div className="ai-orb-ring" />
          <div className="ai-orb">
            <Icon name="sparkles" size={28} />
          </div>
        </div>
        <div className="ai-banner-copy">
          <small className="ai-kicker">POWERED BY ARENA AI ENGINE</small>
          <h2>Not sure what to play tonight?</h2>
          <p>
            Tell GameGuide what genres, tactics, and squad sizes you enjoy. Get a customized matchmaking
            recommendation in seconds.
          </p>
        </div>
        <button className="book-cta ai-cta" onClick={() => go("GameGuide AI")}>
          <span>Meet GameGuide</span>
          <Icon name="arrow" size={15} />
        </button>
      </section>
    </div>
  );
}
