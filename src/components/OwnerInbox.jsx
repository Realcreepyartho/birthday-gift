import React, { useCallback, useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

const OWNER_EMAIL = "creepyartho@gmail.com";

function formatDate(iso) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export default function OwnerInbox() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [authMode, setAuthMode] = useState("otp"); // "otp" | "password"
  const [email, setEmail] = useState(OWNER_EMAIL);
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loginMessage, setLoginMessage] = useState("");
  const [loginError, setLoginError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const [wishes, setWishes] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [loadingWishes, setLoadingWishes] = useState(false);
  const [inboxError, setInboxError] = useState("");

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const fetchWishes = useCallback(async () => {
    if (!supabase || !session) return;
    setLoadingWishes(true);
    setInboxError("");

    const { data, error } = await supabase
      .from("wishes")
      .select("id, sender_name, message, is_read, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      setInboxError(error.message);
    } else {
      setWishes(data ?? []);
      setSelectedId((prev) => prev ?? data?.[0]?.id ?? null);
    }

    setLoadingWishes(false);
  }, [session]);

  useEffect(() => {
    if (session) {
      fetchWishes();
    } else {
      setWishes([]);
      setSelectedId(null);
    }
  }, [session, fetchWishes]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginMessage("");
    if (!supabase) return;

    const trimmedEmail = email.trim().toLowerCase();
    if (trimmedEmail !== OWNER_EMAIL) {
      setLoginError("Access is restricted to the website owner's email.");
      return;
    }

    setSigningIn(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: trimmedEmail,
      options: {
        emailRedirectTo: `${window.location.origin}${window.location.pathname}?view=inbox`,
      },
    });
    setSigningIn(false);

    if (error) {
      setLoginError(error.message);
    } else {
      setOtpSent(true);
      setLoginMessage(
        "Check your email! Click the sign-in link we sent, or enter the verification code below."
      );
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoginError("");
    if (!supabase) return;

    const code = otpCode.trim();
    if (!code) {
      setLoginError("Enter the verification code from your email.");
      return;
    }

    setSigningIn(true);
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: code,
      type: "email",
    });
    setSigningIn(false);

    if (error) {
      setLoginError(error.message);
    } else {
      setOtpCode("");
    }
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    if (!supabase) return;

    setSigningIn(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setSigningIn(false);

    if (error) {
      setLoginError(error.message);
    } else {
      setPassword("");
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    if (window.location.search.includes("view=inbox")) {
      window.history.replaceState(null, "", `${window.location.pathname}#/inbox`);
    }
  };

  const handleToggleRead = async (wishItem) => {
    if (!supabase) return;
    const nextRead = !wishItem.is_read;

    const { error } = await supabase
      .from("wishes")
      .update({ is_read: nextRead })
      .eq("id", wishItem.id);

    if (error) {
      setInboxError(error.message);
      return;
    }

    setWishes((prev) =>
      prev.map((w) => (w.id === wishItem.id ? { ...w, is_read: nextRead } : w))
    );
  };

  const handleDelete = async (wishId) => {
    if (!supabase) return;

    const { error } = await supabase.from("wishes").delete().eq("id", wishId);
    if (error) {
      setInboxError(error.message);
      return;
    }

    setConfirmDeleteId(null);
    setWishes((prev) => {
      const next = prev.filter((w) => w.id !== wishId);
      if (selectedId === wishId) {
        setSelectedId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const goHomeHref = `${window.location.pathname}#/`;

  if (!isSupabaseConfigured) {
    return (
      <main className="inbox-page">
        <div className="inbox-login-box">
          <h1 className="display-serif" style={{ fontSize: "1.8rem", marginBottom: "0.75rem" }}>
            Supabase Not Configured
          </h1>
          <p>Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file first.</p>
          <a href={goHomeHref} className="btn-ghost" style={{ marginTop: "1rem", textDecoration: "none" }}>
            ← Back to Birthday Page
          </a>
        </div>
      </main>
    );
  }

  if (authLoading) {
    return (
      <main className="inbox-page">
        <p style={{ fontWeight: 500, color: "var(--ink-muted)" }}>Checking owner session...</p>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="inbox-page">
        <div className="inbox-login-box">
          <span className="eyebrow">PRIVATE OWNER ACCESS</span>
          <h1 className="display-serif" style={{ fontSize: "2rem", marginBottom: "1.25rem" }}>
            Secret Wish Inbox
          </h1>

          {authMode === "otp" ? (
            <>
              <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}>
                <div className="field-group">
                  <label className="field-label" htmlFor="owner-email">
                    Owner Email
                  </label>
                  <input
                    id="owner-email"
                    type="email"
                    className="field-input"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={otpSent}
                  />
                </div>

                {otpSent && (
                  <div className="field-group">
                    <label className="field-label" htmlFor="owner-otp">
                      Email Verification Code
                    </label>
                    <input
                      id="owner-otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      placeholder="Enter code from email (or click link)"
                      className="field-input"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                    />
                  </div>
                )}

                {loginMessage && (
                  <p
                    style={{
                      margin: "0 0 1rem",
                      padding: "0.75rem 0.9rem",
                      background: "var(--butter)",
                      border: "1.5px solid var(--ink)",
                      fontSize: "0.88rem",
                    }}
                  >
                    {loginMessage}
                  </p>
                )}

                {loginError && <p className="form-error">{loginError}</p>}

                <button
                  type="submit"
                  className="btn-primary"
                  disabled={signingIn}
                  style={{ width: "100%" }}
                >
                  {signingIn
                    ? "PLEASE WAIT..."
                    : otpSent
                    ? "VERIFY CODE & UNLOCK"
                    : "SEND SIGN-IN LINK / CODE"}
                </button>

                {otpSent && (
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ width: "100%", marginTop: "0.65rem", justifyContent: "center" }}
                    onClick={() => {
                      setOtpSent(false);
                      setOtpCode("");
                      setLoginMessage("");
                      setLoginError("");
                    }}
                  >
                    Resend or change email
                  </button>
                )}
              </form>
            </>
          ) : (
            <form onSubmit={handlePasswordLogin}>
              <div className="field-group">
                <label className="field-label" htmlFor="owner-email-pw">
                  Owner Email
                </label>
                <input
                  id="owner-email-pw"
                  type="email"
                  className="field-input"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="owner-password">
                  Password
                </label>
                <input
                  id="owner-password"
                  type="password"
                  className="field-input"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {loginError && <p className="form-error">{loginError}</p>}

              <button
                type="submit"
                className="btn-primary"
                disabled={signingIn}
                style={{ width: "100%" }}
              >
                {signingIn ? "SIGNING IN..." : "UNLOCK INBOX"}
              </button>
            </form>
          )}

          <div
            style={{
              marginTop: "1.15rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.5rem",
              fontSize: "0.86rem",
            }}
          >
            <button
              type="button"
              onClick={() => {
                setAuthMode((m) => (m === "otp" ? "password" : "otp"));
                setLoginError("");
                setLoginMessage("");
              }}
              style={{
                background: "none",
                border: 0,
                padding: 0,
                color: "var(--accent-blue)",
                cursor: "pointer",
                textDecoration: "underline",
              }}
            >
              {authMode === "otp" ? "Sign in with password" : "Use email link / code instead"}
            </button>
            <a href={goHomeHref} style={{ color: "var(--ink-muted)" }}>
              ← Back to page
            </a>
          </div>
        </div>
      </main>
    );
  }

  if (session.user?.email?.toLowerCase() !== OWNER_EMAIL) {
    return (
      <main className="inbox-page">
        <div className="inbox-login-box">
          <span className="eyebrow">ACCESS RESTRICTED</span>
          <h1 className="display-serif" style={{ fontSize: "1.8rem", marginBottom: "0.75rem" }}>
            Owner Only
          </h1>
          <p style={{ color: "var(--ink-muted)" }}>
            Signed in as {session.user?.email}. Only the website owner can view this inbox.
          </p>
          <button type="button" className="btn-primary" onClick={handleLogout} style={{ width: "100%" }}>
            Sign Out
          </button>
        </div>
      </main>
    );
  }

  const selectedWish = wishes.find((w) => w.id === selectedId) ?? null;
  const unreadCount = wishes.filter((w) => !w.is_read).length;

  return (
    <main className="inbox-page">
      <header className="inbox-header">
        <div>
          <span className="eyebrow">PRIVATE OWNER INBOX</span>
          <h1 className="display-serif" style={{ fontSize: "2.1rem" }}>
            Wishes for You ({wishes.length})
          </h1>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.9rem", color: "var(--ink-muted)" }}>
            Signed in as {session.user.email} • {unreadCount} unread
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
          <a href={goHomeHref} className="btn-ghost" style={{ textDecoration: "none" }}>
            View Website
          </a>
          <button type="button" className="btn-ghost" onClick={fetchWishes} disabled={loadingWishes}>
            {loadingWishes ? "Refreshing..." : "Refresh"}
          </button>
          <button type="button" className="btn-primary" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </header>

      {inboxError && <p className="form-error">{inboxError}</p>}

      {wishes.length === 0 && !loadingWishes ? (
        <div className="wish-reader" style={{ textAlign: "center", padding: "3.5rem 1.5rem" }}>
          <h2 className="display-serif" style={{ fontSize: "1.65rem" }}>
            No wishes yet.
          </h2>
          <p style={{ color: "var(--ink-muted)" }}>
            When Arya sends her wish from the birthday page, it will appear right here.
          </p>
        </div>
      ) : (
        <div className="inbox-grid">
          <div className="wish-list">
            {wishes.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`wish-list-item ${item.id === selectedId ? "is-selected" : ""} ${
                  !item.is_read ? "is-unread" : ""
                }`}
                onClick={() => {
                  setConfirmDeleteId(null);
                  setSelectedId(item.id);
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>{item.sender_name || "Anonymous"}</strong>
                  {!item.is_read && <span className="badge-unread">NEW</span>}
                </div>
                <div
                  style={{
                    fontSize: "0.8rem",
                    color: "var(--ink-muted)",
                    margin: "0.25rem 0 0.45rem",
                  }}
                >
                  {formatDate(item.created_at)}
                </div>
                <div
                  style={{
                    fontSize: "0.9rem",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {item.message}
                </div>
              </button>
            ))}
          </div>

          <div className="wish-reader">
            {selectedWish ? (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
                  <div>
                    <div
                      style={{
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        letterSpacing: "0.1em",
                        color: "var(--cherry)",
                      }}
                    >
                      FROM
                    </div>
                    <h2 className="display-serif" style={{ fontSize: "1.75rem", marginTop: "0.2rem" }}>
                      {selectedWish.sender_name || "Anonymous"}
                    </h2>
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "var(--ink-muted)" }}>
                    {formatDate(selectedWish.created_at)}
                  </div>
                </div>

                <div className="wish-reader-body">{selectedWish.message}</div>

                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => handleToggleRead(selectedWish)}
                  >
                    {selectedWish.is_read ? "Mark as unread" : "Mark as read ✓"}
                  </button>
                  {confirmDeleteId === selectedWish.id ? (
                    <>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => handleDelete(selectedWish.id)}
                      >
                        Confirm delete
                      </button>
                      <button
                        type="button"
                        className="btn-ghost"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ borderColor: "var(--cherry)", color: "var(--cherry)" }}
                      onClick={() => setConfirmDeleteId(selectedWish.id)}
                    >
                      Delete wish
                    </button>
                  )}
                </div>
              </>
            ) : (
              <p style={{ color: "var(--ink-muted)" }}>Select a wish to read it.</p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
