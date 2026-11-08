import { supabase } from "../lib/supabase";

export interface MessageItem {
  id: string;
  sender_id: string;
  message_text: string;
  message_type: "text" | "game_invite" | "media";
  created_at: string;
  timeLabel: string;
  isMine: boolean;
}

export interface ConversationItem {
  id: string;
  title: string;
  last_message_text: string | null;
  last_message_at: string;
  unread_count: number;
  partner_name?: string;
  partner_initials?: string;
  partner_color?: string;
}

export const messagingService = {
  async getConversations(userId: string): Promise<ConversationItem[]> {
    try {
      const { data, error } = await supabase
        .from("conversation_members")
        .select(`
          conversation_id,
          unread_count,
          conversations (
            id,
            title,
            last_message_text,
            last_message_at
          )
        `)
        .eq("user_id", userId);

      if (error || !data || data.length === 0) {
        return [];
      }

      return data.map((item: any) => {
        const conv = item.conversations;
        return {
          id: conv?.id || item.conversation_id,
          title: conv?.title || "Direct Chat",
          last_message_text: conv?.last_message_text || "No messages yet",
          last_message_at: conv?.last_message_at || new Date().toISOString(),
          unread_count: item.unread_count || 0,
          partner_name: conv?.title || "Player",
          partner_initials: (conv?.title || "PL").slice(0, 2).toUpperCase(),
          partner_color: "#ad82ff",
        };
      });
    } catch {
      return [];
    }
  },

  async startConversation(userId: string, targetUserId: string, title?: string): Promise<string | null> {
    try {
      // 1. Create conversation row
      const { data: conv, error: convErr } = await supabase
        .from("conversations")
        .insert({
          is_group: false,
          title: title || "Direct Chat",
        })
        .select("id")
        .single();

      if (convErr || !conv) return null;

      // 2. Add both members
      await supabase.from("conversation_members").insert([
        { conversation_id: conv.id, user_id: userId },
        { conversation_id: conv.id, user_id: targetUserId },
      ]);

      return conv.id;
    } catch {
      return null;
    }
  },

  async getMessages(conversationId: string, currentUserId: string): Promise<MessageItem[]> {
    try {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });

      if (error || !data) {
        return [];
      }

      return data.map((m) => {
        const d = new Date(m.created_at);
        const timeLabel = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
        return {
          id: m.id,
          sender_id: m.sender_id,
          message_text: m.message_text,
          message_type: m.message_type,
          created_at: m.created_at,
          timeLabel,
          isMine: m.sender_id === currentUserId,
        };
      });
    } catch {
      return [];
    }
  },

  async sendMessage(payload: {
    conversation_id: string;
    sender_id: string;
    message_text: string;
    message_type?: "text" | "game_invite" | "media";
  }) {
    const { data, error } = await supabase.from("messages").insert({
      conversation_id: payload.conversation_id,
      sender_id: payload.sender_id,
      message_text: payload.message_text,
      message_type: payload.message_type || "text",
    });
    return { data, error };
  },

  subscribeToConversation(
    conversationId: string,
    onMessage: (message: any) => void
  ) {
    const channel = supabase
      .channel(`chat_${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          onMessage(payload.new);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },
};
