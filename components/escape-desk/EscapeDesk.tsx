// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import "./EscapeDesk.css";
import "../../tokens.css";

export type EscapeDeskProps = {
  /** Simulated traffic from 0 to 100; latency follows it. */
  traffic?: number;
  /** Counter: each change takes the service down for a few seconds. */
  crash?: number;
  /** Service name shown on the pill. */
  name?: string;
};

const P = "maito-escape-desk";
export const DEFAULT_NAME = "Payments";
const OUT = -34; /* px: where the dot rests once it has left the pill */
const ARC = 18; /* px: height of the hop over the edge */
const KICK = 230; /* px/s: counter-move before the hop */
const DOWN_MS = 6500;

export function EscapeDesk({ traffic = 55, crash = 0, name: NAME = DEFAULT_NAME }: EscapeDeskProps) {
  const latency = Math.round(48 + Math.max(0, Math.min(100, traffic)) * 2.4);
  const [down, setDown] = useState(false);
  const [recovered, setRecovered] = useState(0);
  const dot = useRef<HTMLSpanElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const first = useRef(latency).current;
  const sim = useRef({ x: 0, v: 0, n: latency, tx: 0, tn: latency, raf: 0, last: 0 });

  /* one loop for the dot spring and the rolling number; it stops when both rest */
  const run = () => {
    const s = sim.current;
    const paint = () => {
      const p = Math.max(0, Math.min(1, s.x / OUT));
      const sx = 1 + Math.min(0.35, Math.abs(s.v) / 900);
      if (dot.current) dot.current.style.transform = `translate(${s.x.toFixed(2)}px, ${(-ARC * Math.sin(Math.PI * p)).toFixed(2)}px) scale(${sx.toFixed(3)}, ${(1 / sx).toFixed(3)})`;
      if (num.current) num.current.textContent = String(Math.round(s.n));
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(s.raf);
      s.raf = 0; s.x = s.tx; s.v = 0; s.n = s.tn;
      paint();
      return;
    }
    if (s.raf) return;
    s.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - s.last) / 1000);
      s.last = now;
      s.v += (220 * (s.tx - s.x) - 17 * s.v) * dt;
      s.x += s.v * dt;
      s.n += (s.tn - s.n) * (1 - Math.exp(-dt * 9));
      const rest = Math.abs(s.tx - s.x) < 0.05 && Math.abs(s.v) < 1 && Math.abs(s.tn - s.n) < 0.5;
      if (rest) { s.x = s.tx; s.v = 0; s.n = s.tn; }
      paint();
      s.raf = rest ? 0 : requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  };

  const recover = () => { setDown(false); setRecovered((r) => r + 1); };

  const mounted = useRef(false);
  useEffect(() => {
    const s = sim.current;
    s.tx = down ? OUT : 0;
    if (mounted.current) { s.v += down ? KICK : -KICK; run(); }
    mounted.current = true;
    if (!down) return;
    const t = window.setTimeout(recover, DOWN_MS);
    return () => clearTimeout(t);
  }, [down]);

  useEffect(() => { sim.current.tn = latency; run(); }, [latency]);

  const seen = useRef(crash);
  useEffect(() => { if (crash !== seen.current) { seen.current = crash; setDown(true); } }, [crash]);

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  return (
    <div className={P}>
      <button
        type="button"
        className={`${P}-pill`}
        data-down={down ? "" : undefined}
        aria-pressed={down}
        aria-label={down ? `${NAME}, down` : `${NAME}, healthy, ${latency} ms`}
        onClick={() => (down ? recover() : setDown(true))}
      >
        {recovered > 0 && <span className={`${P}-flash`} key={recovered} aria-hidden="true" />}
        <span className={`${P}-slot`} aria-hidden="true">
          <span className={`${P}-dot`} ref={dot}><span className={`${P}-core`} /></span>
        </span>
        <span className={`${P}-name`} aria-hidden="true">{NAME}</span>
        <span className={`${P}-value`} aria-hidden="true">
          <span className={`${P}-ms`}><span className={`${P}-num`} ref={num}>{first}</span> ms</span>
          <span className={`${P}-off`}>Down</span>
        </span>
      </button>
      <div className={`${P}-live`} aria-live="polite">{down ? `${NAME} is down` : recovered > 0 ? `${NAME} is healthy` : ""}</div>
    </div>
  );
}
