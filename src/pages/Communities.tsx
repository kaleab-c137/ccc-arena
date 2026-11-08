import { useEffect, useState } from "react";
import { Icon } from "../components/ui/Icon";
import { Avatar } from "../components/ui/Avatar";
import { PageHeading } from "../components/ui/PageHeading";
import { SectionTitle } from "../components/ui/SectionTitle";
import { communitiesService } from "../services/communities";
import { useAuth } from "../hooks/useAuth";
import type { CommunityItem } from "../types";

export function Communities() {
  const [communitiesList, setCommunitiesList] = useState<CommunityItem[]>([]);
  const [joined, setJoined] = useState<string[]>(["Ethio Esports Network"]);
  const [searchQuery, setSearchQuery] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    communitiesService.getCommunities().then(setCommunitiesList);
  }, []);

  const handleToggleJoin = async (name: string) => {
    if (joined.includes(name)) {
      setJoined((prev) => prev.filter((c) => c !== name));
      if (user) {
        await communitiesService.leaveCommunity(name, user.id);
      }
    } else {
      setJoined((prev) => [...prev, name]);
      if (user) {
        await communitiesService.joinCommunity(name, user.id);
      }
    }
  };

  const filtered = communitiesList.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="page-stack">
      <PageHeading
        kicker="COMMUNITIES"
        title="Find your people."
        copy="Join spaces built around the games, places, and ideas that matter to you."
        action={
          <button className="primary-btn">
            <Icon name="plus" /> Create community
          </button>
        }
      />
      <div className="community-layout">
        <div>
          <div className="filter-bar">
            <label>
              <Icon name="search" />
              <input
                placeholder="Search communities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </label>
            <button>
              Category: Any
              <Icon name="chevron" size={14} />
            </button>
            <button>
              Language
              <Icon name="chevron" size={14} />
            </button>
          </div>
          <div className="community-grid">
            {filtered.map((g) => (
              <article className="community-card" key={g.name}>
                <div className="community-cover">
                  <img src={g.image} alt="" />
                  <Avatar initials={g.initials} color="#8b5cf6" />
                </div>
                <div>
                  <h3>{g.name}</h3>
                  <p>{g.description}</p>
                  <span>
                    <Icon name="users" size={14} />
                    {g.members} members · <i /> 432 online
                  </span>
                  <button
                    className={joined.includes(g.name) ? "joined" : ""}
                    onClick={() => handleToggleJoin(g.name)}
                  >
                    {joined.includes(g.name) ? (
                      <>
                        <Icon name="check" /> Joined
                      </>
                    ) : (
                      <>
                        <Icon name="plus" /> Join community
                      </>
                    )}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
        <aside className="discussion-panel">
          <SectionTitle eyebrow="Happening now" title="Trending discussions" />
          {[
            "Addis Masters team finder",
            "Best local ISP for ranked?",
            "Show your WIP: June edition",
            "FC 25 community league",
          ].map((x, i) => (
            <div className="discussion" key={x}>
              <span>0{i + 1}</span>
              <div>
                <b>{x}</b>
                <p>
                  {24 + i * 13} replies · {i + 1}h ago
                </p>
              </div>
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}
