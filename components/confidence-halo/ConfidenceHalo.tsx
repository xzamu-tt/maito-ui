// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import "./ConfidenceHalo.css";
import "../../tokens.css";

export type ConfidenceHaloProps = {
  /** Confidence in percent. */
  confidence?: number;
  /** Pill text. */
  text?: string;
  /** Below this percent the ring loses its aurora. */
  threshold?: number;
};

const ARC = "M10 84 A120 18 0 0 0 250 84";
const STIFF = 180;
const DAMP = 20;
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

export function ConfidenceHalo({
  confidence = 82,
  text = "Move standup to Thursday",
  threshold = 50,
}: ConfidenceHaloProps) {
  const conf = clamp(Math.round(confidence), 0, 100);
  const summary = `${conf}% confidence`;
  const gid = useId();

  const [shown, setShown] = useState(0);
  const [said, setSaid] = useState("");
  const arcRef = useRef<SVGGElement>(null);
  const sim = useRef({ x: 0, v: 0, to: 0, from: 0, raf: 0, last: 0, started: false });

  const paint = () => {
    const s = sim.current, g = arcRef.current;
    if (g) {
      const d = clamp(s.x, 0, 100);
      g.style.opacity = d < 0.5 ? "0" : "1";
      g.querySelectorAll("path").forEach((p) => { p.style.strokeDashoffset = String(100 - d); });
    }
    setShown(Math.round(clamp(s.x, Math.min(s.from, s.to), Math.max(s.from, s.to))));
  };

  /* one spring owns the arc and the number; it stops when it rests */
  const run = () => {
    const s = sim.current;
    if (s.raf) return;
    s.last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - s.last) / 1000);
      s.last = now;
      s.v += (-STIFF * (s.x - s.to) - DAMP * s.v) * dt;
      s.x += s.v * dt;
      const rest = Math.abs(s.x - s.to) < 0.05 && Math.abs(s.v) < 0.05;
      if (rest) { s.x = s.to; s.v = 0; }
      paint();
      s.raf = rest ? 0 : requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  };

  /* retarget from the current position; a small counter-move comes first */
  const aim = (to: number) => {
    const s = sim.current;
    const d = to - s.x;
    s.from = s.x;
    s.to = to;
    s.v -= Math.sign(d) * Math.min(Math.abs(d), 30) * 2;
    run();
  };

  useEffect(() => {
    const s = sim.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      s.x = s.to = s.from = conf;
      s.v = 0;
      s.started = true;
      paint();
      return;
    }
    if (s.started) { aim(conf); setSaid(summary); return; }
    const t = window.setTimeout(() => { s.started = true; aim(conf); }, 380);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conf]);

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  /* release: the arc dips and springs back */
  const nudge = () => {
    const s = sim.current;
    if (!s.started || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    s.from = 0;
    s.v -= 70;
    run();
  };

  return (
    <div className={`maito-confidence-halo${conf < threshold ? " maito-confidence-halo-doubt" : ""}`}>
      <div
        className="maito-confidence-halo-meter"
        role="meter"
        tabIndex={0}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={conf}
        aria-valuetext={summary}
        aria-label={text || "Confidence"}
        onPointerUp={nudge}
      >
        <svg className="maito-confidence-halo-ring" viewBox="0 10 340 105" aria-hidden="true">
          <path className="maito-confidence-halo-back" d="M250 84 A120 18 0 0 0 10 84" />
        </svg>
        <div className="maito-confidence-halo-pill"><span>{text}</span></div>
        <svg className="maito-confidence-halo-ring" viewBox="0 10 340 105" aria-hidden="true">
          <defs>
            <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1="10" y1="0" x2="250" y2="0">
              <stop className="maito-confidence-halo-s1" offset="0" />
              <stop className="maito-confidence-halo-s2" offset=".55" />
              <stop className="maito-confidence-halo-s3" offset="1" />
            </linearGradient>
          </defs>
          <path className="maito-confidence-halo-track" d={ARC} />
          <g ref={arcRef} style={{ opacity: 0 }}>
            <path className="maito-confidence-halo-fill maito-confidence-halo-dim" pathLength={100} d={ARC} style={{ strokeDashoffset: 100 }} />
            <path className="maito-confidence-halo-fill maito-confidence-halo-aurora" pathLength={100} d={ARC} stroke={`url(#${gid})`} style={{ strokeDashoffset: 100 }} />
          </g>
        </svg>
        <div className="maito-confidence-halo-figure" aria-hidden="true">
          <span className="maito-confidence-halo-num">{shown}</span>
          <span className="maito-confidence-halo-unit">%</span>
        </div>
      </div>
      <div className="maito-confidence-halo-sr" aria-live="polite">{said}</div>
    </div>
  );
}
