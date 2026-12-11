import { supabase } from "../lib/supabase";
import { tournaments as mockTournaments } from "../lib/mockData";
import type { Tournament } from "../types";

export interface TournamentDetail extends Tournament {
  id: string;
  max_teams: number;
  registered_teams: number;
  status: "registration_open" | "active" | "completed";
  venue: string;
  is_online: boolean;
  registration_deadline: string;
  isLiveRecord?: boolean;
}

export interface UserRegistrationRecord {
  tournament_id: string;
  team_name: string;
  status: "registered" | "confirmed" | "cancelled";
  registered_at: string;
  tournament_title?: string;
}

export const tournamentsService = {
  async getTournaments(): Promise<TournamentDetail[]> {
    try {
      const { data, error } = await supabase
        .from("tournaments")
        .select("*")
        .order("start_date", { ascending: true });

      if (error || !data || data.length === 0) {
        return mockTournaments.map((t, idx) => ({
          ...t,
          id: `mock-tourney-${idx}`,
          max_teams: parseInt(t.teams.split("/")[1]) || 32,
          registered_teams: parseInt(t.teams.split("/")[0]) || 0,
          status: "registration_open",
          venue: t.title.includes("Open") ? "Online" : "Millennium Hall, Addis Ababa",
          is_online: t.title.includes("Open"),
          registration_deadline: new Date(Date.now() + 86400000 * 3).toISOString(),
          isLiveRecord: false,
        }));
      }

      return data.map((t) => {
        const d = new Date(t.start_date);
        const monthNames = [
          "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
          "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
        ];
        const formattedDate = `${monthNames[d.getMonth()]} ${String(d.getDate()).padStart(2, "0")}`;

        return {
          id: t.id,
          title: t.title,
          game: t.game_title,
          date: formattedDate,
          prize: t.prize_pool,
          teams: `${t.registered_teams} / ${t.max_teams}`,
          image: t.banner_image,
          max_teams: t.max_teams,
          registered_teams: t.registered_teams,
          status: t.status,
          venue: t.venue,
          is_online: t.is_online,
          registration_deadline: t.registration_deadline,
          isLiveRecord: true,
        };
      });
    } catch {
      return mockTournaments.map((t, idx) => ({
        ...t,
        id: `mock-tourney-${idx}`,
        max_teams: 32,
        registered_teams: 28,
        status: "registration_open",
        venue: "Millennium Hall, Addis Ababa",
        is_online: false,
        registration_deadline: new Date().toISOString(),
        isLiveRecord: false,
      }));
    }
  },

  async getUserRegistrations(captainId: string): Promise<string[]> {
    try {
      const { data, error } = await supabase
        .from("tournament_registrations")
        .select("tournament_id")
        .eq("captain_id", captainId)
        .neq("status", "cancelled");

      if (error || !data) return [];
      return data.map((r) => r.tournament_id);
    } catch {
      return [];
    }
  },

  async getUserRegistrationDetails(captainId: string): Promise<UserRegistrationRecord[]> {
    try {
      const { data, error } = await supabase
        .from("tournament_registrations")
        .select("tournament_id, team_name, status, registered_at, tournaments(title)")
        .eq("captain_id", captainId)
        .order("registered_at", { ascending: false });

      if (error || !data) return [];
      return data.map((r: any) => ({
        tournament_id: r.tournament_id,
        team_name: r.team_name,
        status: r.status,
        registered_at: r.registered_at,
        tournament_title: r.tournaments?.title,
      }));
    } catch {
      return [];
    }
  },

  async registerTeam(tournamentId: string, teamName: string, captainId: string) {
    try {
      // Check if an existing registration (e.g. cancelled) exists for (tournament_id, captain_id)
      const { data: existing } = await supabase
        .from("tournament_registrations")
        .select("id")
        .match({ tournament_id: tournamentId, captain_id: captainId })
        .maybeSingle();

      if (existing?.id) {
        const { data, error } = await supabase
          .from("tournament_registrations")
          .update({ team_name: teamName, status: "registered" })
          .eq("id", existing.id)
          .select()
          .single();
        return { data, error };
      }

      const { data, error } = await supabase
        .from("tournament_registrations")
        .insert({
          tournament_id: tournamentId,
          team_name: teamName,
          captain_id: captainId,
          status: "registered",
        })
        .select()
        .single();

      return { data, error };
    } catch (err: any) {
      return { data: null, error: err };
    }
  },

  async cancelRegistration(tournamentId: string, captainId: string) {
    try {
      const { data, error } = await supabase
        .from("tournament_registrations")
        .update({ status: "cancelled" })
        .match({ tournament_id: tournamentId, captain_id: captainId });

      return { data, error };
    } catch (err: any) {
      return { data: null, error: err };
    }
  },

  async createTournament(payload: {
    created_by: string;
    title: string;
    game_title: string;
    prize_pool: string;
    max_teams: number;
    venue: string;
    is_online: boolean;
    start_date: string;
    banner_image: string;
  }) {
    const slug = `${payload.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
    const prizeNum = parseInt(payload.prize_pool.replace(/[^0-9]/g, ""), 10) || 0;
    const { data, error } = await supabase
      .from("tournaments")
      .insert({
        created_by: payload.created_by,
        title: payload.title,
        slug,
        game_title: payload.game_title,
        banner_image: payload.banner_image,
        prize_pool: payload.prize_pool,
        prize_amount_etb: prizeNum,
        max_teams: payload.max_teams,
        registered_teams: 0,
        start_date: payload.start_date,
        registration_deadline: payload.start_date,
        venue: payload.venue,
        is_online: payload.is_online,
        status: "registration_open",
      })
      .select("*")
      .single();
    return { data, error };
  },

  subscribeToTournaments(onChange: () => void) {
    const channel = supabase
      .channel("tournaments_live_updates")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tournaments" },
        () => onChange(),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },
};
