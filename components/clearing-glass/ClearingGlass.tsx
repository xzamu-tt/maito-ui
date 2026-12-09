// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import "./ClearingGlass.css";
import "../../tokens.css";

export interface ClearingGlassProps {
  /** Name on the pane. */
  label?: string;
  /** How fast the work runs. */
  speed?: number;
  /** Change this number to run the work again. */
  replay?: number;
  className?: string;
}

const RUN_MS = 3200;
const REFOG_MS = 380;
const inOut = (k: number) => (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
/* Uneven but always-forward pace, so the work does not read as a timer. */
const pace = (k: number) => k + .06 * Math.sin(k * Math.PI * 4) * (1 - k);

export function ClearingGlass({
  label = "Deploy",
  speed = 1,
  replay = 0,
  className,
}: ClearingGlassProps) {
  const paneRef = useRef<HTMLButtonElement>(null);
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);
  const eng = useRef({ p: 0, k: 0, from: 0, raf: 0, last: 0, phase: "idle" as "idle" | "refog" | "run", speed: 1, pct: 0 });
  eng.current.speed = Math.max(.1, speed);

  const apply = (p: number) => {
    const e = eng.current, el = paneRef.current;
    e.p = p;
    if (el) {
      el.style.setProperty("--cg-p", p.toFixed(4));
      el.style.setProperty("--cg-blur", `${(Math.pow(1 - p, 1.5) * 5).toFixed(2)}px`);
    }
    const n = Math.round(p * 100);
    if (n !== e.pct) { e.pct = n; setPct(n); }
  };

  const frame = (now: number) => {
    const e = eng.current;
    e.raf = 0;
    const dt = Math.min(60, now - (e.last || now));
    e.last = now;
    if (e.phase === "refog") {
      e.k = Math.min(1, e.k + dt / REFOG_MS);
      apply(e.from * (1 - inOut(e.k)));
      if (e.k >= 1) { e.phase = "run"; e.k = 0; }
    } else if (e.phase === "run") {
      e.k = Math.min(1, e.k + dt * e.speed / RUN_MS);
      apply(e.k >= 1 ? 1 : pace(e.k));
      if (e.k >= 1) { e.phase = "idle"; e.last = 0; setDone(true); return; }
    } else { e.last = 0; return; }
    e.raf = requestAnimationFrame(frame);
  };

  const start = () => {
    const e = eng.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      e.phase = "idle";
      apply(1);
      setDone(true);
      return;
    }
    setDone(false);
    /* Mid-run or finished: the fog rolls back from where it is, then the work starts over. */
    e.from = e.p;
    e.k = 0;
    e.phase = e.p > .001 ? "refog" : "run";
    if (!e.raf) e.raf = requestAnimationFrame(frame);
  };

  useEffect(() => {
    const e = eng.current;
    start();
    return () => { cancelAnimationFrame(e.raf); e.raf = 0; e.last = 0; };
  }, [replay]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={["maito-clearing-glass-root", className ?? ""].filter(Boolean).join(" ")}>
      <button
        ref={paneRef}
        type="button"
        className={done ? "maito-clearing-glass-pane maito-clearing-glass-done" : "maito-clearing-glass-pane"}
        aria-label={`Run ${label} again`}
        onClick={start}
      >
        <span className="maito-clearing-glass-glass">
          <span className="maito-clearing-glass-text">
            <span className="maito-clearing-glass-label">{label}</span>
            <span className="maito-clearing-glass-value">{pct}<span className="maito-clearing-glass-unit">%</span></span>
          </span>
          <span className="maito-clearing-glass-fog" aria-hidden="true" />
          <span className="maito-clearing-glass-glint" aria-hidden="true" />
          <span className="maito-clearing-glass-check" aria-hidden="true">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3.5 8.5l3 3 6-7" />
            </svg>
          </span>
        </span>
      </button>
      <span className="maito-clearing-glass-sr" aria-live="polite">{done ? `${label} ready` : ""}</span>
    </div>
  );
}
