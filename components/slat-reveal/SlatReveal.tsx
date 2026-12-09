// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "./SlatReveal.css";
import "../../tokens.css";

const s = {
  root: "maito-slat-reveal-root",
  veil: "maito-slat-reveal-veil",
  face: "maito-slat-reveal-face",
  value: "maito-slat-reveal-value",
  label: "maito-slat-reveal-label",
  amount: "maito-slat-reveal-amount",
  slats: "maito-slat-reveal-slats",
  slat: "maito-slat-reveal-slat",
  cap: "maito-slat-reveal-cap",
  live: "maito-slat-reveal-live",
};

export interface SlatRevealProps {
  /** Number of slats covering the value, 5 to 9. */
  slats?: number;
  /** Action counter: each increase covers the value again. */
  cover?: number;
  className?: string;
}

const MIN = 5, MAX = 9, STAGGER = 35, SPREAD = 8;

export function SlatReveal({ slats: slatsProp = 5, cover = 0, className }: SlatRevealProps) {
  const count = Math.min(MAX, Math.max(MIN, Math.round(slatsProp)));
  const [open, setOpen] = useState(false);

  /* a new slat count covers the value again */
  const [lastCount, setLastCount] = useState(count);
  if (count !== lastCount) { setLastCount(count); setOpen(false); }

  /* "cover again" action */
  const lastCover = useRef(cover);
  useEffect(() => {
    if (cover === lastCover.current) return;
    lastCover.current = cover;
    setOpen(false);
  }, [cover]);

  const mid = (count - 1) / 2;

  return (
    <div className={[s.root, className].filter(Boolean).join(" ")}>
      <button
        className={s.veil}
        type="button"
        aria-pressed={open}
        aria-label={open ? "Hide balance" : "Show balance"}
        {...(open ? { "data-open": "" } : {})}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => { if (e.key === "Escape" && open) { e.preventDefault(); setOpen(false); } }}
      >
        <span className={s.face} aria-hidden="true">
          <span className={s.value}>
            <span className={s.label}>Balance</span>
            <span className={s.amount}>$24,580.00</span>
          </span>
          <span className={s.slats}>
            {Array.from({ length: count }, (_, i) => {
              const dist = Math.abs(i - mid);
              const style = {
                "--sr-x": `${(i - mid) * SPREAD}px`,
                "--sr-turn": `${i < mid ? -80 : 80}deg`,
                "--sr-out": `${dist * STAGGER}ms`,
                "--sr-in": `${(mid - dist) * STAGGER}ms`,
              } as CSSProperties;
              return <span key={i} className={s.slat} style={style} />;
            })}
          </span>
          <span className={s.cap}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
              <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
              <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
              <path d="m2 2 20 20" />
            </svg>
          </span>
        </span>
      </button>
      <span className={s.live} aria-live="polite">{open ? "Balance $24,580.00" : "Balance hidden"}</span>
    </div>
  );
}

export default SlatReveal;
