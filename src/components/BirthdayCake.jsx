import React, { useEffect, useRef, useState } from "react";
import { birthdayContent } from "../config/birthdayContent";
import { InteractiveCakeIllustration } from "./illustrations/BirthdayArt";

export default function BirthdayCake() {
  const { eyebrow, heading, instruction, candleCount, afterBlowHeading, afterBlowMessage } =
    birthdayContent.cake;

  const [candlesLit, setCandlesLit] = useState(() => Array(candleCount).fill(true));
  const celebratedRef = useRef(false);
  const confettiRef = useRef(null);
  const confettiRafRef = useRef(0);

  const litCount = candlesLit.filter(Boolean).length;
  const allOut = litCount === 0;

  const launchConfetti = () => {
    const canvas = confettiRef.current;
    if (!canvas) return;
    cancelAnimationFrame(confettiRafRef.current);

    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ["#C81D25", "#E63926", "#D95D24", "#F4C95D", "#2B59C3"];
    const pieces = Array.from({ length: 72 }, () => ({
      x: window.innerWidth * (0.2 + Math.random() * 0.6),
      y: window.innerHeight * 0.35 + (Math.random() - 0.5) * 80,
      vx: (Math.random() - 0.5) * 9,
      vy: -5 - Math.random() * 7,
      w: 6 + Math.random() * 7,
      h: 4 + Math.random() * 5,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.22,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
    }));

    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let active = false;

      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22;
        p.vx *= 0.99;
        p.rot += p.vr;
        if (p.y > window.innerHeight * 0.72) p.alpha -= 0.025;

        if (p.alpha > 0 && p.y < window.innerHeight + 30) {
          active = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }

      if (active) {
        confettiRafRef.current = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    confettiRafRef.current = requestAnimationFrame(render);
  };

  useEffect(() => {
    if (allOut && !celebratedRef.current) {
      celebratedRef.current = true;
      launchConfetti();
    }
  }, [allOut]);

  useEffect(() => {
    return () => cancelAnimationFrame(confettiRafRef.current);
  }, []);

  const handleToggleCandle = (index) => {
    setCandlesLit((prev) => prev.map((lit, i) => (i === index ? false : lit)));
  };

  const handleBlowAll = () => {
    setCandlesLit(Array(candleCount).fill(false));
  };

  const handleRelight = () => {
    celebratedRef.current = false;
    cancelAnimationFrame(confettiRafRef.current);
    const canvas = confettiRef.current;
    if (canvas) {
      canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    }
    setCandlesLit(Array(candleCount).fill(true));
  };

  return (
    <section id="cake" className="section-band">
      <canvas ref={confettiRef} className="confetti-canvas" aria-hidden="true" />

      <div className="cake-grid">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h2 className="display-serif" style={{ fontSize: "clamp(2.2rem, 4.5vw, 3.35rem)" }}>
            {heading}
          </h2>
          <p style={{ marginTop: "1.1rem", fontSize: "1.06rem", lineHeight: 1.65, color: "var(--ink-muted)" }}>
            {instruction}
          </p>

          <div style={{ marginTop: "1.5rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            {!allOut ? (
              <button type="button" className="btn-ghost" onClick={handleBlowAll}>
                Blow out all candles
              </button>
            ) : (
              <button type="button" className="btn-ghost" onClick={handleRelight}>
                Relight candles
              </button>
            )}
          </div>

          {allOut && (
            <div className="greeting-reveal" role="status">
              <h3 className="display-serif" style={{ fontSize: "1.65rem", marginBottom: "0.5rem" }}>
                {afterBlowHeading}
              </h3>
              <p style={{ margin: 0, lineHeight: 1.6 }}>{afterBlowMessage}</p>
            </div>
          )}
        </div>

        <div className="cake-stage">
          <div className="cake-svg-wrap">
            <InteractiveCakeIllustration
              candlesLit={candlesLit}
              onToggleCandle={handleToggleCandle}
            />
          </div>

          <div className="cake-status-bar">
            <span>
              {allOut
                ? "All candles blown out"
                : `${litCount} of ${candleCount} candles lit`}
            </span>
            <span className="hand-note" style={{ fontSize: "1.2rem" }}>
              {allOut ? "wish made!" : "click a flame ↑"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
