import React, { useState } from "react";
import { Icon } from "./Icon";
import { useAuth } from "../../hooks/useAuth";
import { supabase } from "../../lib/supabase";

export interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { signIn, signUp } = useAuth();

  if (!isOpen) return null;

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorMsg("Please enter your email address.");
      return;
    }
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const redirectUrl =
        typeof window !== "undefined" && window.location.origin
          ? `${window.location.origin}/`
          : undefined;

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectUrl,
      });

      if (error) {
        setErrorMsg(error.message);
      } else {
        setSuccessMsg("Password reset link sent! Check your inbox.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to send reset link.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isForgotPassword) {
      await handleForgotPassword(e);
      return;
    }

    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (isSignUp) {
        if (!username || !email || !password) {
          setErrorMsg("Please complete all required fields.");
          setLoading(false);
          return;
        }
        const { error } = await signUp(email, password, username, displayName || username);
        if (error) {
          setErrorMsg(error.message || "Failed to create account.");
        } else {
          setSuccessMsg("Account created! Check your email to confirm or sign in.");
        }
      } else {
        const { error } = await signIn(email, password);
        if (error) {
          setErrorMsg(error.message || "Invalid credentials.");
        } else {
          onClose();
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(9, 10, 13, 0.85)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
      onClick={onClose}
    >
      <div
        className="panel"
        style={{
          width: "100%",
          maxWidth: "420px",
          position: "relative",
          boxShadow: "0 24px 60px rgba(0,0,0,0.8), 0 0 30px rgba(79, 123, 255, 0.15)",
          border: "1px solid var(--line)",
          background: "var(--paper)",
          borderRadius: "var(--radius-lg)",
          padding: "32px 28px",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "18px",
            right: "18px",
            background: "none",
            border: "none",
            color: "var(--ink-soft)",
            cursor: "pointer",
            padding: "4px",
          }}
          aria-label="Close dialog"
        >
          <Icon name="close" size={18} />
        </button>

        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <div
            className="brand-mark"
            style={{ margin: "0 auto 16px auto", width: "36px", height: "36px" }}
          >
            <i />
            <i />
            <i />
          </div>
          <h2 style={{ fontSize: "22px", fontWeight: 800, margin: "0 0 6px 0", letterSpacing: "-0.03em" }}>
            {isForgotPassword
              ? "Reset Password"
              : isSignUp
              ? "Join CCC Arena"
              : "Welcome Back"}
          </h2>
          <p style={{ fontSize: "13px", color: "var(--ink-soft)", margin: 0, lineHeight: 1.45 }}>
            {isForgotPassword
              ? "Enter your email to receive a password recovery link."
              : isSignUp
              ? "Connect with players, squads, and esports tournaments across Ethiopia."
              : "Sign in to access your squad, tournaments, and messages."}
          </p>
        </div>

        {errorMsg && (
          <div
            style={{
              padding: "10px 14px",
              background: "rgba(255, 71, 87, 0.15)",
              border: "1px solid rgba(255, 71, 87, 0.35)",
              borderRadius: "var(--radius-sm)",
              color: "#ff4757",
              fontSize: "12.5px",
              marginBottom: "16px",
            }}
          >
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div
            style={{
              padding: "10px 14px",
              background: "rgba(163, 230, 53, 0.15)",
              border: "1px solid rgba(163, 230, 53, 0.35)",
              borderRadius: "var(--radius-sm)",
              color: "var(--lime)",
              fontSize: "12.5px",
              marginBottom: "16px",
            }}
          >
            {successMsg}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "14px" }}
        >
          {isSignUp && !isForgotPassword && (
            <>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "11px",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    color: "var(--ink-soft)",
                    marginBottom: "6px",
                  }}
                >
                  USERNAME *
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. Liya_Nova"
                  style={{
                    width: "100%",
                    height: "42px",
                    background: "var(--surface)",
                    border: "1px solid var(--line)",
                    borderRadius: "var(--radius-sm)",
                    padding: "0 14px",
                    color: "var(--ink)",
                    outline: "none",
                    fontSize: "13.5px",
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "11px",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    color: "var(--ink-soft)",
                    marginBottom: "6px",
                  }}
                >
                  DISPLAY NAME
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Liya Nova"
                  style={{
                    width: "100%",
                    height: "42px",
                    background: "var(--surface)",
                    border: "1px solid var(--line)",
                    borderRadius: "var(--radius-sm)",
                    padding: "0 14px",
                    color: "var(--ink)",
                    outline: "none",
                    fontSize: "13.5px",
                  }}
                />
              </div>
            </>
          )}

          <div>
            <label
              style={{
                display: "block",
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: "var(--ink-soft)",
                marginBottom: "6px",
              }}
            >
              EMAIL ADDRESS *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="gamer@domain.com"
              style={{
                width: "100%",
                height: "42px",
                background: "var(--surface)",
                border: "1px solid var(--line)",
                borderRadius: "var(--radius-sm)",
                padding: "0 14px",
                color: "var(--ink)",
                outline: "none",
                fontSize: "13.5px",
              }}
            />
          </div>

          {!isForgotPassword && (
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "6px",
                }}
              >
                <label
                  style={{
                    fontSize: "11px",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    color: "var(--ink-soft)",
                  }}
                >
                  PASSWORD *
                </label>
                {!isSignUp && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotPassword(true);
                      setErrorMsg(null);
                      setSuccessMsg(null);
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--accent)",
                      fontSize: "11px",
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: "100%",
                  height: "42px",
                  background: "var(--surface)",
                  border: "1px solid var(--line)",
                  borderRadius: "var(--radius-sm)",
                  padding: "0 14px",
                  color: "var(--ink)",
                  outline: "none",
                  fontSize: "13.5px",
                }}
              />
            </div>
          )}

          <button
            type="submit"
            className="book-cta"
            disabled={loading}
            style={{
              marginTop: "8px",
              height: "44px",
              justifyContent: "center",
              width: "100%",
              opacity: loading ? 0.7 : 1,
              fontSize: "14.5px",
            }}
          >
            <span>
              {loading
                ? "Processing..."
                : isForgotPassword
                ? "Send Reset Link"
                : isSignUp
                ? "Create Account"
                : "Sign In"}
            </span>
            <Icon name="arrow" size={15} />
          </button>
        </form>

        <div
          style={{
            textAlign: "center",
            marginTop: "20px",
            fontSize: "13px",
            color: "var(--ink-soft)",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          {isForgotPassword ? (
            <button
              type="button"
              onClick={() => {
                setIsForgotPassword(false);
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              style={{
                background: "none",
                border: "none",
                color: "var(--accent)",
                fontWeight: 600,
                cursor: "pointer",
                padding: 0,
              }}
            >
              Back to Sign In
            </button>
          ) : (
            <div>
              {isSignUp ? "Already have an account? " : "Don't have an account yet? "}
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--accent)",
                  fontWeight: 600,
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                {isSignUp ? "Sign In" : "Sign Up"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
