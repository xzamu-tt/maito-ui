// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "./RewindRollToast.css";
import "../../tokens.css";

const p = "maito-rewind-roll-toast";

export type RewindRollToastProps = {
  open?: boolean;
  message?: string;
  actionLabel?: string;
  doneLabel?: string;
  duration?: number;
  onUndo?: () => void;
  onExpire?: () => void;
  onClose?: () => void;
};

type Phase = "arm" | "count" | "done" | "expired" | "out" | "closed";

const ARRIVE = 460, REST = 1700, OUT = 200, REARM = 400, MIN = 5000;

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return reduced;
}

export function RewindRollToast({
  open,
  message = "Moved to trash · 3 files",
  actionLabel = "Undo",
  doneLabel = "Restored",
  duration = 6000,
  onUndo,
  onExpire,
  onClose,
}: RewindRollToastProps) {
  const shown = open ?? true;
  const dur = Math.max(MIN, duration);
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>(shown ? "arm" : "closed");
  const [hold, setHold] = useState(false);
  // Uncontrolled: the window waits, full, until the toast is first left after a hover, tap or focus.
  const [waiting, setWaiting] = useState(open === undefined);
  const [from, setFrom] = useState(1);
  const [left, setLeft] = useState(Math.ceil(dur / 1000));
  const root = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const undone = useRef(false);
  const cb = useRef({ onUndo, onExpire, onClose });
  cb.current = { onUndo, onExpire, onClose };

  const live = phase === "count";
  const done = phase === "done";
  const state = live && (hold || waiting) ? "hold" : phase;

  useEffect(() => {
    setPhase((ph) => {
      if (shown) return ph === "closed" || ph === "out" ? "arm" : ph;
      return ph === "closed" ? ph : "out";
    });
  }, [shown]);

  useEffect(() => {
    let t = 0;
    const after = (ms: number, next: () => void) => (t = window.setTimeout(next, ms));
    // The window opens once the toast has landed.
    if (phase === "arm") after(reduced ? 0 : ARRIVE, () => setPhase("count"));
    if (phase === "count" && !hold && !waiting) after(dur, () => { setPhase("expired"); cb.current.onExpire?.(); });
    if (phase === "done") after(REST, () => setPhase("out"));
    // Uncontrolled: an expired toast stays at rest instead of cycling on its own.
    if (phase === "expired" && open !== undefined) after(REST, () => setPhase("out"));
    if (phase === "out") after(OUT, () => { setPhase("closed"); cb.current.onClose?.(); });
    if (phase === "closed" && open === undefined && undone.current) {
      undone.current = false;
      after(REARM, () => setPhase("arm"));
    }
    return () => window.clearTimeout(t);
  }, [phase, hold, waiting, dur, reduced, open]);

  // Reduced motion: the line does not move, so the time left is a number.
  useEffect(() => {
    if (!reduced || phase !== "count") return;
    const start = performance.now();
    const tick = () => setLeft(Math.max(1, Math.ceil((dur - (performance.now() - start)) / 1000)));
    tick();
    if (hold || waiting) return;
    const t = window.setInterval(tick, 250);
    return () => window.clearInterval(t);
  }, [reduced, phase, hold, waiting, dur]);

  const undo = () => {
    if (!live) return;
    // The rewind starts from where the line is right now.
    const m = fill.current ? getComputedStyle(fill.current).transform.match(/matrix\(([^,]+)/) : null;
    const now = m ? Number(m[1]) : 1;
    setFrom(Number.isFinite(now) ? now : 1);
    setHold(false);
    setWaiting(false);
    undone.current = true;
    setPhase("done");
    cb.current.onUndo?.();
  };

  useEffect(() => {
    if (!live) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (phase === "closed") return null;

  return (
    <div
      ref={root}
      className={p}
      data-state={state}
      role="status"
      aria-live="polite"
      style={{ "--rrt-dur": `${dur}ms`, "--rrt-from": from } as CSSProperties}
      onPointerEnter={() => live && setHold(true)}
      onPointerLeave={() => { setHold(false); setWaiting(false); }}
      onFocus={() => live && setHold(true)}
      onBlur={(e) => {
        if (!root.current?.contains(e.relatedTarget as Node | null)) { setHold(false); setWaiting(false); }
      }}
    >
      <span className={`${p}-text`}>
        <span className={`${p}-msg`} aria-hidden={done || undefined}>{message}</span>
        <span className={`${p}-done`}>{done ? doneLabel : null}</span>
      </span>
      {reduced && live && (
        <span className={`${p}-secs`} aria-hidden="true">{left} s</span>
      )}
      <button type="button" className={`${p}-undo`} disabled={!live} onClick={undo}>
        <span className={`${p}-label`}>{actionLabel}</span>
        <span className={`${p}-check`} aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 8.5l3.2 3.2L13 4.5" />
          </svg>
        </span>
      </button>
      <span className={`${p}-track`} aria-hidden="true">
        <span ref={fill} className={`${p}-fill`} />
      </span>
    </div>
  );
}

export default RewindRollToast;
