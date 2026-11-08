import { useState } from "react";
import { Icon } from "./Icon";
import { paymentService } from "../../lib/../services/payment";
import { useAuth } from "../../hooks/useAuth";

export interface PaymentButtonProps {
  item: string;
  price?: number;
}

export function PaymentButton({ item, price = 350 }: PaymentButtonProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const handlePurchase = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { redirectUrl } = await paymentService.initiateOrder({
        userId: user?.id,
        itemTitle: item,
        itemType: "game",
        amount: price,
        currency: "ETB",
      });
      window.open(redirectUrl, "_blank", "noopener,noreferrer");
    } catch {
      window.open(paymentService.getBotUrl(), "_blank", "noopener,noreferrer");
    } finally {
      setLoading(false);
    }
  };

  return (
    <a
      className="telegram-purchase"
      href={paymentService.getBotUrl()}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handlePurchase}
      aria-label={`Buy ${item} through the CCC Arena partner payment bot on Telegram`}
      style={{ opacity: loading ? 0.7 : 1 }}
    >
      <Icon name="telegram" size={15} />
      {loading ? "Connecting..." : "Buy now"}
    </a>
  );
}
