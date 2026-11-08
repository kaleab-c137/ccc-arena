import { supabase } from "../lib/supabase";
import { games as mockGames, discoveryGames as mockDiscoveryGames } from "../lib/mockData";
import type { Game } from "../types";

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

  async submitGame(payload: {
    title: string;
    genre: string;
    description: string;
    cover_image: string;
    platforms: string[];
    is_ethiopian_spotlight?: boolean;
    price_etb?: number;
  }) {
    const slug = payload.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const { data, error } = await supabase.from("games").insert({
      title: payload.title,
      slug,
      genre: payload.genre,
      description: payload.description,
      cover_image: payload.cover_image,
      platforms: payload.platforms,
      is_ethiopian_spotlight: payload.is_ethiopian_spotlight ?? false,
      price_etb: payload.price_etb ?? 0,
      status: "pending_review",
    });
    return { data, error };
  },
};

