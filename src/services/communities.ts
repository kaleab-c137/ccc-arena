import { supabase } from "../lib/supabase";
import { communitiesData as mockCommunities } from "../lib/mockData";
import type { CommunityItem } from "../types";

export interface CommunityDetail extends CommunityItem {
  id: string;
  memberCount: number;
  onlineCount: number;
  category: string;
  isLiveRecord: boolean;
}

function parseMemberString(label: string): number {
  const clean = label.trim().toUpperCase();
  if (clean.endsWith("K")) {
    return Math.round(parseFloat(clean.slice(0, -1)) * 1000) || 0;
  }
  return parseInt(clean.replace(/[^0-9]/g, ""), 10) || 0;
}

export const communitiesService = {
  async getCommunities(): Promise<CommunityItem[]> {
    const detailed = await this.getCommunitiesDetailed();
    return detailed.map((c) => ({
      name: c.name,
      description: c.description,
      members: c.members,
      image: c.image,
      initials: c.initials,
    }));
  },

  async getCommunitiesDetailed(): Promise<CommunityDetail[]> {
    try {
      const { data, error } = await supabase
        .from("communities")
        .select("*")
        .order("member_count", { ascending: false });

      if (error || !data || data.length === 0) {
        return mockCommunities.map((c, idx) => ({
          ...c,
          id: `mock-comm-${idx}`,
          memberCount: parseMemberString(c.members),
          onlineCount: 100 - idx * 15,
          category: "Community",
          isLiveRecord: false,
        }));
      }

      return data.map((c) => ({
        id: c.id,
        name: c.name,
        description: c.description,
        members:
          c.member_count > 1000 ? `${(c.member_count / 1000).toFixed(1)}K` : `${c.member_count}`,
        memberCount: c.member_count ?? 0,
        onlineCount: c.online_count ?? 0,
        category: c.category || "General",
        image: c.cover_image,
        initials: c.initials,
        isLiveRecord: true,
      }));
    } catch {
      return mockCommunities.map((c, idx) => ({
        ...c,
        id: `mock-comm-${idx}`,
        memberCount: parseMemberString(c.members),
        onlineCount: 100 - idx * 15,
        category: "Community",
        isLiveRecord: false,
      }));
    }
  },

  async getUserCommunityIds(userId: string): Promise<string[]> {
    try {
      const { data, error } = await supabase
        .from("community_members")
        .select("community_id")
        .eq("user_id", userId);
      if (error || !data) return [];
      return data.map((r) => r.community_id);
    } catch {
      return [];
    }
  },

  async joinCommunity(communityId: string, userId: string) {
    const { data, error } = await supabase.from("community_members").insert({
      community_id: communityId,
      user_id: userId,
    });
    return { data, error };
  },

  async leaveCommunity(communityId: string, userId: string) {
    const { data, error } = await supabase
      .from("community_members")
      .delete()
      .match({ community_id: communityId, user_id: userId });
    return { data, error };
  },

  async createCommunity(payload: {
    name: string;
    description: string;
    cover_image: string;
    category: string;
    created_by: string;
  }) {
    const slug = `${payload.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
    const initials = payload.name
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const { data, error } = await supabase
      .from("communities")
      .insert({
        name: payload.name,
        slug,
        description: payload.description,
        cover_image: payload.cover_image,
        initials: initials || "CC",
        category: payload.category,
        created_by: payload.created_by,
        member_count: 1,
        online_count: 1,
      })
      .select("*")
      .single();

    if (!error && data?.id) {
      await supabase.from("community_members").insert({
        community_id: data.id,
        user_id: payload.created_by,
        role: "owner",
      });
    }

    return { data, error };
  },
};
