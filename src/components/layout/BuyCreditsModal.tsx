import { useState } from "react";
import { TELEGRAM } from "../../data";
import { Icon } from "../ui";

const PACKS = [
  { game: "Valorant", unit: "VP", packs: ["475", "1,000", "2,050"] },
  { game: "PUBG Mobile", unit: "UC", packs: ["325", "660", "1,800"] },
  { game: "EA FC 25", unit: "Points", packs: ["500", "1,050", "2,200"] },
  { game: "Apex Legends", unit: "Coins", packs: ["500", "1,000", "2,150"] },
];

export function BuyCreditsModal({ close }: { close: () => void }) {
  const [g, setG] = useState(0);
  const [p, setP] = useState(1);
  const sel = PACKS[g];

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Buy in-game currency">
      <button className="modal__scrim" aria-label="Close" onClick={close} />
      <div className="modal__panel buy">
        <header>
          <div>
            <span className="mono muted">Partner checkout</span>
            <h2>Buy in-game currency</h2>
          </div>
          <button className="icon-btn" aria-label="Close" onClick={close}>
            <Icon name="close" />
          </button>
        </header>
        <div className="chips">
          {PACKS.map((x, i) => (
            <button
              key={x.game}
              className={i === g ? "is-on" : ""}
              aria-pressed={i === g}
              onClick={() => setG(i)}
            >
              {x.game}
            </button>
          ))}
        </div>
        <div className="buy__packs">
          {sel.packs.map((amount, i) => (
            <button
              key={amount}
              className={`pack ${i === p ? "is-on" : ""}`}
              onClick={() => setP(i)}
            >
              <Icon name="coins" size={22} />
              <b>{amount}</b>
              <small>{sel.unit}</small>
            </button>
          ))}
        </div>
        <p className="buy__note">
          <Icon name="check" size={16} /> Payment and delivery happen in our partner’s Telegram bot.
          CCC Arena never holds your money or a balance.
        </p>
        <a
          className="btn btn--lime btn--lg"
          href={TELEGRAM}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="telegram" /> Pay {sel.packs[p]} {sel.unit} on Telegram
        </a>
      </div>
    </div>
  );
}

