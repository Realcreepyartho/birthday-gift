import React from "react";
import { birthdayContent } from "../config/birthdayContent";

export default function FinalSection({ onReturnToStart }) {
  const { heading, subtext, returnLabel } = birthdayContent.closing;

  return (
    <footer className="final-band">
      <h2 className="display-serif final-heading">{heading}</h2>
      <p className="hand-note" style={{ fontSize: "1.65rem", marginBottom: "2rem" }}>
        {subtext}
      </p>

      <div>
        <button type="button" className="btn-ghost" onClick={onReturnToStart}>
          {returnLabel}
        </button>
      </div>

      <div className="owner-footer-link">
        <a href="#/inbox">Private Owner Inbox</a>
      </div>
    </footer>
  );
}
