import { supabase } from "../lib/supabase";
import { lfgSessions as mockSessions } from "../lib/mockData";

export interface LfgSessionItem {
  id: string;
  hostId?: string;
  gameId?: string | null;
  title: string;
  game: string;
  squad: string;
  squadCount: number;
  maxSquadSize: number;
  requirement: string;
  host: string;
  color: string;
  mode: string;
  hasMic: boolean;
  gameImage: string;
  isLiveRecord: boolean;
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
        .in("status", ["open", "full"])
        .order("created_at", { ascending: false });

      if (error || !data || data.length === 0) {
        return mockSessions.map((s, idx) => ({
          id: `mock-lfg-${idx + 1}`,
          title: s.title,
          game: s.game,
          squad: s.squad,
          squadCount: s.squadCount,
          maxSquadSize: parseInt(s.squad.split("/")[1]) || 5,
          requirement: s.requirement,
          host: s.host,
          color: s.color,
          mode: s.mode,
          hasMic: true,
          gameImage: s.gameImage,
          isLiveRecord: false,
        }));
      }

      return data.map((s: any) => ({
        id: s.id,
        hostId: s.host_id,
        gameId: s.game_id,
        title: s.title,
        game: s.games?.title || "Competitive Gaming",
        squad: `${s.current_squad_size} / ${s.max_squad_size}`,
        squadCount: s.current_squad_size,
        maxSquadSize: s.max_squad_size,
        requirement: s.rank_requirement || "Any rank",
        host: s.profiles?.username || "ArenaPlayer",
        color: s.profiles?.avatar_color || "#ad82ff",
        mode: s.mode || "Ranked",
        hasMic: s.has_mic ?? true,
        gameImage: s.games?.cover_image || mockSessions[0].gameImage,
        isLiveRecord: true,
      }));
    } catch {
      return mockSessions.map((s, idx) => ({
        id: `mock-lfg-${idx + 1}`,
        title: s.title,
        game: s.game,
        squad: s.squad,
        squadCount: s.squadCount,
        maxSquadSize: parseInt(s.squad.split("/")[1]) || 5,
        requirement: s.requirement,
        host: s.host,
        color: s.color,
        mode: s.mode,
        hasMic: true,
        gameImage: s.gameImage,
        isLiveRecord: false,
      }));
    }
  },

  async getUserJoinedSessionIds(userId: string): Promise<string[]> {
    try {
      const { data, error } = await supabase
        .from("lfg_participants")
        .select("session_id")
        .eq("user_id", userId);
      if (error || !data) return [];
      return data.map((r) => r.session_id);
    } catch {
      return [];
    }
  },

  async createSession(payload: {
    host_id: string;
    title: string;
    game_id?: string | null;
    max_squad_size: number;
    mode: string;
    rank_requirement: string;
    has_mic?: boolean;
  }) {
    const { data, error } = await supabase
      .from("lfg_sessions")
      .insert({
        host_id: payload.host_id,
        title: payload.title,
        game_id: payload.game_id || null,
        max_squad_size: payload.max_squad_size,
        current_squad_size: 1,
        mode: payload.mode,
        rank_requirement: payload.rank_requirement,
        has_mic: payload.has_mic ?? true,
      })
      .select("id")
      .single();

    if (!error && data?.id) {
      await supabase.from("lfg_participants").insert({
        session_id: data.id,
        user_id: payload.host_id,
        role: "host",
      });
    }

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

  async closeSession(sessionId: string, hostId: string) {
    const { data, error } = await supabase
      .from("lfg_sessions")
      .delete()
      .match({ id: sessionId, host_id: hostId });
    return { data, error };
  },

  subscribeToSessions(onChange: () => void) {
    const channel = supabase
      .channel("lfg_live_updates")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "lfg_sessions" },
        () => onChange(),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },
};
