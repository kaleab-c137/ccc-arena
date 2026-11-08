import { useEffect, useState } from "react";
import { Icon } from "../components/ui/Icon";
import { Avatar } from "../components/ui/Avatar";
import { GameInviteCard } from "../components/messaging/GameInviteCard";
import { messagingService, type MessageItem, type ConversationItem } from "../services/messaging";
import { useAuth } from "../hooks/useAuth";

export function Messages() {
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [message, setMessage] = useState("");
  const [chatMessages, setChatMessages] = useState<MessageItem[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const { user, profile } = useAuth();

  const defaultChats = [
    {
      id: "demo-conv-1",
      title: "Liya_Nova",
      last_message_text: "Want to queue after the match?",
      last_message_at: "7:46 PM",
      unread_count: 0,
      partner_name: "Liya_Nova",
      partner_initials: "LN",
      partner_color: "#ad82ff",
    },
    {
      id: "demo-conv-2",
      title: "KebedeX",
      last_message_text: "That final rotation was wild.",
      last_message_at: "2m",
      unread_count: 0,
      partner_name: "KebedeX",
      partner_initials: "KX",
      partner_color: "#70d9a8",
    },
    {
      id: "demo-conv-3",
      title: "Valorant Addis",
      last_message_text: "Nahom: custom lobby is open",
      last_message_at: "12m",
      unread_count: 3,
      partner_name: "Valorant Addis",
      partner_initials: "VA",
      partner_color: "#69a8ff",
    },
  ];

  const currentConversations = conversations.length > 0 ? conversations : defaultChats;
  const activeConversation = currentConversations[activeIdx] || currentConversations[0];

  useEffect(() => {
    if (user) {
      messagingService.getConversations(user.id).then((convs) => {
        if (convs && convs.length > 0) {
          setConversations(convs);
        }
      });
    }
  }, [user]);

  useEffect(() => {
    if (!activeConversation) return;

    if (user && !activeConversation.id.startsWith("demo-")) {
      setLoadingMessages(true);
      messagingService.getMessages(activeConversation.id, user.id).then((msgs) => {
        setChatMessages(msgs);
        setLoadingMessages(false);
      });

      const unsubscribe = messagingService.subscribeToConversation(
        activeConversation.id,
        (newMsg) => {
          const d = new Date(newMsg.created_at);
          setChatMessages((prev) => [
            ...prev,
            {
              id: newMsg.id,
              sender_id: newMsg.sender_id,
              message_text: newMsg.message_text,
              message_type: newMsg.message_type || "text",
              created_at: newMsg.created_at,
              timeLabel: d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
              isMine: newMsg.sender_id === user.id,
            },
          ]);
        }
      );

      return () => {
        unsubscribe();
      };
    } else {
      // Demo conversation initial messages
      setChatMessages([
        {
          id: "1",
          sender_id: "other",
          message_text: "Hey! Saw we have a 96% playstyle match. Up for a few games tonight?",
          message_type: "text",
          created_at: new Date().toISOString(),
          timeLabel: "7:42 PM",
          isMine: false,
        },
        {
          id: "2",
          sender_id: user?.id || "me",
          message_text: "Absolutely. I’ll be on after the Addis Masters match.",
          message_type: "text",
          created_at: new Date().toISOString(),
          timeLabel: "7:44 PM",
          isMine: true,
        },
        {
          id: "3",
          sender_id: "other",
          message_text: activeConversation.last_message_text || "Ready when you are!",
          message_type: "text",
          created_at: new Date().toISOString(),
          timeLabel: "7:46 PM",
          isMine: false,
        },
      ]);
    }
  }, [activeConversation?.id, user]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const newMsg: MessageItem = {
      id: `${Date.now()}`,
      sender_id: user?.id || "me",
      message_text: message,
      message_type: "text",
      created_at: new Date().toISOString(),
      timeLabel: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
      isMine: true,
    };

    setChatMessages((prev) => [...prev, newMsg]);
    setMessage("");

    if (user && !activeConversation.id.startsWith("demo-")) {
      await messagingService.sendMessage({
        conversation_id: activeConversation.id,
        sender_id: user.id,
        message_text: newMsg.message_text,
      });
    }
  };

  return (
    <div className="messages-page">
      <aside className="chat-list">
        <div className="chat-head">
          <h2>Messages</h2>
          <button aria-label="New message">
            <Icon name="plus" />
          </button>
        </div>
        <label>
          <Icon name="search" />
          <input placeholder="Search conversations" />
        </label>
        {currentConversations.map((c, i) => (
          <button
            className={activeIdx === i ? "active" : ""}
            onClick={() => setActiveIdx(i)}
            key={c.id}
          >
            <Avatar initials={c.partner_initials || "PL"} color={c.partner_color} online={i < 2} />
            <div>
              <b>{c.title}</b>
              <span>{c.last_message_text}</span>
            </div>
            <small>{c.last_message_at.includes("T") ? "now" : c.last_message_at}</small>
            {c.unread_count > 0 && <i />}
          </button>
        ))}
      </aside>

      <section className="conversation">
        <header>
          <Avatar
            initials={activeConversation?.partner_initials || "PL"}
            color={activeConversation?.partner_color}
            online
          />
          <div>
            <h3>{activeConversation?.title}</h3>
            <span>Online · Playing Valorant</span>
          </div>
          <button aria-label="Group members">
            <Icon name="users" />
          </button>
          <button aria-label="Conversation settings">
            <Icon name="settings" />
          </button>
        </header>

        <div className="messages">
          <span className="day">TODAY</span>
          {loadingMessages ? (
            <p style={{ textAlign: "center", color: "var(--muted)", fontSize: "13px" }}>
              Loading messages...
            </p>
          ) : chatMessages.length === 0 ? (
            <p style={{ textAlign: "center", color: "var(--muted)", fontSize: "13px" }}>
              No messages yet. Send a greeting to start the conversation!
            </p>
          ) : (
            chatMessages.map((m, idx) => (
              <div key={m.id || idx}>
                <div className={`bubble ${m.isMine ? "mine" : "theirs"}`}>
                  {m.message_text}
                  <small>{m.timeLabel}</small>
                </div>
                {idx === 1 && (
                  <GameInviteCard game="Valorant · Competitive" partySize="Party 2 / 5" />
                )}
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSendMessage}>
          <button type="button" aria-label="Add attachment">
            <Icon name="plus" />
          </button>
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`Message ${activeConversation?.title || "player"}`}
          />
          <button className="send" aria-label="Send">
            <Icon name="send" />
          </button>
        </form>
      </section>

      <aside className="friend-detail">
        <Avatar
          initials={activeConversation?.partner_initials || "PL"}
          color={activeConversation?.partner_color}
          online
        />
        <h3>{activeConversation?.title}</h3>
        <p>Competitive · Team player</p>
        <div>
          <button aria-label="Game profile">
            <Icon name="gamepad" />
          </button>
          <button aria-label="Social profile">
            <Icon name="users" />
          </button>
          <button aria-label="User settings">
            <Icon name="settings" />
          </button>
        </div>
        <hr />
        <span>CURRENTLY PLAYING</span>
        <b>Valorant</b>
        <p>Competitive · 00:48:12</p>
        <hr />
        <span>MUTUAL COMMUNITIES</span>
        <b>Valorant Addis</b>
        <b>Ethio Esports Network</b>
      </aside>
    </div>
  );
}
