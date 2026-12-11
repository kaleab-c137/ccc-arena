import { useEffect, useState } from "react";
import { GAMES, type Game } from "../data";
import { Chips, Icon, PageHead, Spot } from "../components/ui";
import { useAuth } from "../hooks";
import { gamesService } from "../services";

const CATS = ["All", "Competitive", "Indie ET", "Strategy", "Mobile", "RPG"] as const;

export function Games({ openAuth }: { openAuth?: () => void }) {
  const { user } = useAuth();
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const [q, setQ] = useState("");
  const [gamesList, setGamesList] = useState<Game[]>(GAMES);
  const [gameIdsByTitle, setGameIdsByTitle] = useState<Record<string, string>>({});
  const [lib, setLib] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("ccc-library") || "[]");
    } catch {
      return [];
    }
  });
  const [error, setError] = useState("");

  useEffect(() => {
    gamesService.getPublishedGameIdsByTitle().then(setGameIdsByTitle);
    gamesService.getAllGames().then((dbGames) => {
      if (!dbGames || dbGames.length === 0) return;
      // Merge DB-published games with catalogue metadata so all filter facets stay intact
      const known = new Map(GAMES.map((g) => [g.name.toLowerCase(), g]));
      const merged: Game[] = [...GAMES];
      for (const item of dbGames) {
        if (!known.has(item.title.toLowerCase())) {
          merged.push({
            name: item.title,
            genre: item.genre,
            category: item.genre.toLowerCase().includes("ethiopian")
              ? "Indie ET"
              : item.genre.toLowerCase().includes("strategy")
                ? "Strategy"
                : item.genre.toLowerCase().includes("rpg")
                  ? "RPG"
                  : "Competitive",
            players: item.players,
            rating: 4.5,
            platforms: ["PC"],
            publisher: "CCC Arena",
            image: item.image,
            tags: ["competitive"],
            hardware: ["pc"],
          });
        }
      }
      setGamesList(merged);
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    gamesService.getUserLibraryTitles(user.id).then((titles) => {
      if (titles.length > 0) {
        setLib((prev) => Array.from(new Set([...prev, ...titles])));
      }
    });
  }, [user]);

  const toggleLib = async (name: string) => {
    setError("");
    const inLib = lib.includes(name);
    const dbGameId = gameIdsByTitle[name.toLowerCase()];

    if (user && dbGameId) {
      const { error: dbErr } = inLib
        ? await gamesService.removeFromLibrary(dbGameId, user.id)
        : await gamesService.addToLibrary(dbGameId, user.id);
      if (dbErr && !dbErr.message?.includes("duplicate")) {
        setError(dbErr.message || "Could not update library.");
        return;
      }
    } else if (!inLib && !user) {
      // Prompt guest if they want cloud sync, while keeping local catalogue toggle working
      openAuth?.();
    }

    const updated = inLib ? lib.filter((x) => x !== name) : [...lib, name];
    setLib(updated);
    try {
      localStorage.setItem("ccc-library", JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
  };

  const list = gamesList.filter(
    (g) =>
      (cat === "All" ||
        g.category === cat ||
        (cat === "Mobile" && g.platforms.includes("Mobile"))) &&
      `${g.name} ${g.genre} ${g.publisher}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className="page wrap">
      <PageHead
        index="02"
        kicker="Discover"
        title="Every game,"
        accent="one catalogue"
        lead="International hits and games made in Ethiopia. Filter by what you like and what you play on."
      />
      <div className="toolbar">
        <label className="field field--search">
          <Icon name="search" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search games or publishers"
            aria-label="Search games"
          />
        </label>
        <Chips items={CATS} value={cat} onChange={setCat} label="Category" />
      </div>
      {error && <p className="error">{error}</p>}
      <div className="games-grid">
        {list.map((g) => {
          const on = lib.includes(g.name);
          return (
            <Spot as="article" key={g.name} className="gtile">
              <div className="gtile__img">
                <img src={g.image} alt="" loading="lazy" />
                <span className="gtile__cat mono">{g.category}</span>
              </div>
              <div className="gtile__body">
                <div className="gtile__top">
                  <h3>{g.name}</h3>
                  <span className="gtile__rating">
                    <Icon name="star" size={14} /> {g.rating.toFixed(1)}
                  </span>
                </div>
                <p className="muted">
                  {g.genre} · {g.publisher}
                </p>
                <div className="gtile__plat">
                  {g.platforms.map((p) => (
                    <span key={p}>{p}</span>
                  ))}
                </div>
                <div className="gtile__foot">
                  <span>
                    <i className="dot" /> {g.players} playing now
                  </span>
                  <button
                    className={`btn btn--sm ${on ? "btn--ghost" : "btn--lime"}`}
                    onClick={() => toggleLib(g.name)}
                  >
                    {on ? (
                      <>
                        <Icon name="check" size={15} /> In library
                      </>
                    ) : (
                      <>
                        <Icon name="plus" size={15} /> Add game
                      </>
                    )}
                  </button>
                </div>
              </div>
            </Spot>
          );
        })}
        {list.length === 0 && (
          <p className="empty">
            No games match “{q}” in {cat}.
          </p>
        )}
      </div>
    </div>
  );
}

export default Games;
