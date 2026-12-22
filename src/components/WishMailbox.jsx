import React, { useRef, useState } from "react";
import { birthdayContent } from "../config/birthdayContent";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { SealedEnvelopeIllustration } from "./illustrations/BirthdayArt";

export default function WishMailbox() {
  const {
    eyebrow,
    heading,
    lead,
    question,
    suggestions,
    wishLabel,
    wishPlaceholder,
    nameLabel,
    namePlaceholder,
    submitLabel,
    sendingLabel,
    successMessage,
    successSubtext,
  } = birthdayContent.mailbox;

  const [wish, setWish] = useState("");
  const [senderName, setSenderName] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const lastSubmitAt = useRef(0);
  const wishInputRef = useRef(null);

  const handleSuggestionClick = (promptText) => {
    setError("");
    setWish((prev) => {
      const trimmed = prev.trim();
      if (!trimmed || suggestions.some((s) => s === trimmed)) {
        return `${promptText} `;
      }
      return `${prev.trimEnd()} ${promptText} `;
    });
    wishInputRef.current?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (honeypot.trim() !== "") {
      return;
    }

    const trimmedWish = wish.trim();
    const trimmedName = senderName.trim();

    if (!trimmedWish) {
      setError("Please write your wish before sending it.");
      return;
    }

    if (trimmedWish.length > 2000) {
      setError("Your wish is a bit too long (maximum 2000 characters).");
      return;
    }

    const now = Date.now();
    if (now - lastSubmitAt.current < 15000) {
      setError("Please wait a few seconds before sending another wish.");
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      console.warn(
        "Supabase mailbox backend is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env."
      );
      setError(
        "Could not deliver your wish right now. The mailbox service is temporarily unavailable."
      );
      return;
    }

    setSubmitting(true);

    try {
      const { error: insertError } = await supabase.from("wishes").insert([
        {
          message: trimmedWish,
          sender_name: trimmedName || null,
          is_read: false,
        },
      ]);

      if (insertError) {
        throw insertError;
      }

      lastSubmitAt.current = Date.now();
      setSent(true);
      setWish("");
      setSenderName("");
    } catch (err) {
      setSent(false);
      setError(
        err?.message ||
          "Could not deliver your wish right now. Please check your internet connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="mailbox" className="section-band">
      <div className="mailbox-grid">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h2 className="display-serif" style={{ fontSize: "clamp(2.3rem, 5vw, 3.6rem)" }}>
            {heading}
          </h2>
          <p style={{ marginTop: "1.1rem", fontSize: "1.1rem", lineHeight: 1.6 }}>{lead}</p>
          <p className="mailbox-question">{question}</p>

          <div>
            <span className="hand-note" style={{ fontSize: "1.3rem", color: "var(--ink-muted)" }}>
              need a tiny spark? (totally optional)
            </span>
            <div className="prompt-chips">
              {suggestions.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="prompt-chip"
                  onClick={() => handleSuggestionClick(item)}
                  disabled={sent}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="wish-card">
          {sent ? (
            <div className="wish-sent-stage" role="status" aria-live="polite">
              <div className="sent-envelope-anim">
                <SealedEnvelopeIllustration />
              </div>
              <h3
                className="display-serif"
                style={{ fontSize: "2rem", color: "var(--cherry)", marginTop: "1rem" }}
              >
                {successMessage}
              </h3>
              <p style={{ color: "var(--ink-muted)", margin: "0.75rem auto 1.5rem", maxWidth: "36ch" }}>
                {successSubtext}
              </p>
              <button type="button" className="btn-ghost" onClick={() => setSent(false)}>
                Write another wish
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div style={{ position: "absolute", left: "-9999px" }} aria-hidden="true">
                <label htmlFor="website_url">Leave blank</label>
                <input
                  id="website_url"
                  name="website_url"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="wish-message">
                  <span>{wishLabel} *</span>
                  <span style={{ fontWeight: 400, fontSize: "0.8rem", color: "var(--ink-muted)" }}>
                    {wish.length}/2000
                  </span>
                </label>
                <textarea
                  ref={wishInputRef}
                  id="wish-message"
                  className="field-textarea"
                  rows={6}
                  maxLength={2000}
                  required
                  placeholder={wishPlaceholder}
                  value={wish}
                  onChange={(e) => {
                    if (error) setError("");
                    setWish(e.target.value);
                  }}
                  disabled={submitting}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="wish-sender">
                  <span>{nameLabel}</span>
                </label>
                <input
                  id="wish-sender"
                  type="text"
                  className="field-input"
                  maxLength={80}
                  placeholder={namePlaceholder}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  disabled={submitting}
                />
              </div>

              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}

              <button type="submit" className="btn-primary" disabled={submitting} style={{ width: "100%" }}>
                {submitting ? sendingLabel : submitLabel}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
