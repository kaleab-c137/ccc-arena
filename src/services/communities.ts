import { supabase } from "../lib/supabase";
import { communitiesData as mockCommunities } from "../lib/mockData";
import type { CommunityItem } from "../types";

export const communitiesService = {
  async getCommunities(): Promise<CommunityItem[]> {
    try {
      const { data, error } = await supabase
        .from("communities")
        .select("*")
        .order("member_count", { ascending: false });

      if (error || !data || data.length === 0) {
        return mockCommunities;
      }

      return data.map((c) => ({
        name: c.name,
        description: c.description,
        members:
          c.member_count > 1000 ? `${(c.member_count / 1000).toFixed(1)}K` : `${c.member_count}`,
        image: c.cover_image,
        initials: c.initials,
      }));
    } catch {
      return mockCommunities;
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
};
