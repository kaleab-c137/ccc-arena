import { supabase } from "../lib/supabase";
import { games as mockGames, discoveryGames as mockDiscoveryGames } from "../lib/mockData";
import type { Game } from "../types";

export interface DeveloperGameItem {
  id: string;
  title: string;
  genre: string;
  description: string;
  status: "draft" | "pending_review" | "published";
  created_at: string;
}

export const gamesService = {
  async getFeaturedGames(): Promise<Game[]> {
    try {
      const { data, error } = await supabase
        .from("games")
        .select("*")
        .eq("status", "published")
        .eq("is_featured", true)
        .order("popularity_score", { ascending: false })
        .limit(4);

      if (error || !data || data.length === 0) {
        return mockGames;
      }

      return data.map((g) => ({
        title: g.title,
        genre: g.genre,
        players: g.player_count_label,
        image: g.cover_image,
        accent: g.accent_color,
      }));
    } catch {
      return mockGames;
    }
  },

  async getAllGames(): Promise<Game[]> {
    try {
      const { data, error } = await supabase
        .from("games")
        .select("*")
        .eq("status", "published")
        .order("popularity_score", { ascending: false });

      if (error || !data || data.length === 0) {
        return mockDiscoveryGames;
      }

      return data.map((g) => ({
        title: g.title,
        genre: g.genre,
        players: g.player_count_label,
        image: g.cover_image,
        accent: g.accent_color,
      }));
    } catch {
      return mockDiscoveryGames;
    }
  },

  async getPublishedGameIdsByTitle(): Promise<Record<string, string>> {
    try {
      const { data, error } = await supabase
        .from("games")
        .select("id, title")
        .eq("status", "published");
      if (error || !data) return {};
      const map: Record<string, string> = {};
      for (const g of data) {
        map[g.title.toLowerCase()] = g.id;
      }
      return map;
    } catch {
      return {};
    }
  },

  async getUserLibraryTitles(userId: string): Promise<string[]> {
    try {
      const { data, error } = await supabase
        .from("user_library")
        .select("game_id, games(title)")
        .eq("user_id", userId);
      if (error || !data) return [];
      return data
        .map((row: any) => row.games?.title)
        .filter((t): t is string => Boolean(t));
    } catch {
      return [];
    }
  },

  async addToLibrary(gameId: string, userId: string) {
    try {
      const { data, error } = await supabase.from("user_library").insert({
        user_id: userId,
        game_id: gameId,
      });
      return { data, error };
    } catch (err: any) {
      return { data: null, error: err };
    }
  },

  async removeFromLibrary(gameId: string, userId: string) {
    try {
      const { data, error } = await supabase
        .from("user_library")
        .delete()
        .match({ user_id: userId, game_id: gameId });
      return { data, error };
    } catch (err: any) {
      return { data: null, error: err };
    }
  },

  async getDeveloperGames(developerId: string): Promise<DeveloperGameItem[]> {
    try {
      const { data, error } = await supabase
        .from("games")
        .select("id, title, genre, description, status, created_at")
        .eq("developer_id", developerId)
        .order("created_at", { ascending: false });
      if (error || !data) return [];
      return data;
    } catch {
      return [];
    }
  },

  async submitGame(payload: {
    developer_id?: string;
    title: string;
    genre: string;
    description: string;
    cover_image: string;
    platforms: string[];
    is_ethiopian_spotlight?: boolean;
    price_etb?: number;
  }) {
    const baseSlug = payload.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "indie-game";
    const slug = `${baseSlug}-${Date.now().toString(36)}`;
    const { data, error } = await supabase
      .from("games")
      .insert({
        developer_id: payload.developer_id ?? null,
        title: payload.title,
        slug,
        genre: payload.genre,
        description: payload.description || `${payload.title} submitted via Developer Hub.`,
        cover_image: payload.cover_image,
        platforms: payload.platforms,
        is_ethiopian_spotlight: payload.is_ethiopian_spotlight ?? false,
        price_etb: payload.price_etb ?? 0,
        status: "pending_review",
      })
      .select("id, title, genre, description, status, created_at")
      .single();
    return { data, error };
  },
};
