import React, { useState } from "react";
import { birthdayContent } from "../config/birthdayContent";

export default function BirthdayLetter() {
  const [isOpen, setIsOpen] = useState(false);
  const { eyebrow, heading, sealLabel, salutation, paragraphs, signOff, signature } =
    birthdayContent.letter;

  return (
    <section id="letter" className="section-band">
      <div className="letter-layout">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h2 className="display-serif" style={{ fontSize: "clamp(2.1rem, 4.2vw, 3.1rem)" }}>
            {heading}
          </h2>
          <p className="hand-note" style={{ marginTop: "1rem", transform: "rotate(-2deg)" }}>
            {isOpen ? "click again to tuck it back in" : "tap the red wax seal to open →"}
          </p>
        </div>

        <div
          className={`envelope-shell ${isOpen ? "is-open" : ""}`}
          onClick={() => setIsOpen((prev) => !prev)}
          role="button"
          tabIndex={0}
          aria-expanded={isOpen}
          aria-label={isOpen ? "Close birthday letter" : "Open birthday letter"}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setIsOpen((prev) => !prev);
            }
          }}
        >
          <div className="envelope-pocket">
            <div className="envelope-flap" aria-hidden="true" />
            <div className="wax-seal" aria-hidden="true">
              {sealLabel}
            </div>

            <article className="letter-sheet">
              <p
                style={{
                  fontFamily: "var(--font-serif)",
                  fontWeight: 700,
                  fontSize: "1.35rem",
                  color: "var(--cherry)",
                }}
              >
                {salutation}
              </p>

              {paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}

              <p style={{ marginTop: "1.4rem", marginBottom: "0.2rem", color: "var(--ink-muted)" }}>
                {signOff}
              </p>
              <p className="hand-note" style={{ fontSize: "1.65rem", margin: 0, color: "var(--ink)" }}>
                {signature}
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
