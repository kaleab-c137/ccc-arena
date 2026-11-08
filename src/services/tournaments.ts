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
          venue: "Millennium Hall, Addis Ababa",
          is_online: t.title.includes("Open"),
          registration_deadline: new Date(Date.now() + 86400000 * 3).toISOString(),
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

  async registerTeam(tournamentId: string, teamName: string, captainId: string) {
    try {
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
};
