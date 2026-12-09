// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./UnravelingStripesCountdown.css";
import "../../tokens.css";

const p = "maito-unraveling-stripes-countdown";
const CAP = 10;
const SLOTS = Array.from({ length: CAP + 1 }, (_, i) => i);

export type UnravelingStripesCountdownVariant = "block" | "inline";

export type UnravelingStripesCountdownProps = {
  /** Stacked stripes above the number, or a compact row beside it. */
  variant?: UnravelingStripesCountdownVariant;
  /** Minutes left at the start, 0 to 10. One stripe is one minute. */
  minutes?: number;
  /** Count down on its own. */
  running?: boolean;
  /** Milliseconds per stripe while running. */
  interval?: number;
  /** Minutes knitted back by a press. */
  extend?: number;
  /** Called with the minutes left after every change. */
  onChange?: (minutes: number) => void;
  className?: string;
};

export function UnravelingStripesCountdown({
  variant = "block",
  minutes = 6,
  running = true,
  interval = 2400,
  extend = 3,
  onChange,
  className,
}: UnravelingStripesCountdownProps) {
  const clampN = (v: number) => Math.max(0, Math.min(CAP, Math.round(v)));
  /* edge = the count before the last change; it orders the stagger */
  const [s, setS] = useState(() => ({ n: clampN(minutes), edge: clampN(minutes) }));
  const [say, setSay] = useState("");
  const stripes = useRef<HTMLSpanElement>(null);
  const nRef = useRef(s.n);
  const lastSaid = useRef("");
  const n = s.n;
  const inline = variant === "inline";
  const ext = Math.max(1, Math.round(extend));
  const room = Math.min(ext, CAP - n);

  const set = (v: number) => {
    const prev = nRef.current, next = clampN(v);
    if (next === prev) return;
    nRef.current = next;
    setS({ n: next, edge: prev });
    onChange?.(next);
    /* follow-through: the block gives toward the pulled strand, then rests */
    const el = stripes.current;
    if (el && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const d = next < prev ? 3 : -2, at = (k: number) => (inline ? `translateY(${-d * k}px)` : `translateX(${d * k}px)`);
      el.animate([{ transform: "none" }, { transform: at(1), offset: 0.4 }, { transform: at(-0.3), offset: 0.75 }, { transform: "none" }],
        { duration: 520, delay: 260, easing: "ease-in-out" });
    }
    const line = next === 0 ? "Time's up" : next > prev ? `Extended to ${next} minutes`
      : next <= 3 ? `${next} minute${next === 1 ? "" : "s"} left` : "";
    if (line && line !== lastSaid.current) { setSay(line); lastSaid.current = line; }
  };

  useEffect(() => { set(minutes); }, [minutes]); // eslint-disable-line react-hooks/exhaustive-deps

  /* one stripe per tick while running */
  useEffect(() => {
    if (!running || n === 0) return;
    const t = window.setTimeout(() => set(nRef.current - 1), Math.max(200, interval));
    return () => window.clearTimeout(t);
  }, [n, running, interval]); // eslint-disable-line react-hooks/exhaustive-deps

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowUp" || e.key === "ArrowRight") { e.preventDefault(); set(nRef.current + 1); }
    else if (e.key === "ArrowDown" || e.key === "ArrowLeft") { e.preventDefault(); set(nRef.current - 1); }
  };

  return (
    <div className={[p, `${p}-${variant}`, className].filter(Boolean).join(" ")}>
      <button
        type="button"
        className={`${p}-block`}
        aria-label={room ? `Extend ${room} minute${room > 1 ? "s" : ""}` : "Timer is full"}
        aria-disabled={room ? undefined : "true"}
        onClick={() => set(nRef.current + ext)}
        onKeyDown={onKey}
      >
        <span ref={stripes} className={`${p}-stripes`} aria-hidden="true">
          {SLOTS.slice(0, CAP).map(i => {
            const step = n < s.edge ? s.edge - 1 - i : i - s.edge;
            return (
              <span key={i} className={`${p}-slot`}>
                <span className={`${p}-stripe`} data-on={i < n} style={{ "--usc-d": `${Math.max(0, step) * 40}ms` } as CSSProperties} />
              </span>
            );
          })}
        </span>
        <span className={`${p}-count`} aria-hidden="true">
          <span className={`${p}-window`}>
            <span className={`${p}-roll`} style={{ transform: `translateY(${-n * 1.25}em)` }}>
              {SLOTS.map(i => <span key={i} className={`${p}-digit`}>{i}</span>)}
            </span>
          </span>
          <span className={`${p}-unit`}>min</span>
        </span>
      </button>
      <span className={`${p}-sr`} role="timer">{n} minute{n === 1 ? "" : "s"} left</span>
      <p className={`${p}-sr`} aria-live="polite">{say}</p>
    </div>
  );
}
