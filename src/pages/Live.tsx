import { useState } from "react";
import { STREAMS } from "../data";
import { Icon, PageHead } from "../components/ui";

export function Live() {
  const [sel, setSel] = useState(0);
  const [playing, setPlaying] = useState(false);
  const s = STREAMS[sel];

  return (
    <div className="page wrap">
      <PageHead
        index="07"
        kicker="Live streams"
        title="On air"
        accent="right now"
        lead="Tournament feeds, Ethiopian casters and studio shows, sorted by who is watching."
      />
      <div className="live">
        <div className={`stage ${playing ? "is-playing" : ""}`}>
          <img key={s.title} src={s.image} alt={`${s.title} broadcast`} />
          <div className="stage__hud">
            <span className="tag tag--red">
              <i className="dot" /> Live
            </span>
            <span className="mono">
              <Icon name="users" size={14} /> {s.viewers.toLocaleString()} watching
            </span>
          </div>
          <button
            className="stage__play"
            onClick={() => setPlaying(!playing)}
            aria-label={playing ? "Pause stream" : "Play stream"}
          >
            {playing ? (
              <span className="eq">
                <i />
                <i />
                <i />
                <i />
              </span>
            ) : (
              <Icon name="play" size={30} />
            )}
          </button>
          <div className="stage__foot">
            <div>
              <h2>{s.title}</h2>
              <p>
                {s.caster} · {s.game}
              </p>
            </div>
          </div>
        </div>
        <div className="streams">
          <h3 className="board__title">Top channels</h3>
          {STREAMS.map((x, i) => (
            <button
              key={x.title}
              className={`stream ${i === sel ? "is-on" : ""}`}
              onClick={() => {
                setSel(i);
                setPlaying(false);
              }}
            >
              <img src={x.image} alt="" />
              <span>
                <b>{x.title}</b>
                <small>
                  {x.caster} · {x.game}
                </small>
              </span>
              <span className="mono stream__v">
                <i className="dot dot--red" /> {(x.viewers / 1000).toFixed(1)}K
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Live;
