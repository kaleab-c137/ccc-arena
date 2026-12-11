import { supabase } from "../lib/supabase";

export interface ReviewItem {
  id: string;
  itemType: "report" | "game";
  kind: string;
  title: string;
  status: "Pending" | "Approved" | "Rejected";
  targetId: string;
  targetType: string;
}

export const adminService = {
  async getPublicHomeStats() {
    try {
      const [usersRes, lfgRes, tourneysRes] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("lfg_sessions").select("id", { count: "exact", head: true }).eq("status", "open"),
        supabase.from("tournaments").select("id", { count: "exact", head: true }),
      ]);

      return {
        totalUsers: usersRes.count ?? 0,
        openLobbies: lfgRes.count ?? 0,
        tournaments: tourneysRes.count ?? 0,
        hasLiveData: !usersRes.error && !lfgRes.error && !tourneysRes.error,
      };
    } catch {
      return {
        totalUsers: 0,
        openLobbies: 0,
        tournaments: 0,
        hasLiveData: false,
      };
    }
  },

  async getPlatformStats() {
    try {
      const [usersRes, gamesRes, tourneysRes, reportsRes] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("games").select("id", { count: "exact", head: true }).eq("status", "published"),
        supabase.from("tournaments").select("id", { count: "exact", head: true }),
        supabase.from("reports").select("id", { count: "exact", head: true }).in("status", ["open", "under_review"]),
      ]);

      return {
        totalUsers: usersRes.count ?? 0,
        activeGames: gamesRes.count ?? 0,
        tournaments: tourneysRes.count ?? 0,
        openReports: reportsRes.count ?? 0,
      };
    } catch {
      return {
        totalUsers: 0,
        activeGames: 0,
        tournaments: 0,
        openReports: 0,
      };
    }
  },

  async getReviewQueue(): Promise<{ items: ReviewItem[]; error: string | null }> {
    try {
      const [reportsRes, pendingGamesRes] = await Promise.all([
        supabase.from("reports").select("*").order("created_at", { ascending: false }),
        supabase
          .from("games")
          .select("id, title, genre, status")
          .eq("status", "pending_review")
          .order("created_at", { ascending: false }),
      ]);

      if (reportsRes.error && pendingGamesRes.error) {
        return { items: [], error: reportsRes.error.message };
      }

      const reportItems: ReviewItem[] = (reportsRes.data ?? []).map((r) => ({
        id: r.id,
        itemType: "report",
        kind: `${r.target_type} report`,
        title: r.target_title ? `${r.target_title}: ${r.reason}` : r.reason || "Reported content",
        status:
          r.status === "open" || r.status === "under_review"
            ? "Pending"
            : r.status === "resolved"
              ? "Approved"
              : "Rejected",
        targetId: r.target_id,
        targetType: r.target_type,
      }));

      const gameItems: ReviewItem[] = (pendingGamesRes.data ?? []).map((g) => ({
        id: g.id,
        itemType: "game",
        kind: "Game submission",
        title: `${g.title} (${g.genre})`,
        status: "Pending",
        targetId: g.id,
        targetType: "game",
      }));

      return { items: [...gameItems, ...reportItems], error: null };
    } catch (err: any) {
      return { items: [], error: err?.message || "Unable to load review queue" };
    }
  },

  async getReports() {
    const { data, error } = await supabase
      .from("reports")
      .select("*")
      .order("created_at", { ascending: false });
    return { data, error };
  },

  async submitReport(payload: {
    reporter_id: string;
    target_type: "user" | "game" | "community" | "message" | "tournament";
    target_id: string;
    target_title?: string;
    category: string;
    reason: string;
  }) {
    const { data, error } = await supabase.from("reports").insert({
      reporter_id: payload.reporter_id,
      target_type: payload.target_type,
      target_id: payload.target_id,
      target_title: payload.target_title ?? null,
      category: payload.category,
      reason: payload.reason,
      status: "open",
    });
    return { data, error };
  },

  async updateReportStatus(
    reportId: string,
    status: "under_review" | "resolved" | "dismissed",
    moderatorId?: string,
    targetId?: string,
    targetType?: string,
  ) {
    const { data, error } = await supabase.from("reports").update({ status }).eq("id", reportId);
    if (!error && moderatorId && targetId && targetType) {
      await supabase.from("moderation_actions").insert({
        report_id: reportId,
        moderator_id: moderatorId,
        target_id: targetId,
        target_type: targetType,
        action_type: status === "resolved" ? "approve" : "warning",
        reason: `Report marked ${status}`,
      });
    }
    return { data, error };
  },

  async reviewGameSubmission(gameId: string, approve: boolean, moderatorId?: string) {
    const { data, error } = await supabase
      .from("games")
      .update({ status: approve ? "published" : "draft" })
      .eq("id", gameId);

    if (!error && moderatorId) {
      await supabase.from("moderation_actions").insert({
        moderator_id: moderatorId,
        target_id: gameId,
        target_type: "game",
        action_type: approve ? "approve" : "delete_content",
        reason: approve ? "Approved in Admin Console" : "Returned to draft in Admin Console",
      });
    }
    return { data, error };
  },
};
