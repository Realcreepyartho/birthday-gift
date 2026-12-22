import React, { useEffect, useRef, useState } from "react";
import aryaCutoutUrl from "../assets/arya-cutout.webp";

// Terminal character density ramp (letters, digits, programming symbols — no binary-only mode)
const TERMINAL_RAMP = " :;/\\()*<>[]{}7359ACEFX8B&%#@";

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export default function DigitalPortrait() {
  const [status, setStatus] = useState("loading");
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const gridRef = useRef(null);
  const inViewRef = useRef(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      inViewRef.current = true;
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.08 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      if (cancelled) return;

      try {
        const isSmallScreen = window.innerWidth < 640;
        const cols = isSmallScreen ? 88 : 120;
        const charAspect = 0.5625;
        const rows = Math.max(48, Math.round(cols * (img.naturalHeight / img.naturalWidth) * charAspect));

        const sampleCanvas = document.createElement("canvas");
        sampleCanvas.width = cols;
        sampleCanvas.height = rows;
        const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });
        sampleCtx.imageSmoothingEnabled = true;
        sampleCtx.imageSmoothingQuality = "high";
        sampleCtx.drawImage(img, 0, 0, cols, rows);

        const pixels = sampleCtx.getImageData(0, 0, cols, rows).data;
        const rawLum = new Float32Array(cols * rows);
        const mask = new Uint8Array(cols * rows);
        const faceLums = [];

        for (let ry = 0; ry < rows; ry++) {
          for (let rx = 0; rx < cols; rx++) {
            const i = ry * cols + rx;
            const a = pixels[i * 4 + 3];
            if (a > 40) {
              mask[i] = 1;
              const r = pixels[i * 4];
              const g = pixels[i * 4 + 1];
              const b = pixels[i * 4 + 2];
              const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
              rawLum[i] = l;
              // Calibrate exposure from face/head region so shirt doesn't darken facial features
              if (ry < rows * 0.72) {
                faceLums.push(l);
              }
            }
          }
        }

        faceLums.sort((a, b) => a - b);
        const low = faceLums.length ? faceLums[Math.floor(faceLums.length * 0.04)] : 0;
        const high = faceLums.length ? faceLums[Math.floor(faceLums.length * 0.96)] : 1;
        const span = Math.max(0.08, high - low);

        const lum = new Float32Array(cols * rows);
        const contrast = 1.32;
        const gamma = 0.92;

        for (let i = 0; i < cols * rows; i++) {
          if (!mask[i]) continue;
          let v = clamp((rawLum[i] - low) / span, 0, 1);
          v = Math.pow(v, gamma);
          lum[i] = clamp((v - 0.5) * contrast + 0.5, 0, 1);
        }

        const edges = new Float32Array(cols * rows);
        for (let ry = 1; ry < rows - 1; ry++) {
          for (let rx = 1; rx < cols - 1; rx++) {
            const idx = ry * cols + rx;
            if (!mask[idx]) continue;
            const gx =
              -lum[(ry - 1) * cols + (rx - 1)] +
              lum[(ry - 1) * cols + (rx + 1)] -
              2 * lum[ry * cols + (rx - 1)] +
              2 * lum[ry * cols + (rx + 1)] -
              lum[(ry + 1) * cols + (rx - 1)] +
              lum[(ry + 1) * cols + (rx + 1)];
            const gy =
              -lum[(ry - 1) * cols + (rx - 1)] -
              2 * lum[(ry - 1) * cols + rx] -
              lum[(ry - 1) * cols + (rx + 1)] +
              lum[(ry + 1) * cols + (rx - 1)] +
              2 * lum[(ry + 1) * cols + rx] +
              lum[(ry + 1) * cols + (rx + 1)];
            edges[idx] = clamp(Math.hypot(gx, gy) * 0.48, 0, 1);
          }
        }

        const chars = new Array(cols * rows).fill(" ");
        for (let i = 0; i < cols * rows; i++) {
          if (!mask[i]) continue;
          const boosted = clamp(lum[i] * 0.88 + edges[i] * 0.16, 0, 1);
          if (boosted < 0.11 && edges[i] < 0.18) {
            chars[i] = " ";
            continue;
          }
          const rampIdx = clamp(
            Math.floor(boosted * (TERMINAL_RAMP.length - 1)),
            1,
            TERMINAL_RAMP.length - 1
          );
          chars[i] = TERMINAL_RAMP[rampIdx];
        }

        gridRef.current = { cols, rows, mask, lum, edges, chars };
        setStatus("ready");
      } catch {
        setStatus("error");
      }
    };

    img.onerror = () => {
      if (!cancelled) setStatus("error");
    };

    img.src = aryaCutoutUrl;
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (status !== "ready" || !gridRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const { cols, rows, mask, lum, edges, chars } = gridRef.current;

    const cellW = 7.2;
    const cellH = 12.8;
    const padX = 16;
    const padY = 16;
    const logicalW = Math.ceil(cols * cellW + padX * 2);
    const logicalH = Math.ceil(rows * cellH + padY * 2);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const drawCell = (targetCtx, idx, rx, ry, isShimmer) => {
      if (!mask[idx]) return;
      let ch = chars[idx];
      if (ch === " ") return;
      const l = lum[idx];
      const e = edges[idx];

      if (isShimmer && l > 0.22) {
        const altIdx = clamp(
          TERMINAL_RAMP.indexOf(ch) + (rx % 2 === 0 ? 1 : -1),
          1,
          TERMINAL_RAMP.length - 1
        );
        ch = TERMINAL_RAMP[altIdx];
      }

      const px = padX + rx * cellW;
      const py = padY + ry * cellH;
      const intensity = clamp(l * 0.9 + e * 0.22, 0.12, 1);

      const r = Math.round(28 + intensity * 145);
      const g = Math.round(120 + intensity * 135);
      const b = Math.round(62 + intensity * 120);

      targetCtx.font =
        intensity > 0.7
          ? '700 11px "JetBrains Mono", monospace'
          : '400 10.8px "JetBrains Mono", monospace';
      targetCtx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.28 + intensity * 0.72})`;
      targetCtx.fillText(ch, px, py);
    };

    const createOffscreen = () => {
      const offscreen = document.createElement("canvas");
      offscreen.width = logicalW * dpr;
      offscreen.height = logicalH * dpr;
      const offCtx = offscreen.getContext("2d");
      offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      offCtx.textBaseline = "top";
      offCtx.textAlign = "left";
      offCtx.fillStyle = "#060a07";
      offCtx.fillRect(0, 0, logicalW, logicalH);

      for (let ry = 0; ry < rows; ry++) {
        for (let rx = 0; rx < cols; rx++) {
          drawCell(offCtx, ry * cols + rx, rx, ry, false);
        }
      }
      return offscreen;
    };

    const fgIndices = [];
    for (let i = 0; i < cols * rows; i++) {
      if (mask[i] && chars[i] !== " ") fgIndices.push(i);
    }

    let baseBuffer = createOffscreen();
    let disposed = false;
    let lastShimmer = -1000;
    let rafId = 0;

    const paintCanvas = (now, force = false) => {
      if (!force && !inViewRef.current && lastShimmer >= 0) return;
      if (!force && now - lastShimmer < 260) return;

      lastShimmer = now;
      ctx.textBaseline = "top";
      ctx.textAlign = "left";
      ctx.drawImage(baseBuffer, 0, 0, logicalW, logicalH);

      const count = Math.floor(fgIndices.length * 0.014);
      for (let k = 0; k < count; k++) {
        const idx = fgIndices[Math.floor(Math.random() * fgIndices.length)];
        const rx = idx % cols;
        const ry = Math.floor(idx / cols);
        ctx.fillStyle = "#060a07";
        ctx.fillRect(padX + rx * cellW, padY + ry * cellH, cellW + 0.5, cellH + 0.5);
        drawCell(ctx, idx, rx, ry, true);
      }
    };

    paintCanvas(performance.now(), true);

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (disposed) return;
        baseBuffer = createOffscreen();
        paintCanvas(performance.now(), true);
      });
    }

    const tick = (now) => {
      paintCanvas(now, false);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
    };
  }, [status]);

  return (
    <section ref={sectionRef} id="portrait" className="portrait-section" aria-label="Arya">
      <div className="portrait-full">
        {status === "error" ? (
          <img src={aryaCutoutUrl} alt="Arya" className="portrait-canvas" />
        ) : (
          <canvas
            ref={canvasRef}
            className="portrait-canvas"
            aria-label="Arya portrait in terminal font"
          />
        )}
      </div>
    </section>
  );
}
