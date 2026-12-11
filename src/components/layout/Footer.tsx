import { ROUTES, type Route } from "../../data";
import { Icon } from "../ui";

export function Footer({ onNavigate }: { onNavigate: (r: Route) => void }) {
  return (
    <footer className="foot">
      <div className="wrap">
        <button className="foot__big" onClick={() => onNavigate("lfg")}>
          <span>Ready</span>
          <em className="serif">up?</em>
          <Icon name="arrowUp" size={64} />
        </button>
        <div className="foot__row">
          <nav aria-label="Footer">
            {ROUTES.slice(1).map((r) => (
              <button key={r.id} onClick={() => onNavigate(r.id)}>
                {r.label}
              </button>
            ))}
          </nav>
          <div className="foot__meta">
            <span>CCC Arena · Addis Ababa, Bole</span>
            <span>Made for Ethiopia’s players</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
