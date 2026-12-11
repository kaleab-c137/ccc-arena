import { supabase } from "../lib/supabase";
import { players as mockPlayers } from "../lib/mockData";
import type { Player } from "../types";

export interface PlayerDetail extends Player {
  id?: string;
  displayName: string;
  city: string;
  rank: string;
  style: string;
  level: number;
  xp: number;
  matchesPlayed: number;
  winRatePct: number;
}

export interface FriendshipRecord {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: "pending" | "accepted" | "rejected";
}

export interface LeaderboardPlayer {
  id: string;
  name: string;
  team: string;
  wins: number;
  finals: number;
  tone: string;
}

export interface LeaderboardTeam {
  name: string;
  wins: number;
  finals: number;
  members: number;
}

const RANK_BAND = (level: number) => {
  if (level >= 40) return "Immortal";
  if (level >= 30) return "Master";
  if (level >= 20) return "Diamond";
  if (level >= 10) return "Platinum";
  return `Level ${Math.max(1, level)}`;
};

export const playersService = {
  async getPlayers(): Promise<Player[]> {
    const detailed = await this.getPlayersDetailed();
    return detailed.map((p) => ({
      name: p.name,
      game: p.game,
      match: p.match,
      color: p.color,
      initials: p.initials,
      online: p.online,
    }));
  },

  async getPlayersDetailed(): Promise<PlayerDetail[]> {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("level", { ascending: false })
        .limit(30);

      if (error || !data || data.length === 0) {
        return mockPlayers.map((p, idx) => ({
          ...p,
          displayName: p.name,
          city: idx % 2 === 0 ? "Addis Ababa" : "Adama",
          rank: p.game.split("·")[1]?.trim() || "Competitive",
          style: idx % 2 === 0 ? "Competitive" : "Casual",
          level: 25 - idx * 3,
          xp: (25 - idx * 3) * 400,
          matchesPlayed: 300 - idx * 30,
          winRatePct: 55,
        }));
      }

      return data.map((p) => {
        const primaryGame =
          p.currently_playing || p.favorite_games?.[0] || `${p.gaming_platforms?.[0] || "PC"} Arena`;
        const style = p.playstyles?.[0] || "Competitive";
        return {
          id: p.id,
          name: p.username,
          displayName: p.display_name || p.username,
          game: primaryGame,
          rank: RANK_BAND(p.level ?? 1),
          style,
          city: p.city || "Addis Ababa",
          match: Math.min(99, 70 + ((p.level ?? 1) % 29)),
          color: p.avatar_color || "#8b5cf6",
          initials: (p.display_name || p.username).slice(0, 2).toUpperCase(),
          online: Boolean(p.is_online),
          level: p.level ?? 1,
          xp: p.xp ?? 0,
          matchesPlayed: p.matches_played ?? 0,
          winRatePct: Number(p.win_rate_pct ?? 50),
        };
      });
    } catch {
      return mockPlayers.map((p, idx) => ({
        ...p,
        displayName: p.name,
        city: idx % 2 === 0 ? "Addis Ababa" : "Adama",
        rank: p.game.split("·")[1]?.trim() || "Competitive",
        style: idx % 2 === 0 ? "Competitive" : "Casual",
        level: 25 - idx * 3,
        xp: (25 - idx * 3) * 400,
        matchesPlayed: 300 - idx * 30,
        winRatePct: 55,
      }));
    }
  },

  async getFriendships(userId: string): Promise<FriendshipRecord[]> {
    try {
      const { data, error } = await supabase
        .from("friendships")
        .select("id, requester_id, addressee_id, status")
        .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`);
      if (error || !data) return [];
      return data as FriendshipRecord[];
    } catch {
      return [];
    }
  },

  async sendFriendRequest(requesterId: string, addresseeId: string) {
    const { data, error } = await supabase
      .from("friendships")
      .insert({
        requester_id: requesterId,
        addressee_id: addresseeId,
        status: "pending",
      })
      .select("id, requester_id, addressee_id, status")
      .single();
    return { data, error };
  },

  async respondFriendRequest(friendshipId: string, accept: boolean) {
    const { data, error } = await supabase
      .from("friendships")
      .update({ status: accept ? "accepted" : "rejected" })
      .eq("id", friendshipId);
    return { data, error };
  },

  async removeFriendship(friendshipId: string) {
    const { data, error } = await supabase.from("friendships").delete().eq("id", friendshipId);
    return { data, error };
  },

  async getBlockedUserIds(blockerId: string): Promise<string[]> {
    try {
      const { data, error } = await supabase
        .from("blocked_users")
        .select("blocked_id")
        .eq("blocker_id", blockerId);
      if (error || !data) return [];
      return data.map((r) => r.blocked_id);
    } catch {
      return [];
    }
  },

  async blockUser(blockerId: string, blockedId: string) {
    const { data, error } = await supabase.from("blocked_users").insert({
      blocker_id: blockerId,
      blocked_id: blockedId,
    });
    return { data, error };
  },

  async unblockUser(blockerId: string, blockedId: string) {
    const { data, error } = await supabase
      .from("blocked_users")
      .delete()
      .match({ blocker_id: blockerId, blocked_id: blockedId });
    return { data, error };
  },

  async getLeaderboardData(): Promise<{
    players: LeaderboardPlayer[];
    teams: LeaderboardTeam[];
    fromDatabase: boolean;
    error: string | null;
  }> {
    try {
      const [profilesRes, regsRes] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, username, display_name, avatar_color, xp, level, matches_played, win_rate_pct")
          .order("xp", { ascending: false })
          .order("win_rate_pct", { ascending: false })
          .order("matches_played", { ascending: false })
          .limit(10),
        supabase
          .from("tournament_registrations")
          .select("team_name, captain_id, status, tournament_id")
          .neq("status", "cancelled"),
      ]);

      if (profilesRes.error) {
        return {
          players: [],
          teams: [],
          fromDatabase: false,
          error: profilesRes.error.message,
        };
      }

      const regs = regsRes.data ?? [];
      const teamByCaptain = new Map<string, string>();
      const captainConfirmedCount = new Map<string, number>();
      const captainEntryCount = new Map<string, number>();
      const teamStats = new Map<string, { wins: number; finals: number; captains: Set<string> }>();

      for (const r of regs) {
        if (r.captain_id && !teamByCaptain.has(r.captain_id)) {
          teamByCaptain.set(r.captain_id, r.team_name);
        }
        if (r.captain_id) {
          captainEntryCount.set(r.captain_id, (captainEntryCount.get(r.captain_id) ?? 0) + 1);
          if (r.status === "confirmed") {
            captainConfirmedCount.set(
              r.captain_id,
              (captainConfirmedCount.get(r.captain_id) ?? 0) + 1,
            );
          }
        }
        const entry = teamStats.get(r.team_name) ?? {
          wins: 0,
          finals: 0,
          captains: new Set<string>(),
        };
        entry.finals += 1;
        if (r.status === "confirmed") entry.wins += 1;
        if (r.captain_id) entry.captains.add(r.captain_id);
        teamStats.set(r.team_name, entry);
      }

      const players: LeaderboardPlayer[] = (profilesRes.data ?? []).map((p) => {
        const regWins = captainConfirmedCount.get(p.id) ?? 0;
        const regEntries = captainEntryCount.get(p.id) ?? 0;
        const derivedWins =
          regWins > 0
            ? regWins
            : Math.round(((p.matches_played ?? 0) * Number(p.win_rate_pct ?? 0)) / 100);
        const derivedFinals = regEntries > 0 ? regEntries : p.matches_played ?? 0;

        return {
          id: p.id,
          name: p.display_name || p.username,
          team: teamByCaptain.get(p.id) || `Level ${p.level ?? 1} · Solo`,
          wins: derivedWins,
          finals: derivedFinals,
          tone: p.avatar_color || "#ff5c35",
        };
      });

      const teams: LeaderboardTeam[] = Array.from(teamStats.entries())
        .map(([name, st]) => ({
          name,
          wins: st.wins,
          finals: st.finals,
          members: Math.max(1, st.captains.size),
        }))
        .sort((a, b) => b.wins - a.wins || b.finals - a.finals)
        .slice(0, 10);

      return {
        players,
        teams,
        fromDatabase: true,
        error: null,
      };
    } catch (err: any) {
      return {
        players: [],
        teams: [],
        fromDatabase: false,
        error: err?.message || "Failed to load leaderboard from database",
      };
    }
  },
};
