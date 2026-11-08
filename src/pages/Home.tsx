import { useEffect, useState } from "react";
import { Icon } from "../components/ui/Icon";
import { Avatar } from "../components/ui/Avatar";
import { SectionTitle } from "../components/ui/SectionTitle";
import { GameCard } from "../components/games/GameCard";
import { IMG } from "../lib/constants";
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
      <section className="hero">
        <img src={IMG.hero} alt="Purple-lit competitive gaming setup" />
        <div className="hero-overlay" />
        <div className="hero-grid" />
        <div className="hero-content">
          <span className="eyebrow-pill">
            <i /> Season 03 is live
          </span>
          <h1>
            YOUR NEXT
            <br />
            <em>GREAT GAME</em>
            <br />
            STARTS HERE.
          </h1>
          <p>
            Find your squad, enter the arena, and make your mark on Ethiopia's fastest-growing
            gaming community.
          </p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={() => go("Discover Games")}>
              Explore the arena <Icon name="arrow" />
            </button>
            <button className="ghost-btn" onClick={() => go("Looking for Group")}>
              <Icon name="play" /> Find a squad
            </button>
          </div>
        </div>
        <div className="hero-stats">
          <div>
            <strong>24.8K</strong>
            <span>Players online</span>
          </div>
          <div>
            <strong>148</strong>
            <span>Live sessions</span>
          </div>
          <div>
            <strong>12</strong>
            <span>Tournaments</span>
          </div>
        </div>
        <span className="hero-index">03 / 05</span>
      </section>

      <section>
        <SectionTitle
          eyebrow="Curated for you"
          title="Jump back in"
          action="Discover all games"
          onAction={() => go("Discover Games")}
        />
        <div className="games-grid">
          {featuredGames.map((game, i) => (
            <GameCard key={game.title} game={game} large={i === 0} />
          ))}
        </div>
      </section>

      <div className="dashboard-grid">
        <section className="panel tournament-panel">
          <SectionTitle
            eyebrow="The competition"
            title="Upcoming tournaments"
            action="View all"
            onAction={() => go("Tournaments")}
          />
          <div className="tournament-list">
            {upcomingTournaments.slice(0, 2).map((t) => (
              <article key={t.title} className="tournament-row">
                <img src={t.image} alt="" />
                <div className="date-tile">
                  <b>{t.date.split(" ")[1]}</b>
                  <span>{t.date.split(" ")[0]}</span>
                </div>
                <div className="grow">
                  <h3>{t.title}</h3>
                  <p>
                    {t.game} · {t.teams} teams
                  </p>
                </div>
                <div className="prize">
                  <span>PRIZE POOL</span>
                  <strong>{t.prize}</strong>
                </div>
                <button
                  className="icon-btn"
                  aria-label={`View ${t.title}`}
                  onClick={() => go("Tournaments")}
                >
                  <Icon name="chevron" />
                </button>
              </article>
            ))}
          </div>
        </section>
        <section className="panel">
          <SectionTitle
            eyebrow="Squad up"
            title="Players for you"
            action="Find players"
            onAction={() => go("Players")}
          />
          <div className="mini-player-list">
            {suggestedPlayers.slice(0, 3).map((p) => (
              <div className="mini-player" key={p.name}>
                <Avatar initials={p.initials} color={p.color} online={p.online} />
                <div className="grow">
                  <b>{p.name}</b>
                  <span>{p.game}</span>
                </div>
                <strong>{p.match}%</strong>
                <button
                  className="add-btn"
                  aria-label={`Add ${p.name}`}
                  onClick={() => go("Players")}
                >
                  <Icon name="plus" size={15} />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="ai-banner">
        <div className="ai-orb">
          <Icon name="sparkles" size={30} />
        </div>
        <div className="grow">
          <small>POWERED BY ARENA AI</small>
          <h2>Not sure what to play next?</h2>
          <p>Tell GameGuide what you love. Get a personalized match in under a minute.</p>
        </div>
        <button className="lime-btn" onClick={() => go("GameGuide AI")}>
          Meet GameGuide <Icon name="arrow" />
        </button>
      </section>
    </div>
  );
}
