import React from "react";

export function SparkleDoodle({ color = "#D95D24", size = 32, className = "", style }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <path
        d="M20 3C20.9 13.8 26.2 19.1 37 20C26.2 20.9 20.9 26.2 20 37C19.1 26.2 13.8 20.9 3 20C13.8 19.1 19.1 13.8 20 3Z"
        fill={color}
        stroke="#1F1916"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function OpeningBirthdayIllustration() {
  return (
    <svg
      viewBox="0 0 340 340"
      width="100%"
      style={{ maxWidth: 320 }}
      fill="none"
      role="img"
      aria-label="Playful illustrated birthday cake with cherries and ribbon"
      className="float-gentle"
    >
      <circle cx="172" cy="175" r="126" fill="#F4C95D" stroke="#1F1916" strokeWidth="2.2" />
      <circle
        cx="172"
        cy="175"
        r="116"
        stroke="#C81D25"
        strokeWidth="1.5"
        strokeDasharray="6 6"
      />

      <ellipse cx="172" cy="248" rx="92" ry="18" fill="#FFFDF8" stroke="#1F1916" strokeWidth="2.2" />

      <rect x="102" y="180" width="140" height="66" rx="8" fill="#FFFDF8" stroke="#1F1916" strokeWidth="2.2" />
      <path
        d="M102 200C115 212 128 212 140 200C152 212 164 212 176 200C188 212 200 212 212 200C224 212 234 212 242 200V184H102V200Z"
        fill="#E63926"
        stroke="#1F1916"
        strokeWidth="2"
      />

      <rect x="124" y="132" width="96" height="50" rx="6" fill="#FAF5EB" stroke="#1F1916" strokeWidth="2.2" />
      <path
        d="M124 148C136 158 148 158 160 148C172 158 184 158 196 148C208 158 214 156 220 148V134H124V148Z"
        fill="#D95D24"
        stroke="#1F1916"
        strokeWidth="2"
      />

      <circle cx="144" cy="128" r="8" fill="#C81D25" stroke="#1F1916" strokeWidth="2" />
      <circle cx="200" cy="128" r="8" fill="#C81D25" stroke="#1F1916" strokeWidth="2" />

      <rect x="166" y="88" width="12" height="44" fill="#2B59C3" stroke="#1F1916" strokeWidth="2" />
      <path d="M166 102L178 96M166 116L178 110" stroke="#FFFDF8" strokeWidth="2" />
      <path
        className="candle-flame"
        d="M172 56C180 68 182 78 172 86C162 78 164 68 172 56Z"
        fill="#E63926"
        stroke="#1F1916"
        strokeWidth="2"
      />
      <path d="M172 67C176 73 176 79 172 83C168 79 168 73 172 67Z" fill="#F4C95D" />

      <path d="M44 106C56 96 66 116 78 106" stroke="#C81D25" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M266 232C278 222 288 242 300 232" stroke="#2B59C3" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="288" cy="96" r="6" fill="#E63926" stroke="#1F1916" strokeWidth="1.8" />
      <circle cx="52" cy="226" r="5" fill="#2B59C3" stroke="#1F1916" strokeWidth="1.8" />
    </svg>
  );
}

export function InteractiveCakeIllustration({ candlesLit, onToggleCandle }) {
  const candlePositions = [110, 145, 180, 215, 250];
  const candleColors = ["#C81D25", "#2B59C3", "#D95D24", "#C81D25", "#2B59C3"];

  return (
    <svg
      viewBox="0 0 360 310"
      width="100%"
      fill="none"
      role="img"
      aria-label="Interactive birthday cake with clickable candles"
    >
      <path d="M145 278H215L204 258H156L145 278Z" fill="#F4C95D" stroke="#1F1916" strokeWidth="2.2" />
      <ellipse cx="180" cy="252" rx="126" ry="18" fill="#FFFDF8" stroke="#1F1916" strokeWidth="2.2" />

      <rect x="74" y="156" width="212" height="94" rx="10" fill="#FAF5EB" stroke="#1F1916" strokeWidth="2.4" />

      <rect x="75" y="198" width="210" height="14" fill="#F4C95D" stroke="#1F1916" strokeWidth="1.8" />
      <rect x="75" y="212" width="210" height="8" fill="#E63926" />

      <path
        d="M74 176C88 192 104 192 118 176C132 192 148 192 162 176C176 192 192 192 206 176C220 192 236 192 250 176C264 192 276 190 286 176V158H74V176Z"
        fill="#C81D25"
        stroke="#1F1916"
        strokeWidth="2.2"
      />

      {candlePositions.map((cx, i) => {
        const isLit = candlesLit[i];
        return (
          <g
            key={cx}
            className="candle-hit"
            onClick={() => onToggleCandle(i)}
            role="button"
            tabIndex={0}
            aria-label={isLit ? `Blow out candle ${i + 1}` : `Candle ${i + 1} is blown out`}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onToggleCandle(i);
              }
            }}
          >
            <rect x={cx - 16} y={62} width={32} height={96} fill="transparent" />

            <rect
              x={cx - 6}
              y={104}
              width={12}
              height={52}
              fill={candleColors[i]}
              stroke="#1F1916"
              strokeWidth="2"
            />
            <line x1={cx - 6} y1={120} x2={cx + 6} y2={114} stroke="#FFFDF8" strokeWidth="2" />
            <line x1={cx - 6} y1={136} x2={cx + 6} y2={130} stroke="#FFFDF8" strokeWidth="2" />

            <line x1={cx} y1={96} x2={cx} y2={104} stroke="#1F1916" strokeWidth="2.2" />

            {isLit ? (
              <g className="candle-flame">
                <path
                  d={`M${cx} 68C${cx + 10} 80 ${cx + 9} 92 ${cx} 98C${cx - 9} 92 ${cx - 10} 80 ${cx} 68Z`}
                  fill="#E63926"
                  stroke="#1F1916"
                  strokeWidth="1.8"
                />
                <path
                  d={`M${cx} 79C${cx + 4.5} 85 ${cx + 4.5} 91 ${cx} 95C${cx - 4.5} 91 ${cx - 4.5} 85 ${cx} 79Z`}
                  fill="#F4C95D"
                />
              </g>
            ) : (
              <g className="smoke-puff">
                <path
                  d={`M${cx} 92C${cx - 5} 84 ${cx + 5} 78 ${cx - 2} 70`}
                  stroke="#7D7068"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx={cx + 2} cy={65} r="3" fill="#B5A89E" />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function SealedEnvelopeIllustration() {
  return (
    <svg width="136" height="104" viewBox="0 0 136 104" fill="none" aria-hidden="true">
      <rect x="6" y="14" width="124" height="82" fill="#FFFDF8" stroke="#1F1916" strokeWidth="2.4" />
      <path d="M6 14L68 58L130 14" fill="#F4C95D" stroke="#1F1916" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M6 96L50 56M130 96L86 56" stroke="#1F1916" strokeWidth="2" />
      <circle cx="68" cy="56" r="14" fill="#C81D25" stroke="#1F1916" strokeWidth="2.2" />
      <path d="M63 56L67 60L74 52" stroke="#FFFDF8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
