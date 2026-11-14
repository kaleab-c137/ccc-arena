import { useEffect, useState } from "react";
import { COMMUNITIES } from "../data";
import { Bar, PageHead, Spot } from "../components/ui";
import { useAuth } from "../hooks";
import { communitiesService } from "../services";

export function Communities({ openAuth }: { openAuth?: () => void }) {
  const { user } = useAuth();
  const [joined, setJoined] = useState<string[]>([]);
  const [commList, setCommList] = useState(COMMUNITIES);

  useEffect(() => {
    communitiesService.getCommunities().then((data) => {
      if (data && data.length > 0) {
        setCommList(
          data.map((c, idx) => ({
            name: c.name,
            about: c.description,
            members: parseInt(c.members.replace(/[^0-9]/g, "")) || (idx + 1) * 1200,
            activity: 80 - idx * 5,
            image: c.image || COMMUNITIES[idx % COMMUNITIES.length].image,
          })),
        );
      }
    });
  }, []);

  const handleJoin = (name: string) => {
    const isJoined = joined.includes(name);
    if (!user && !isJoined) {
      if (openAuth) openAuth();
      return;
    }
    setJoined(isJoined ? joined.filter((x) => x !== name) : [...joined, name]);
  };

  return (
    <div className="page wrap">
      <PageHead
        index="08"
        kicker="Communities"
        title="Your city,"
        accent="your game"
        lead="Hubs for the places and games you care about, each with its members and how busy it is this week."
      />
      <div className="hubs">
        {commList.map((c, i) => {
          const on = joined.includes(c.name);
          return (
            <Spot as="article" key={c.name} className={`hub ${i === 1 ? "is-big" : ""}`}>
              <img src={c.image} alt="" loading="lazy" />
              <div className="hub__shade" />
              <div className="hub__body">
                <h3>{c.name}</h3>
                <p>{c.about}</p>
                <div className="hub__stats">
                  <span>
                    <b>{(c.members + (on ? 1 : 0)).toLocaleString()}</b> members
                  </span>
                  <span className="hub__act">
                    Activity <Bar value={c.activity} />
                  </span>
                </div>
                <button
                  className={`btn btn--sm ${on ? "btn--ghost" : "btn--lime"}`}
                  onClick={() => handleJoin(c.name)}
                >
                  {on ? "Joined" : "Join community"}
                </button>
              </div>
            </Spot>
          );
        })}
      </div>
    </div>
  );
}

export default Communities;
