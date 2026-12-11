import { useEffect, useRef, useState, type FormEvent } from "react";
import { Avatar, Icon } from "../components/ui";
import { useAuth } from "../hooks";
import {
  messagingService,
  playersService,
  type ConversationItem,
  type PlayerDetail,
} from "../services";

type Msg = { id?: string; from: "me" | "them"; text: string; invite?: boolean; time?: string };

const DEMO_CONVOS = [
  {
    id: "demo-public",
    name: "Arena public chat",
    sub: "128 online",
    tone: "#a3e635",
    unread: 12,
    status: "Public preview",
    game: "",
    mutual: [] as string[],
  },
  {
    id: "demo-nova",
    name: "NovaET",
    sub: "Queue after the match?",
    tone: "#a3e635",
    unread: 2,
    status: "In game",
    game: "Valorant · Competitive · 9–7",
    mutual: ["Valorant Addis", "Ethio Esports Network"],
  },
];

const DEMO_THREADS: Record<string, Msg[]> = {
  "demo-public": [
    { from: "them", text: "NovaET: Anyone joining the community customs tonight?" },
    { from: "them", text: "Kiro: I can host an Apex lobby after the stream." },
  ],
  "demo-nova": [
    { from: "them", text: "Are you free for two ranked games?" },
    { from: "me", text: "Yes. I’ll join after the qualifier." },
    { from: "them", text: "", invite: true },
  ],
};

