import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../../hooks";
import { Icon } from "../ui";

type AuthMode = "signin" | "signup" | "forgot" | "recovery";

export function AuthModal({ close }: { close: () => void }) {
  const { signIn, signUp, resetPassword, updatePassword, isPasswordRecovery, clearPasswordRecovery } =
    useAuth();
  const [mode, setMode] = useState<AuthMode>(() => (isPasswordRecovery ? "recovery" : "signin"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ text: string; error: boolean } | null>(null);

  useEffect(() => {
    if (isPasswordRecovery) setMode("recovery");
  }, [isPasswordRecovery]);

  const handleClose = () => {
    if (isPasswordRecovery) clearPasswordRecovery();
    close();
  };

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
        handleClose();
      }
    } else if (mode === "signup") {
      const uname = username.trim() || email.split("@")[0];
      const dname = displayName.trim() || uname;
      const { error } = await signUp(email, password, uname, dname);
      setLoading(false);
      if (error) {
        setMsg({ text: error.message || "Failed to create account", error: true });
      } else {
        setMsg({ text: "Account created! Check your email to confirm, or sign in.", error: false });
      }
    } else if (mode === "forgot") {
      const { error } = await resetPassword(email);
      setLoading(false);
      if (error) {
        setMsg({ text: error.message || "Failed to send reset link", error: true });
      } else {
        setMsg({ text: "Password recovery email sent. Check your inbox.", error: false });
      }
    } else if (mode === "recovery") {
      if (password !== confirmPassword) {
        setLoading(false);
        setMsg({ text: "Passwords do not match.", error: true });
        return;
      }
      const { error } = await updatePassword(password);
      setLoading(false);
      if (error) {
        setMsg({ text: error.message || "Failed to update password", error: true });
      } else {
        setMsg({ text: "Password updated! You are signed in.", error: false });
        window.setTimeout(handleClose, 1200);
      }
    }
  };

  const title =
    mode === "signin"
      ? "Sign In"
      : mode === "signup"
        ? "Create Account"
        : mode === "forgot"
          ? "Reset Password"
          : "Choose New Password";

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Sign In or Register">
      <button className="modal__scrim" aria-label="Close" onClick={handleClose} />
      <div className="modal__panel" style={{ maxWidth: 460 }}>
        <header>
          <div>
            <span className="mono muted">CCC Arena Account</span>
            <h2>{title}</h2>
          </div>
          <button className="icon-btn" aria-label="Close" onClick={handleClose}>
            <Icon name="close" />
          </button>
        </header>

        {mode !== "recovery" && (
          <div className="chips" style={{ marginBottom: 20 }}>
            <button
              type="button"
              className={mode === "signin" ? "is-on" : ""}
              onClick={() => {
                setMode("signin");
                setMsg(null);
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={mode === "signup" ? "is-on" : ""}
              onClick={() => {
                setMode("signup");
                setMsg(null);
              }}
            >
              Create Account
            </button>
            <button
              type="button"
              className={mode === "forgot" ? "is-on" : ""}
              onClick={() => {
                setMode("forgot");
                setMsg(null);
              }}
            >
              Recover
            </button>
          </div>
        )}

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

          {mode !== "recovery" && (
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
          )}

          {(mode === "signin" || mode === "signup" || mode === "recovery") && (
            <label className="field">
              <span>{mode === "recovery" ? "New Password" : "Password"}</span>
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
          )}

          {mode === "recovery" && (
            <label className="field">
              <span>Confirm New Password</span>
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </label>
          )}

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
            {loading
              ? "Processing..."
              : mode === "signin"
                ? "Sign In"
                : mode === "signup"
                  ? "Create Account"
                  : mode === "forgot"
                    ? "Send Recovery Link"
                    : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
