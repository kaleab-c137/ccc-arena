export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          display_name: string;
          avatar_url: string | null;
          avatar_color: string;
          bio: string;
          country: string;
          city: string;
          level: number;
          xp: number;
          role: "player" | "developer" | "admin";
          gaming_platforms: string[];
          favorite_games: string[];
          playstyles: string[];
          languages: string[];
          kd_ratio: number;
          win_rate_pct: number;
          matches_played: number;
          playtime_hours: number;
          is_online: boolean;
          currently_playing: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & {
          id: string;
          username: string;
          display_name: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
      };
      games: {
        Row: {
          id: string;
          title: string;
          slug: string;
          genre: string;
          description: string;
          cover_image: string;
          accent_color: string;
          platforms: string[];
          developer_id: string | null;
          developer_name: string;
          player_count_label: string;
          player_count_num: number;
          popularity_score: number;
          is_ethiopian_spotlight: boolean;
          is_featured: boolean;
          price_etb: number;
          status: "draft" | "pending_review" | "published";
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["games"]["Row"]> & {
          title: string;
          slug: string;
          genre: string;
          description: string;
          cover_image: string;
        };
        Update: Partial<Database["public"]["Tables"]["games"]["Row"]>;
      };
      friendships: {
        Row: {
          id: string;
          requester_id: string;
          addressee_id: string;
          status: "pending" | "accepted" | "rejected";
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["friendships"]["Row"]> & {
          requester_id: string;
          addressee_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["friendships"]["Row"]>;
      };
      lfg_sessions: {
        Row: {
          id: string;
          host_id: string;
          game_id: string | null;
          title: string;
          mode: string;
          region: string;
          platforms: string[];
          rank_requirement: string;
          has_mic: boolean;
          is_eighteen_plus: boolean;
          max_squad_size: number;
          current_squad_size: number;
          status: "open" | "full" | "closed";
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["lfg_sessions"]["Row"]> & {
          host_id: string;
          title: string;
        };
        Update: Partial<Database["public"]["Tables"]["lfg_sessions"]["Row"]>;
      };
      lfg_participants: {
        Row: {
          id: string;
          session_id: string;
          user_id: string;
          role: "host" | "member";
          joined_at: string;
        };
        Insert: {
          session_id: string;
          user_id: string;
          role?: "host" | "member";
        };
        Update: Partial<Database["public"]["Tables"]["lfg_participants"]["Row"]>;
      };
      communities: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string;
          cover_image: string;
          initials: string;
          accent_color: string;
          category: string;
          created_by: string | null;
          member_count: number;
          online_count: number;
          is_private: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["communities"]["Row"]> & {
          name: string;
          slug: string;
          description: string;
          cover_image: string;
          initials: string;
        };
        Update: Partial<Database["public"]["Tables"]["communities"]["Row"]>;
      };
      community_members: {
        Row: {
          id: string;
          community_id: string;
          user_id: string;
          role: "member" | "moderator" | "admin" | "owner";
          joined_at: string;
        };
        Insert: {
          community_id: string;
          user_id: string;
          role?: "member" | "moderator" | "admin" | "owner";
        };
        Update: Partial<Database["public"]["Tables"]["community_members"]["Row"]>;
      };
      tournaments: {
        Row: {
          id: string;
          title: string;
          slug: string;
          game_id: string | null;
          game_title: string;
          description: string | null;
          banner_image: string;
          prize_pool: string;
          prize_amount_etb: number;
          max_teams: number;
          registered_teams: number;
          start_date: string;
          registration_deadline: string;
          venue: string;
          is_online: boolean;
          status: "registration_open" | "active" | "completed";
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["tournaments"]["Row"]> & {
          title: string;
          slug: string;
          game_title: string;
          banner_image: string;
          prize_pool: string;
          start_date: string;
          registration_deadline: string;
        };
        Update: Partial<Database["public"]["Tables"]["tournaments"]["Row"]>;
      };
      tournament_registrations: {
        Row: {
          id: string;
          tournament_id: string;
          team_name: string;
          captain_id: string;
          contact_info: string | null;
          status: "registered" | "confirmed" | "cancelled";
          registered_at: string;
        };
        Insert: {
          tournament_id: string;
          team_name: string;
          captain_id: string;
          contact_info?: string | null;
          status?: "registered" | "confirmed" | "cancelled";
        };
        Update: Partial<Database["public"]["Tables"]["tournament_registrations"]["Row"]>;
      };
      conversations: {
        Row: {
          id: string;
          is_group: boolean;
          title: string | null;
          last_message_text: string | null;
          last_message_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["conversations"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["conversations"]["Row"]>;
      };
      conversation_members: {
        Row: {
          id: string;
          conversation_id: string;
          user_id: string;
          unread_count: number;
          last_read_at: string;
        };
        Insert: {
          conversation_id: string;
          user_id: string;
          unread_count?: number;
          last_read_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["conversation_members"]["Row"]>;
      };
      messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender_id: string;
          message_text: string;
          message_type: "text" | "game_invite" | "media";
          metadata: Json;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          conversation_id: string;
          sender_id: string;
          message_text: string;
          message_type?: "text" | "game_invite" | "media";
          metadata?: Json;
          is_read?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["messages"]["Row"]>;
      };
      payment_transactions: {
        Row: {
          id: string;
          user_id: string | null;
          item_type: "game" | "tournament_entry" | "battle_pass" | "custom";
          item_title: string;
          item_id: string | null;
          amount: number;
          currency: string;
          payment_provider: string;
          telegram_order_ref: string;
          telegram_charge_id: string | null;
          status: "initiated" | "pending_verification" | "completed" | "failed" | "refunded";
          raw_payload: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["payment_transactions"]["Row"]> & {
          item_type: "game" | "tournament_entry" | "battle_pass" | "custom";
          item_title: string;
          amount: number;
          telegram_order_ref: string;
        };
        Update: Partial<Database["public"]["Tables"]["payment_transactions"]["Row"]>;
      };
      reports: {
        Row: {
          id: string;
          reporter_id: string | null;
          target_type: "user" | "game" | "community" | "message" | "tournament";
          target_id: string;
          target_title: string | null;
          category: string;
          reason: string;
          priority: "low" | "medium" | "high";
          status: "open" | "under_review" | "resolved" | "dismissed";
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["reports"]["Row"]> & {
          target_type: "user" | "game" | "community" | "message" | "tournament";
          target_id: string;
          category: string;
          reason: string;
        };
        Update: Partial<Database["public"]["Tables"]["reports"]["Row"]>;
      };
    };
  };
}
