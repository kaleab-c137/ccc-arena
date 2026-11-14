import { useState } from "react";
import { GAMES } from "../data";
import { Chips, Icon, PageHead, Spot } from "../components/ui";

const CATS = ["All", "Competitive", "Indie ET", "Strategy", "Mobile", "RPG"] as const;

export function Games() {
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const [q, setQ] = useState("");
  const [lib, setLib] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("ccc-library") || "[]");
    } catch {
      return [];
    }
  });

  const toggleLib = (name: string) => {
    const updated = lib.includes(name) ? lib.filter((x) => x !== name) : [...lib, name];
    setLib(updated);
    try {
      localStorage.setItem("ccc-library", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const list = GAMES.filter(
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

