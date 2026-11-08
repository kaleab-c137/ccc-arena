import { supabase } from "../lib/supabase";
import { lfgSessions as mockSessions } from "../lib/mockData";

export interface LfgSessionItem {
  id?: string;
  title: string;
  game: string;
  squad: string;
  squadCount: number;
  requirement: string;
  host: string;
  color: string;
  mode: string;
  gameImage: string;
}

export const lfgService = {
  async getSessions(): Promise<LfgSessionItem[]> {
    try {
      const { data, error } = await supabase
        .from("lfg_sessions")
        .select(`
          *,
          games (
            title,
            cover_image
          ),
          profiles:host_id (
            username,
            avatar_color
          )
        `)
        .eq("status", "open")
        .order("created_at", { ascending: false });

      if (error || !data || data.length === 0) {
        return mockSessions;
      }

      return data.map((s: any) => ({
        id: s.id,
        title: s.title,
        game: s.games?.title || "Competitive Gaming",
        squad: `${s.current_squad_size} / ${s.max_squad_size}`,
        squadCount: s.current_squad_size,
        requirement: s.rank_requirement || "Any rank",
        host: s.profiles?.username || "ArenaPlayer",
        color: s.profiles?.avatar_color || "#ad82ff",
        mode: s.mode || "Ranked",
        gameImage: s.games?.cover_image || mockSessions[0].gameImage,
      }));
    } catch {
      return mockSessions;
    }
  },

  async createSession(payload: {
    host_id: string;
    title: string;
    game_id?: string;
    max_squad_size: number;
    mode: string;
    rank_requirement: string;
  }) {
    const { data, error } = await supabase.from("lfg_sessions").insert({
      host_id: payload.host_id,
      title: payload.title,
      game_id: payload.game_id || null,
      max_squad_size: payload.max_squad_size,
      mode: payload.mode,
      rank_requirement: payload.rank_requirement,
    });
    return { data, error };
  },

  async joinSession(sessionId: string, userId: string) {
    const { data, error } = await supabase.from("lfg_participants").insert({
      session_id: sessionId,
      user_id: userId,
      role: "member",
    });
    return { data, error };
  },

  async leaveSession(sessionId: string, userId: string) {
    const { data, error } = await supabase
      .from("lfg_participants")
      .delete()
      .match({ session_id: sessionId, user_id: userId });
    return { data, error };
  },
};

