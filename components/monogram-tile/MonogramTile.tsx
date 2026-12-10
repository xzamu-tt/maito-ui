// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import "./MonogramTile.css";
import "../../tokens.css";

export interface MonogramTileProps {
  /** One or two letters drawn on the tile. */
  mono?: string;
  /** Tile edge in px. */
  size?: number;
}

const TOTAL = 5;
const START = 3;
/** Inter cap height / em. */
const CAP = 0.727;
const REST_AMP = 1.4;
/* one unit-high wave, 40 units per period, with a deep body under it */
let WAVE = "M-10 0";
for (let x = -5; x <= 150; x += 5) WAVE += `L${x} ${Math.sin((x / 40) * 2 * Math.PI).toFixed(3)}`;
WAVE += "L150 120L-10 120Z";

export function MonogramTile({ mono = "P", size = 72 }: MonogramTileProps) {
  const id = "mt" + useId().replace(/[^A-Za-z0-9_-]/g, "");
  const [done, setDone] = useState(START);
  const [pressed, setPressed] = useState(false);
  const liquidRef = useRef<SVGGElement>(null);
  const sim = useRef({ x: START / TOTAL, v: 0, slosh: 0, phase: 0, raf: 0, last: 0 });

  const fs = mono.length > 1 ? 52 : 84;
  const cap = fs * CAP;
  const base = 50 + cap / 2;
  /* level 0 hides the liquid under the baseline; 1 covers the cap plus the wave */
  const place = (level: number, amp: number, phase: number) =>
    `translate(${(-phase).toFixed(2)} ${(base + 3 - level * (cap + 9)).toFixed(2)}) scale(1 ${amp.toFixed(3)})`;

  /* pressing dips the surface a little (anticipation); the new level is the spring target */
  const target = done / TOTAL - (pressed ? 0.05 : 0);

  useEffect(() => {
    const s = sim.current;
    const el = liquidRef.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(s.raf);
      s.raf = 0; s.x = done / TOTAL; s.v = 0; s.slosh = 0;
      el.setAttribute("transform", place(s.x, REST_AMP, s.phase));
      return;
    }
    const frame = (now: number) => {
      const dt = Math.min(0.032, (now - s.last) / 1000);
      s.last = now;
      /* underdamped spring: overshoots the new level, then comes to rest */
      s.v += (180 * (target - s.x) - 13 * s.v) * dt;
      s.x += s.v * dt;
      s.slosh = Math.max(s.slosh * Math.exp(-3.4 * dt), Math.min(1, Math.abs(s.v) * 1.6));
      s.phase = (s.phase + 70 * s.slosh * dt) % 40;
      if (Math.abs(s.v) < 0.002 && Math.abs(target - s.x) < 0.0005 && s.slosh < 0.01) {
        s.x = target; s.v = 0; s.slosh = 0; s.raf = 0;
        el.setAttribute("transform", place(s.x, REST_AMP, s.phase));
        return;
      }
      el.setAttribute("transform", place(s.x, REST_AMP + 4.2 * s.slosh, s.phase));
      s.raf = requestAnimationFrame(frame);
    };
    if (!s.raf && (s.x !== target || s.v !== 0)) {
      s.last = performance.now();
      s.raf = requestAnimationFrame(frame);
    } else if (s.raf) {
      /* already moving: continue from the current position toward the new target */
      cancelAnimationFrame(s.raf);
      s.raf = requestAnimationFrame(frame);
    }
    return () => { cancelAnimationFrame(s.raf); s.raf = 0; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, base, cap]);

  const full = done >= TOTAL;
  const text = (
    <text x="50" y={base} textAnchor="middle" fontWeight="600" fontSize={fs} letterSpacing={mono.length > 1 ? -2 : 0}>{mono}</text>
  );

  return (
    <span className="maito-monogram-tile-root">
      <button
        type="button"
        className={`maito-monogram-tile-mt${pressed ? " maito-monogram-tile-pressed" : ""}${full ? " maito-monogram-tile-full" : ""}`}
        style={{ "--mt-s": `${size}px` } as CSSProperties}
        aria-label={`${mono} progress, add step`}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onPointerLeave={() => setPressed(false)}
        onPointerCancel={() => setPressed(false)}
        onKeyDown={e => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) setPressed(true); }}
        onKeyUp={() => setPressed(false)}
        onBlur={() => setPressed(false)}
        onClick={() => setDone(d => (d >= TOTAL ? 0 : d + 1))}
      >
        <svg className="maito-monogram-tile-svg" viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <clipPath id={`g${id}`}>{text}</clipPath>
            <linearGradient id={`a${id}`} gradientUnits="userSpaceOnUse" x1="22" y1="14" x2="78" y2="86">
              <stop offset="0" style={{ stopColor: "var(--mt-bg)" }} />
              <stop offset=".28" style={{ stopColor: "var(--mt-haze)" }} />
              <stop offset=".64" style={{ stopColor: "var(--mt-orchid)" }} />
              <stop offset="1" style={{ stopColor: "var(--mt-indigo)" }} />
            </linearGradient>
          </defs>
          <g className="maito-monogram-tile-glass">{text}</g>
          <g clipPath={`url(#g${id})`}>
            <g ref={liquidRef} transform={place(START / TOTAL, REST_AMP, 0)}>
              <path className="maito-monogram-tile-liquid" d={WAVE} />
            </g>
            <rect className="maito-monogram-tile-aurora" width="100" height="100" fill={`url(#a${id})`} />
          </g>
        </svg>
      </button>
      <span className="maito-monogram-tile-live" aria-live="polite">{done} of {TOTAL}</span>
    </span>
  );
}

export default MonogramTile;
