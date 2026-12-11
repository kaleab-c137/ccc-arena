import { useState } from "react";
import { useAuth } from "../../hooks";
import { paymentService } from "../../services";
import { Icon } from "../ui";

const PACKS = [
  { game: "Valorant", unit: "VP", packs: ["475", "1,000", "2,050"], pricesEtb: [750, 1500, 2950] },
  { game: "PUBG Mobile", unit: "UC", packs: ["325", "660", "1,800"], pricesEtb: [650, 1300, 3400] },
  { game: "EA FC 25", unit: "Points", packs: ["500", "1,050", "2,200"], pricesEtb: [800, 1600, 3200] },
  { game: "Apex Legends", unit: "Coins", packs: ["500", "1,000", "2,150"], pricesEtb: [750, 1450, 3100] },
];

export function BuyCreditsModal({ close }: { close: () => void }) {
  const { user } = useAuth();
  const [g, setG] = useState(0);
  const [p, setP] = useState(1);
  const [busy, setBusy] = useState(false);
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const sel = PACKS[g];

  const handleCheckout = () => {
    setBusy(true);
    const { orderRef: ref, redirectUrl } = paymentService.createOrderRef();
    setOrderRef(ref);
    // Open Telegram synchronously during user gesture to avoid mobile popup blockers
    window.open(redirectUrl, "_blank", "noopener,noreferrer");
    paymentService
      .initiateOrder({
        userId: user?.id,
        itemTitle: `${sel.game} — ${sel.packs[p]} ${sel.unit}`,
        itemType: "custom",
        amount: sel.pricesEtb[p],
        currency: "ETB",
        orderRef: ref,
      })
      .finally(() => setBusy(false));
  };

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
              <small>
                {sel.unit} · {sel.pricesEtb[i].toLocaleString()} ETB
              </small>
            </button>
          ))}
        </div>
        <p className="buy__note">
          <Icon name="check" size={16} /> Payment and delivery happen in our partner’s Telegram bot.
          CCC Arena never holds your money or a balance.
          {orderRef && (
            <>
              {" "}
              Order ref: <code>{orderRef}</code>
            </>
          )}
        </p>
        <button
          className="btn btn--lime btn--lg"
          disabled={busy}
          onClick={handleCheckout}
        >
          <Icon name="telegram" />{" "}
          {busy ? "Creating order..." : `Pay ${sel.packs[p]} ${sel.unit} on Telegram`}
        </button>
      </div>
    </div>
  );
}
