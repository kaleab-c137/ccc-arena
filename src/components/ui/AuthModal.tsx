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
        background: "rgba(9, 11, 17, 0.8)",
        backdropFilter: "blur(8px)",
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
          boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
          border: "1px solid var(--line)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "16px",
            right: "16px",
            background: "none",
            border: "none",
            color: "var(--muted)",
          }}
          aria-label="Close dialog"
        >
          <Icon name="close" size={18} />
        </button>

        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <div
            className="brand-mark"
            style={{ margin: "0 auto 12px auto", width: "36px", height: "36px" }}
          >
            <i />
            <i />
            <i />
          </div>
          <h2 style={{ fontSize: "20px", fontWeight: 700, margin: "0 0 6px 0" }}>
            {isForgotPassword
              ? "Reset Password"
              : isSignUp
              ? "Join CCC Arena"
              : "Welcome Back"}
          </h2>
          <p style={{ fontSize: "13px", color: "var(--muted)", margin: 0 }}>
            {isForgotPassword
              ? "Enter your email to receive a password recovery link."
              : isSignUp
              ? "Connect with players, squads, and esports in Ethiopia."
              : "Sign in to access your squad, tournaments, and messages."}
          </p>
        </div>

        {errorMsg && (
          <div
            style={{
              padding: "10px 14px",
              background: "rgba(244, 91, 105, 0.15)",
              border: "1px solid rgba(244, 91, 105, 0.3)",
              borderRadius: "8px",
              color: "#f45b69",
              fontSize: "13px",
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
              border: "1px solid rgba(163, 230, 53, 0.3)",
              borderRadius: "8px",
              color: "#a3e635",
              fontSize: "13px",
              marginBottom: "16px",
            }}
          >
            {successMsg}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "12px" }}
        >
          {isSignUp && !isForgotPassword && (
            <>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    color: "var(--muted)",
                    marginBottom: "4px",
                  }}
                >
                  Username *
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. Liya_Nova"
                  style={{
                    width: "100%",
                    height: "40px",
                    background: "var(--surface)",
                    border: "1px solid var(--line)",
                    borderRadius: "8px",
                    padding: "0 12px",
                    color: "white",
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    color: "var(--muted)",
                    marginBottom: "4px",
                  }}
                >
                  Display Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Liya Nova"
                  style={{
                    width: "100%",
                    height: "40px",
                    background: "var(--surface)",
                    border: "1px solid var(--line)",
                    borderRadius: "8px",
                    padding: "0 12px",
                    color: "white",
                  }}
                />
              </div>
            </>
          )}

          <div>
            <label
              style={{
                display: "block",
                fontSize: "12px",
                color: "var(--muted)",
                marginBottom: "4px",
              }}
            >
              Email address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="gamer@domain.com"
              style={{
                width: "100%",
                height: "40px",
                background: "var(--surface)",
                border: "1px solid var(--line)",
                borderRadius: "8px",
                padding: "0 12px",
                color: "white",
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
                  marginBottom: "4px",
                }}
              >
                <label
                  style={{
                    fontSize: "12px",
                    color: "var(--muted)",
                  }}
                >
                  Password *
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
                      color: "var(--muted)",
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
                  height: "40px",
                  background: "var(--surface)",
                  border: "1px solid var(--line)",
                  borderRadius: "8px",
                  padding: "0 12px",
                  color: "white",
                }}
              />
            </div>
          )}

          <button
            type="submit"
            className="primary-btn"
            disabled={loading}
            style={{
              marginTop: "8px",
              height: "42px",
              justifyContent: "center",
              width: "100%",
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading
              ? "Processing..."
              : isForgotPassword
              ? "Send Reset Link"
              : isSignUp
              ? "Create Account"
              : "Sign In"}
          </button>
        </form>

        <div
          style={{
            textAlign: "center",
            marginTop: "16px",
            fontSize: "13px",
            color: "var(--muted)",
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
                color: "var(--purple2)",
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
                  color: "var(--purple2)",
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
