import React, { useState } from "react";
import { birthdayContent } from "../config/birthdayContent";
import {
  OpeningBirthdayIllustration,
  SparkleDoodle,
} from "./illustrations/BirthdayArt";

export default function OpeningScreen({ onEntered }) {
  const [leaving, setLeaving] = useState(false);
  const { stamp, heading, subheading, note, buttonLabel } = birthdayContent.opening;

  const handleEnter = () => {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(() => {
      onEntered();
    }, 850);
  };

  return (
    <section
      className={`opening-overlay ${leaving ? "is-leaving" : ""}`}
      aria-label="Birthday introduction"
    >
      <div className="curtain-panel curtain-left" aria-hidden="true" />
      <div className="curtain-panel curtain-right" aria-hidden="true" />

      <div className="opening-inner">
        <div>
          <span className="opening-stamp">{stamp}</span>
          <h1 className="display-serif opening-heading">{heading}</h1>
          <p className="opening-sub">{subheading}</p>

          <div className="opening-actions">
            <button type="button" className="btn-primary" onClick={handleEnter}>
              {buttonLabel}
            </button>
            <span className="hand-note">{note}</span>
          </div>
        </div>

        <div className="opening-art-wrap">
          <SparkleDoodle
            color="#E63926"
            size={28}
            style={{ position: "absolute", top: 6, left: 16 }}
          />
          <OpeningBirthdayIllustration />
          <SparkleDoodle
            color="#2B59C3"
            size={24}
            style={{ position: "absolute", bottom: 12, right: 18 }}
          />
        </div>
      </div>
    </section>
  );
}
