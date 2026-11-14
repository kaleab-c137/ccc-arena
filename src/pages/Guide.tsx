import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { GAMES, type Game, type Route } from "../data";
import { Chips, Icon, Magnetic, PageHead } from "../components/ui";
import { ArenaScene } from "../components/scene";

type Go = (r: Route) => void;

const STYLES = ["Competitive", "Casual", "Story", "Strategy", "Team play"] as const;
const HARDWARE = ["Phone", "Laptop", "Gaming PC", "Console"] as const;
const TIME = ["30 minutes", "1 to 2 hours", "All night"] as const;

export function Guide({ go }: { go: Go }) {
  const [styles, setStyles] = useState<string[]>(["Competitive", "Team play"]);
  const [hw, setHw] = useState<(typeof HARDWARE)[number]>("Laptop");
  const [time, setTime] = useState<(typeof TIME)[number]>("1 to 2 hours");
  const [state, setState] = useState<"idle" | "thinking" | "done">("idle");
  const timer = useRef<number>(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const picks = useMemo(() => {
    const hwKey = { Phone: "phone", Laptop: "laptop", "Gaming PC": "pc", Console: "console" }[
      hw
    ] as Game["hardware"][number];
    const tagFor: Record<string, string> = {
      Competitive: "competitive",
      Casual: "casual",
      Story: "story",
      Strategy: "strategy",
      "Team play": "team",
    };
    return GAMES.map((g) => {
      const runs = g.hardware.includes(hwKey);
      const hits = styles.filter((s) => g.tags.includes(tagFor[s]));
      const fast =
        time === "30 minutes" ? (g.tags.includes("fast") || g.tags.includes("casual") ? 8 : 0) : 0;
      const long =
        time === "All night" ? (g.tags.includes("story") || g.tags.includes("explore") ? 8 : 0) : 0;
      const score = Math.min(
        98,
        Math.round((runs ? 46 : 8) + hits.length * 18 + g.rating * 4 + fast + long),
      );
      const why = runs
        ? `Runs on your ${hw.toLowerCase()}${hits.length ? ` and fits ${hits.map((h) => h.toLowerCase()).join(" and ")}` : ""}.`
        : `Not built for a ${hw.toLowerCase()}, so it ranks lower.`;
      return { g, score, why };
    })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [styles, hw, time]);

  const ask = () => {
    setState("thinking");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("done"), 1300);
  };

  const toggleStyle = (s: string) => {
    setStyles(styles.includes(s) ? styles.filter((x) => x !== s) : [...styles, s]);
    setState("idle");
  };

  return (
    <div className="page wrap">
      <PageHead
        index="03"
        kicker="GameGuide AI"
        title="Tell us how"
        accent="you play"
        lead="Three questions about your style, your machine and your time. GameGuide ranks the catalogue for you."
      />
      <div className="guide">
        <div className="guide__form">
          <fieldset>
            <legend>
              <span className="mono">01</span> How do you like to play?
            </legend>
            <div className="chips">
              {STYLES.map((s) => (
                <button
                  key={s}
                  className={styles.includes(s) ? "is-on" : ""}
                  aria-pressed={styles.includes(s)}
                  onClick={() => toggleStyle(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>
              <span className="mono">02</span> What do you play on?
            </legend>
            <Chips
              items={HARDWARE}
              value={hw}
              onChange={(v) => {
                setHw(v);
                setState("idle");
              }}
              label="Hardware"
            />
          </fieldset>
          <fieldset>
            <legend>
              <span className="mono">03</span> How long tonight?
            </legend>
            <Chips
              items={TIME}
              value={time}
              onChange={(v) => {
                setTime(v);
                setState("idle");
              }}
              label="Time"
            />
          </fieldset>
          <Magnetic className="btn--lime btn--lg" onClick={ask}>
            <Icon name="spark" /> Find my games
          </Magnetic>
        </div>
        <div className={`guide__out is-${state}`}>
          <ArenaScene mode="orb" className="guide__orb" />
          {state === "idle" && (
            <p className="guide__note">Answer the three questions, then ask for your picks.</p>
          )}
          {state === "thinking" && (
            <div className="guide__thinking">
              <span className="scanline" />
              <p className="mono">Reading {GAMES.length} games against your answers…</p>
            </div>
          )}
          {state === "done" && (
            <ol className="picks">
              {picks.map(({ g, score, why }, i) => (
                <li key={g.name} style={{ "--i": i } as CSSProperties}>
                  <img src={g.image} alt="" />
                  <div>
                    <strong>{g.name}</strong>
                    <small>{why}</small>
                  </div>
                  <span className="match" style={{ "--p": score } as CSSProperties}>
                    {score}%
                  </span>
                </li>
              ))}
              <button className="link" onClick={() => go("lfg")}>
                Find a squad for these <Icon name="arrow" />
              </button>
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}

export default Guide;

