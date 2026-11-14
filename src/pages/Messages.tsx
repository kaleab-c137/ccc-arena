import { useEffect, useRef, useState, type FormEvent } from "react";
import { Avatar, Icon } from "../components/ui";
import { useAuth } from "../hooks";
import { messagingService } from "../services";

type Msg = { from: "me" | "them"; text: string; invite?: boolean };

export function Messages() {
  const { user } = useAuth();
  const convos = [
    {
      name: "Arena public chat",
      sub: "128 online",
      tone: "#a3e635",
      unread: 12,
      status: "Public channel",
      game: "",
      mutual: [] as string[],
    },
    {
      name: "NovaET",
      sub: "Queue after the match?",
      tone: "#a3e635",
      unread: 2,
      status: "In game",
      game: "Valorant · Competitive · 9–7",
      mutual: ["Valorant Addis", "Ethio Esports Network"],
    },
    {
      name: "Kiro",
      sub: "Lobby is open",
      tone: "#8b5cf6",
      unread: 0,
      status: "Online",
      game: "Apex Legends · Lobby",
      mutual: ["PUBG Mobile ET"],
    },
    {
      name: "Selam",
      sub: "gg! same time tomorrow",
      tone: "#f472b6",
      unread: 0,
      status: "Away",
      game: "",
      mutual: ["Strategy Table"],
    },
  ];
  const [active, setActive] = useState(1);
  const [threads, setThreads] = useState<Record<number, Msg[]>>({
    0: [
      { from: "them", text: "NovaET: Anyone joining the community customs tonight?" },
      { from: "them", text: "Kiro: I can host an Apex lobby after the stream." },
    ],
    1: [
      { from: "them", text: "Are you free for two ranked games?" },
      { from: "me", text: "Yes. I’ll join after the qualifier." },
      { from: "them", text: "", invite: true },
    ],
    2: [{ from: "them", text: "Lobby is open, code is in the invite." }],
    3: [{ from: "them", text: "gg! same time tomorrow" }],
  });
  const [unread, setUnread] = useState(convos.map((c) => c.unread));
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [partied, setPartied] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const c = convos[active];

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [threads, active, typing]);

  const open = (i: number) => {
    setActive(i);
    setUnread(unread.map((u, j) => (j === i ? 0 : u)));
  };

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setThreads({ ...threads, [active]: [...(threads[active] ?? []), { from: "me", text }] });
    setDraft("");

    if (user) {
      await messagingService.sendMessage({
        conversation_id: "general-public-chat",
        sender_id: user.id,
        message_text: text,
      });
    }
  };

  // Typing indicator when the other side is in game.
  useEffect(() => {
    if (active !== 1) return;
    const a = window.setTimeout(() => setTyping(true), 1800);
    const b = window.setTimeout(() => setTyping(false), 4200);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [active, threads]);

  return (
    <div className="chat">
      <aside className="chat__list">
        <h1>Messages</h1>
        {convos.map((x, i) => (
          <button
            key={x.name}
            className={`convo ${i === active ? "is-on" : ""}`}
            onClick={() => open(i)}
          >
            {i === 0 ? (
              <span className="convo__public">
                <Icon name="users" />
              </span>
            ) : (
              <Avatar name={x.name} tone={x.tone} online={x.status !== "Away"} size={42} />
            )}
            <span className="convo__text">
              <b>{x.name}</b>
              <small>{x.sub}</small>
            </span>
            {unread[i] > 0 && <span className="badge">{unread[i]}</span>}
          </button>
        ))}
      </aside>
      <section className="chat__thread">
        <header>
          <b>{c.name}</b>
          <small className={c.status === "In game" ? "lime" : "muted"}>{c.status}</small>
        </header>
        <div className="thread">
          {(threads[active] ?? []).map((m, i) =>
            m.invite ? (
              <div key={i} className="invite">
                <span className="invite__icon">
                  <Icon name="play" />
                </span>
                <span>
                  <small className="mono">Game invite</small>
                  <b>Valorant · Competitive · 3/5</b>
                </span>
                <button
                  className={`btn btn--sm ${partied ? "btn--ghost" : "btn--lime"}`}
                  onClick={() => setPartied(!partied)}
                >
                  {partied ? "In party" : "Join party"}
                </button>
              </div>
            ) : (
              <p key={i} className={`bubble ${m.from === "me" ? "is-me" : ""}`}>
                {m.text}
              </p>
            ),
          )}
          {typing && (
            <p className="bubble typing" aria-label={`${c.name} is typing`}>
              <i />
              <i />
              <i />
            </p>
          )}
          <div ref={end} />
        </div>
        <form onSubmit={send}>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Message ${c.name}`}
            aria-label="Message"
          />
          <button className="btn btn--lime" aria-label="Send">
            <Icon name="send" />
          </button>
        </form>
      </section>
      <aside className="chat__side">
        {active === 0 ? (
          <>
            <span className="convo__public is-big">
              <Icon name="users" size={28} />
            </span>
            <h2>Arena public chat</h2>
            <p className="muted">Everyone on CCC Arena can read and post here. Keep it friendly.</p>
          </>
        ) : (
          <>
            <Avatar name={c.name} tone={c.tone} online={c.status !== "Away"} size={80} />
            <h2>{c.name}</h2>
            <span className={`tag ${c.status === "In game" ? "tag--lime" : ""}`}>{c.status}</span>
            {c.game && <p className="muted">{c.game}</p>}
            <h3 className="mono">Mutual communities</h3>
            <ul>
              {c.mutual.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </>
        )}
      </aside>
    </div>
  );
}

export default Messages;
