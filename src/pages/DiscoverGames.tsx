import { useEffect, useState } from "react";
import { Icon } from "../components/ui/Icon";
import { PageHeading } from "../components/ui/PageHeading";
import { SectionTitle } from "../components/ui/SectionTitle";
import { PaymentButton } from "../components/ui/PaymentButton";
import { IMG } from "../lib/constants";
import { gamesService } from "../services/games";
import type { Game, Page } from "../types";

export interface DiscoverGamesProps {
  go: (p: Page) => void;
}

export function DiscoverGames({ go }: DiscoverGamesProps) {
  const [gamesList, setGamesList] = useState<Game[]>([]);
  const [genre, setGenre] = useState("All games");
  const [query, setQuery] = useState("");

  useEffect(() => {
    gamesService.getAllGames().then(setGamesList);
  }, []);

  const filtered = gamesList.filter(
    (g) =>
      g.title.toLowerCase().includes(query.toLowerCase()) &&
      (genre === "All games" || g.genre.includes(genre)),
  );

  return (
    <div className="page-stack">
      <PageHeading
        kicker="GAME LIBRARY"
        title="Discover your next obsession."
        copy="Explore global hits, competitive staples, and the boldest new games built in Ethiopia."
      />
      <div className="discovery-toolbar">
        <label className="wide-search">
          <Icon name="search" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search games, genres, or developers..."
          />
        </label>
        <button className="filter-button">
          <Icon name="filter" /> Filters <span>3</span>
        </button>
      </div>
      <div className="chip-row">
        {["All games", "Action", "RPG", "Strategy", "Sports", "Racing"].map((x) => (
          <button className={genre === x ? "active" : ""} onClick={() => setGenre(x)} key={x}>
            {x}
          </button>
        ))}
        <i />
        <button>PC</button>
        <button>Mobile</button>
        <button>Console</button>
      </div>
      <section className="local-feature">
        <img src={IMG.addis} alt="Addis Ababa at night" />
        <div className="local-shade" />
        <div className="local-copy">
          <span>LOCAL SPOTLIGHT · MADE IN ETHIOPIA</span>
          <h2>
            New worlds are being
            <br />
            built right here.
          </h2>
          <p>Meet the studios shaping Ethiopia's independent game scene.</p>
          <button className="primary-btn" onClick={() => go("Developer Hub")}>
            Explore local games <Icon name="arrow" />
          </button>
        </div>
        <div className="local-badge">
          <strong>12</strong>
          <span>
            ETHIOPIAN
            <br />
            STUDIOS
          </span>
        </div>
      </section>
      <section>
        <SectionTitle
          eyebrow={`${filtered.length} titles`}
          title={query ? "Search results" : "Popular right now"}
          action="Sort: Trending"
        />
        <div className="library-grid">
          {filtered.map((game) => (
            <article className="library-card" key={game.title}>
              <div className="library-art">
                <img src={game.image} alt="" />
                <span>
                  {game.title.includes("Kiros") || game.title.includes("Lucy")
                    ? "ETHIOPIA"
                    : "FEATURED"}
                </span>
                <button aria-label={`Add ${game.title} to wishlist`}>
                  <Icon name="plus" />
                </button>
              </div>
              <div>
                <small>{game.genre}</small>
                <h3>{game.title}</h3>
                <p>Immersive worlds, memorable challenges, and a community ready to play.</p>
                <div className="card-meta">
                  <span>
                    <Icon name="gamepad" size={14} /> PC · Console
                  </span>
                  <b>{game.players}</b>
                </div>
                <PaymentButton item={game.title} />
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