export function Messages({ openAuth }: { openAuth?: () => void }) {
  const { user } = useAuth();
  const [convos, setConvos] = useState<ConversationItem[]>([]);
  const [activeId, setActiveId] = useState<string>("demo-nova");
  const [threads, setThreads] = useState<Record<string, Msg[]>>(DEMO_THREADS);
  const [unread, setUnread] = useState<Record<string, number>>({
    "demo-public": 12,
    "demo-nova": 2,
  });
  const [draft, setDraft] = useState("");
  const [partied, setPartied] = useState(false);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [players, setPlayers] = useState<PlayerDetail[]>([]);
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) {
      setConvos([]);
      setActiveId("demo-nova");
      setThreads(DEMO_THREADS);
      return;
    }

    messagingService.getConversations(user.id).then((list) => {
      setConvos(list);
      if (list.length > 0) {
        setActiveId(list[0].id);
        const uMap: Record<string, number> = {};
        for (const c of list) uMap[c.id] = c.unread_count;
        setUnread(uMap);
      }
    });

    playersService.getPlayersDetailed().then((list) => {
      setPlayers(list.filter((p) => p.id && p.id !== user.id));
    });
  }, [user]);

  useEffect(() => {
    if (!user || !activeId || activeId.startsWith("demo-")) return;

    messagingService.markConversationRead(activeId, user.id);
    messagingService.getMessages(activeId, user.id).then((msgs) => {
      setThreads((prev) => ({
        ...prev,
        [activeId]: msgs.map((m) => ({
          id: m.id,
          from: m.isMine ? "me" : "them",
          text: m.message_text,
          invite: m.message_type === "game_invite",
          time: m.timeLabel,
        })),
      }));
    });

    const unsub = messagingService.subscribeToConversation(activeId, (raw: any) => {
      setThreads((prev) => {
        const list = prev[activeId] ?? [];
        if (list.some((m) => m.id && m.id === raw.id)) return prev;
        // Skip duplicate optimistic append if we just sent it
        if (raw.sender_id === user.id && list.some((m) => m.from === "me" && m.text === raw.message_text && !m.id)) {
          return {
            ...prev,
            [activeId]: list.map((m) =>
              !m.id && m.from === "me" && m.text === raw.message_text ? { ...m, id: raw.id } : m,
            ),
          };
        }
        return {
          ...prev,
          [activeId]: [
            ...list,
            {
              id: raw.id,
              from: raw.sender_id === user.id ? "me" : "them",
              text: raw.message_text,
              invite: raw.message_type === "game_invite",
            },
          ],
        };
      });
    });

    return () => unsub();
  }, [user, activeId]);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [threads, activeId]);

  const activeList = user
    ? convos.map((c) => ({
        id: c.id,
        name: c.partner_name || c.title,
        sub: c.last_message_text || "No messages yet",
        tone: c.partner_color || "#4767ff",
        unread: unread[c.id] ?? c.unread_count,
        status: c.is_group ? "Group channel" : "Direct message",
        game: "",
        mutual: [] as string[],
      }))
    : DEMO_CONVOS;

  const activeConvo = activeList.find((x) => x.id === activeId) ?? activeList[0];

  const openConvo = (id: string) => {
    setActiveId(id);
    setUnread((prev) => ({ ...prev, [id]: 0 }));
    setError("");
  };

  const startDmWith = async (p: PlayerDetail) => {
    if (!user || !p.id) return;
    setNewChatOpen(false);
    setError("");
    const existing = convos.find((c) => c.title === (p.displayName || p.name));
    if (existing) {
      openConvo(existing.id);
      return;
    }
    const newId = await messagingService.startConversation(
      user.id,
      p.id,
      p.displayName || p.name,
    );
    if (!newId) {
      setError("Could not start conversation.");
      return;
    }
    const updated = await messagingService.getConversations(user.id);
    setConvos(updated);
    openConvo(newId);
  };

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    if (!user) {
      openAuth?.();
      return;
    }
    if (!activeConvo || activeConvo.id.startsWith("demo-")) {
      setError("Start or select a conversation first.");
      return;
    }

    setError("");
    setThreads((prev) => ({
      ...prev,
      [activeConvo.id]: [...(prev[activeConvo.id] ?? []), { from: "me", text }],
    }));
    setDraft("");

    const { error: sendErr } = await messagingService.sendMessage({
      conversation_id: activeConvo.id,
      sender_id: user.id,
      message_text: text,
    });
    if (sendErr) {
      setError(sendErr.message || "Message failed to send.");
    }
  };

  return (
    <div className="chat">
      <aside className="chat__list">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 14,
            paddingInline: 8,
          }}
        >
          <h1 style={{ margin: 0 }}>Messages</h1>
          {user && (
            <button
              type="button"
              className="btn btn--sm btn--ghost"
              onClick={() => setNewChatOpen((v) => !v)}
            >
              <Icon name="plus" size={14} /> New
            </button>
          )}
        </div>

        {!user && (
          <div style={{ padding: "10px 8px 16px" }}>
            <button className="btn btn--lime btn--sm" style={{ width: "100%" }} onClick={openAuth}>
              Sign in for realtime chat
            </button>
          </div>
        )}

        {newChatOpen && user && (
          <div style={{ padding: "0 4px 12px", display: "grid", gap: 6 }}>
            <span className="mono muted" style={{ fontSize: 10 }}>
              Message a player
            </span>
            {players.length === 0 ? (
              <p className="muted small">No other players found in database yet.</p>
            ) : (
              players.slice(0, 6).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="convo"
                  onClick={() => startDmWith(p)}
                >
                  <Avatar name={p.displayName || p.name} tone={p.color} online={p.online} size={34} />
                  <span className="convo__text">
                    <b>{p.displayName || p.name}</b>
                    <small>{p.game}</small>
                  </span>
                </button>
              ))
            )}
          </div>
        )}

        {activeList.length === 0 ? (
          <p className="muted small" style={{ padding: 12 }}>
            No conversations yet. Click New to start a direct chat.
          </p>
        ) : (
          activeList.map((x, i) => (
            <button
              key={x.id}
              className={`convo ${x.id === activeConvo?.id ? "is-on" : ""}`}
              onClick={() => openConvo(x.id)}
            >
              {!user && i === 0 ? (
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
              {(unread[x.id] ?? x.unread) > 0 && (
                <span className="badge">{unread[x.id] ?? x.unread}</span>
              )}
            </button>
          ))
        )}
      </aside>

      <section className="chat__thread">
        <header>
          <b>{activeConvo ? activeConvo.name : "Select a chat"}</b>
          <small className={activeConvo?.status === "In game" ? "lime" : "muted"}>
            {activeConvo
              ? activeConvo.status
              : user
                ? "Choose or start a conversation"
                : "Guest preview"}
          </small>
        </header>
        <div className="thread">
          {error && <p className="error">{error}</p>}
          {activeConvo &&
            (threads[activeConvo.id] ?? []).map((m, i) =>
              m.invite ? (
                <div key={m.id || i} className="invite">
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
                <p key={m.id || i} className={`bubble ${m.from === "me" ? "is-me" : ""}`}>
                  {m.text}
                </p>
              ),
            )}
          {user && activeConvo && (threads[activeConvo.id] ?? []).length === 0 && (
            <p className="muted small">Say hello to start the conversation.</p>
          )}
          <div ref={end} />
        </div>
        <form onSubmit={send}>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={
              user
                ? activeConvo
                  ? `Message ${activeConvo.name}`
                  : "Start a chat first"
                : "Sign in to send realtime messages"
            }
            aria-label="Message"
          />
          <button className="btn btn--lime" aria-label="Send">
            <Icon name="send" />
          </button>
        </form>
      </section>

      <aside className="chat__side">
        {!user && activeConvo?.id === "demo-public" ? (
          <>
            <span className="convo__public is-big">
              <Icon name="users" size={28} />
            </span>
            <h2>Arena public chat</h2>
            <p className="muted">Sign in to connect with players and squads via Supabase Realtime.</p>
          </>
        ) : activeConvo ? (
          <>
            <Avatar
              name={activeConvo.name}
              tone={activeConvo.tone}
              online={activeConvo.status !== "Away"}
              size={80}
            />
            <h2>{activeConvo.name}</h2>
            <span className={`tag ${activeConvo.status === "In game" ? "tag--lime" : ""}`}>
              {activeConvo.status}
            </span>
            {activeConvo.game && <p className="muted">{activeConvo.game}</p>}
            {activeConvo.mutual.length > 0 && (
              <>
                <h3 className="mono">Mutual communities</h3>
                <ul>
                  {activeConvo.mutual.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </>
            )}
          </>
        ) : (
          <p className="muted">No active conversation selected.</p>
        )}
      </aside>
    </div>
  );
}

export default Messages;
