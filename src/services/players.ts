import { supabase } from "../lib/supabase";
import { players as mockPlayers } from "../lib/mockData";
import type { Player } from "../types";

export const playersService = {
  async getPlayers(): Promise<Player[]> {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("level", { ascending: false })
        .limit(20);

      if (error || !data || data.length === 0) {
        return mockPlayers;
      }

      return data.map((p) => ({
        name: p.username,
        game: p.currently_playing || `${p.gaming_platforms?.[0] || "PC"} Player`,
        match: 90 + (p.level % 10),
        color: p.avatar_color || "#8b5cf6",
        initials: (p.display_name || p.username).slice(0, 2).toUpperCase(),
        online: p.is_online,
      }));
    } catch {
      return mockPlayers;
    }
  },

  async sendFriendRequest(requesterId: string, addresseeId: string) {
    const { data, error } = await supabase.from("friendships").insert({
      requester_id: requesterId,
      addressee_id: addresseeId,
      status: "pending",
    });
    return { data, error };
  },

  async respondFriendRequest(friendshipId: string, accept: boolean) {
    const { data, error } = await supabase
      .from("friendships")
      .update({ status: accept ? "accepted" : "rejected" })
      .eq("id", friendshipId);
    return { data, error };
  },
};

