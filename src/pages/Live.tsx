import { Icon } from "../components/ui/Icon";
import { PageHeading } from "../components/ui/PageHeading";
import { SectionTitle } from "../components/ui/SectionTitle";
import { IMG } from "../lib/constants";
import { liveStreams } from "../lib/mockData";

export function Live() {
  return (
    <div className="page-stack">
      <PageHeading
        kicker="LIVE NOW"
        title="Watch the arena unfold."
        copy="Tournaments, creators, studio showcases, and the moments everyone will talk about tomorrow."
      />
      <section className="watch-hero">
        <img src={IMG.gamer} alt="Live gamer" />
        <div className="watch-shade" />
        <div className="watch-copy">
          <span className="live-label">
            <i /> LIVE · 12.4K WATCHING
          </span>
          <small>ADDIS MASTERS QUALIFIER</small>
          <h1>
            THE FINAL
            <br />
            SPOT IS OPEN.
          </h1>
          <p>NOVA ET vs. AXUM FIVE · Map 2 of 3</p>
          <button className="primary-btn">
            <Icon name="play" /> Watch live
          </button>
        </div>
        <div className="scoreboard">
          <span>NOVA ET</span>
          <b>8</b>
          <i>:</i>
          <b>6</b>
          <span>AXUM FIVE</span>
        </div>
      </section>
      <section>
        <SectionTitle title="Live channels" action="Browse all" />
        <div className="stream-grid">
          {liveStreams.map((s, i) => (
            <article className="stream-card" key={s.title}>
              <div>
                <img src={s.image} alt="" />
                <span className="live-label">LIVE</span>
                <span className="viewers">
                  <Icon name="eye" size={13} />
                  {s.viewers}
                </span>
                <button aria-label={`Play stream ${s.title}`}>
                  <Icon name="play" />
                </button>
              </div>
              <h3>{s.title}</h3>
              <p>{s.streamer}</p>
              <span>{i % 2 ? "English" : "Amharic · English"}</span>
            </article>
          ))}
        </div>
      </section>
      <section className="upcoming-strip">
        <div>
          <small>UPCOMING BROADCAST</small>
          <h2>Ethiopian Indie Direct</h2>
          <p>Tomorrow · 7:00 PM EAT</p>
        </div>
        <div className="countdown">
          <div>
            <b>18</b>
            <span>HRS</span>
          </div>
          <i>:</i>
          <div>
            <b>42</b>
            <span>MIN</span>
          </div>
          <i>:</i>
          <div>
            <b>09</b>
            <span>SEC</span>
          </div>
        </div>
        <button className="ghost-btn">
          <Icon name="bell" /> Remind me
        </button>
      </section>
    </div>
  );
}
