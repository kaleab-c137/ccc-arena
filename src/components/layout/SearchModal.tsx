import { useEffect, useState } from "react";
import { ROUTES, type Route } from "../../data";
import { Icon } from "../ui";

const num = (id: Route) => String(ROUTES.findIndex((r) => r.id === id) + 1).padStart(2, "0");

export function SearchModal({
  close,
  go,
}: {
  close: () => void;
  go: (r: Route) => void;
}) {
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);

  const list = ROUTES.filter((r) =>
    `${r.label} ${r.blurb}`.toLowerCase().includes(q.toLowerCase()),
  );

  useEffect(() => setI(0), [q]);

  return (
    <div className="modal modal--top" role="dialog" aria-modal="true" aria-label="Search CCC Arena">
      <button className="modal__scrim" aria-label="Close search" onClick={close} />
      <div className="palette">
        <label className="palette__in">
          <Icon name="search" size={20} />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search pages, games, people"
            aria-label="Search"
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setI(Math.min(list.length - 1, i + 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setI(Math.max(0, i - 1));
              }
              if (e.key === "Enter" && list[i]) {
                go(list[i].id);
              }
            }}
          />
          <kbd>Esc</kbd>
        </label>
        <div className="palette__list">
          {list.map((r, j) => (
            <button
              key={r.id}
              className={j === i ? "is-on" : ""}
              onMouseEnter={() => setI(j)}
              onClick={() => go(r.id)}
            >
              <span className="mono">{num(r.id)}</span>
              <span>
                <b>{r.label}</b>
                <small>{r.blurb}</small>
              </span>
              <Icon name="arrow" />
            </button>
          ))}
          {list.length === 0 && <p className="empty">Nothing called “{q}”.</p>}
        </div>
      </div>
    </div>
  );
}

