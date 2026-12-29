// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./InkSealConfirm.css";
import "../../tokens.css";

export type InkSealMode = "approve" | "paid" | "receive";

export interface InkSealConfirmProps {
  /** What the seal confirms. */
  mode?: InkSealMode;
  /** How long to hold the seal before it stamps, in milliseconds. */
  holdMs?: number;
  /** Change this number to reset the seal. */
  clear?: number;
  /** Called with the mode when the seal stamps. */
  onStamp?: (mode: InkSealMode) => void;
  className?: string;
}

const MODES: Record<InkSealMode, { verb: string; past: string; icon: string }> = {
  approve: { verb: "approve", past: "Approved", icon: "M5 12.5l4.5 4.5L19 7" },
  paid: { verb: "mark paid", past: "Paid", icon: "M12 3v18M16.5 7.5c-1-1.4-2.6-2-4.5-2-2.5 0-4 1.3-4 3.2 0 4.3 9 2.3 9 6.8 0 2-1.8 3.3-4.5 3.3-2 0-3.8-.8-4.8-2.3" },
  receive: { verb: "receive", past: "Received", icon: "M12 3v11M7.5 9.5L12 14l4.5-4.5M4 15v5h16v-5" },
};

export function InkSealConfirm({
  mode = "approve",
  holdMs = 900,
  clear = 0,
  onStamp,
  className,
}: InkSealConfirmProps) {
  const [holding, setHolding] = useState(false);
  const [done, setDone] = useState(false);
  const [say, setSay] = useState("");
  const sealRef = useRef<HTMLSpanElement>(null);
  /* p = how much ink has welled up, 0..1. One loop moves it, so every change starts from where it is. */
  const eng = useRef({ p: 0, dir: 0, last: 0, raf: 0, done: false });
  /* A finger on a confirmed seal only undoes it on release, so a swipe that scrolls the page leaves it. */
  const undo = useRef(false);
  const live = useRef({ mode, holdMs, onStamp });
  live.current = { mode, holdMs, onStamp };
  const m = MODES[mode];

  const paint = () => sealRef.current?.style.setProperty("--isc-p", eng.current.p.toFixed(4));

  const tick = (now: number) => {
    const e = eng.current, dt = Math.min(48, now - e.last);
    e.last = now;
    if (e.dir > 0) {
      e.p = Math.min(1, e.p + dt / Math.max(200, live.current.holdMs));
      if (e.p >= 1) {
        e.dir = 0; e.done = true;
        paint();
        setHolding(false); setDone(true);
        setSay(MODES[live.current.mode].past);
        live.current.onStamp?.(live.current.mode);
        return;
      }
    } else {
      e.p *= Math.exp(-dt / 90);
      if (e.p < .004) { e.p = 0; e.dir = 0; paint(); return; }
    }
    paint();
    e.raf = requestAnimationFrame(tick);
  };
  const run = (dir: number) => {
    const e = eng.current;
    cancelAnimationFrame(e.raf);
    e.dir = dir;
    if (dir < 0 && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { e.p = 0; e.dir = 0; paint(); return; }
    e.last = performance.now();
    e.raf = requestAnimationFrame(tick);
  };

  const reset = (msg: string) => {
    const e = eng.current;
    if (!e.done && e.p === 0) return;
    e.done = false;
    setDone(false); setHolding(false); setSay(msg);
    run(-1);
  };
  const begin = () => {
    const e = eng.current;
    if (e.done) { reset("Undone"); return; }
    if (e.dir > 0) return;
    setHolding(true);
    run(1);
  };
  const end = () => {
    undo.current = false;
    if (eng.current.dir <= 0) return;
    setHolding(false);
    run(-1);
  };

  useEffect(() => () => cancelAnimationFrame(eng.current.raf), []);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    reset("Reset");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clear]);

  const onKeyDown = (ev: KeyboardEvent<HTMLButtonElement>) => {
    if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); if (!ev.repeat) begin(); }
    if (ev.key === "Escape") end();
  };

  const cls = ["maito-ink-seal-confirm", holding && "maito-ink-seal-confirm-hold", done && "maito-ink-seal-confirm-done", className].filter(Boolean).join(" ");

  return (
    <div className={cls}>
      <button
        type="button"
        className="maito-ink-seal-confirm-button"
        aria-label={done ? `${m.past}, press to undo` : `Hold to ${m.verb}`}
        aria-pressed={done}
        onPointerDown={ev => { if (ev.button) return; ev.currentTarget.setPointerCapture(ev.pointerId); if (eng.current.done) undo.current = true; else begin(); }}
        onPointerUp={() => { if (undo.current) reset("Undone"); end(); }}
        onPointerCancel={end}
        onKeyDown={onKeyDown}
        onKeyUp={ev => { if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); end(); } }}
        onBlur={end}
        onClick={ev => ev.preventDefault()}
        onContextMenu={ev => ev.preventDefault()}
      >
        <span ref={sealRef} className="maito-ink-seal-confirm-seal" aria-hidden="true">
          <span className="maito-ink-seal-confirm-ink" />
          <span className="maito-ink-seal-confirm-ring" />
          <span className="maito-ink-seal-confirm-gauge" />
          <svg className="maito-ink-seal-confirm-glyph" viewBox="0 0 24 24"><path d={m.icon} /></svg>
          <svg className="maito-ink-seal-confirm-glyph maito-ink-seal-confirm-glyph-on" viewBox="0 0 24 24"><path d={m.icon} /></svg>
        </span>
        <span className="maito-ink-seal-confirm-label" aria-hidden="true">
          <span className="maito-ink-seal-confirm-ask">Hold to {m.verb}</span>
          <span className="maito-ink-seal-confirm-past">{m.past}</span>
        </span>
      </button>
      <span className="maito-ink-seal-confirm-sr" aria-live="polite">{say}</span>
    </div>
  );
}
