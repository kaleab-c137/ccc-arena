import { useState, type FormEvent } from "react";
import { useAuth } from "../../hooks";
import { Icon } from "../ui";

export function AuthModal({ close }: { close: () => void }) {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ text: string; error: boolean } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    if (mode === "signin") {
      const { error } = await signIn(email, password);
      setLoading(false);
      if (error) {
        setMsg({ text: error.message || "Failed to sign in", error: true });
      } else {
        close();
      }
    } else {
      const uname = username.trim() || email.split("@")[0];
      const dname = displayName.trim() || uname;
      const { error } = await signUp(email, password, uname, dname);
      setLoading(false);
      if (error) {
        setMsg({ text: error.message || "Failed to create account", error: true });
      } else {
        setMsg({ text: "Account created! Check your email to confirm, or sign in.", error: false });
      }
    }
  };

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Sign In or Register">
      <button className="modal__scrim" aria-label="Close" onClick={close} />
      <div className="modal__panel" style={{ maxWidth: 460 }}>
        <header>
          <div>
            <span className="mono muted">CCC Arena Account</span>
            <h2>{mode === "signin" ? "Sign In" : "Create Account"}</h2>
          </div>
          <button className="icon-btn" aria-label="Close" onClick={close}>
            <Icon name="close" />
          </button>
        </header>

        <div className="chips" style={{ marginBottom: 20 }}>
          <button
            className={mode === "signin" ? "is-on" : ""}
            onClick={() => {
              setMode("signin");
              setMsg(null);
            }}
          >
            Sign In
          </button>
          <button
            className={mode === "signup" ? "is-on" : ""}
            onClick={() => {
              setMode("signup");
              setMsg(null);
            }}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {mode === "signup" && (
            <>
              <label className="field">
                <span>Display Name</span>
                <input
                  required
                  placeholder="Nahom Alemu"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </label>
              <label className="field">
                <span>Username</span>
                <input
                  required
                  placeholder="nahom_et"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </label>
            </>
          )}

          <label className="field">
            <span>Email Address</span>
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              required
              minLength={6}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {msg && (
            <p className={msg.error ? "error" : "lime"} style={{ fontSize: 13, margin: "4px 0" }}>
              {msg.text}
            </p>
          )}

          <button
            className="btn btn--lime btn--lg"
            type="submit"
            disabled={loading}
            style={{ marginTop: 8 }}
          >
            {loading ? "Processing..." : mode === "signin" ? "Sign In" : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

