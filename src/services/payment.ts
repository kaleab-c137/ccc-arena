import { supabase } from "../lib/supabase";
import { PAYMENT_BOT_URL } from "../lib/constants";

export interface CreateOrderParams {
  userId?: string | null;
  itemTitle: string;
  itemType: "game" | "tournament_entry" | "battle_pass" | "custom";
  amount: number;
  currency?: string;
  orderRef?: string;
}

export const paymentService = {
  getBotUrl(): string {
    return PAYMENT_BOT_URL;
  },

  createOrderRef(): { orderRef: string; redirectUrl: string } {
    const orderRef = `order_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    return {
      orderRef,
      redirectUrl: `${PAYMENT_BOT_URL}?start=${orderRef}`,
    };
  },

  async initiateOrder(
    params: CreateOrderParams,
  ): Promise<{ redirectUrl: string; orderRef: string }> {
    const orderRef =
      params.orderRef || `order_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    try {
      if (params.userId) {
        await supabase.from("payment_transactions").insert({
          user_id: params.userId,
          item_title: params.itemTitle,
          item_type: params.itemType,
          amount: params.amount,
          currency: params.currency || "ETB",
          telegram_order_ref: orderRef,
          status: "initiated",
        });
      }
    } catch {
      // Non-blocking if table is initializing
    }

    const redirectUrl = `${PAYMENT_BOT_URL}?start=${orderRef}`;
    return { redirectUrl, orderRef };
  },

  async verifyTransaction(orderRef: string) {
    const { data, error } = await supabase
      .from("payment_transactions")
      .select("*")
      .eq("telegram_order_ref", orderRef)
      .single();

    return { data, error };
  },
};
