// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import "./SustainedNote.css";
import "../../tokens.css";

const p = "maito-sustained-note";

export type SustainedNoteAction = "delete" | "publish";

export type SustainedNoteProps = {
  /** What the hold confirms. */
  action?: SustainedNoteAction;
  /** Seconds to hold, 0.8 to 3. */
  duration?: number;
  /** Called when the hold completes. */
  onConfirm?: () => void;
  /** Pill text while waiting; defaults to the action's own words. */
  holdLabel?: string;
  /** Pill text once confirmed; defaults to the action's own words. */
  doneLabel?: string;
  className?: string;
};

export const ACTIONS = {
  delete: { hold: "Hold to delete", done: "Deleted", icon: "M7 2h6v2h4v2H3V4h4zM4.5 7h11l-1 11h-9z" },
  publish: { hold: "Hold to publish", done: "Published", icon: "M2 9.2 18 2l-5.5 16-3-6.3zM9.5 11.7 18 2" },
};

type Phase = "idle" | "holding" | "rewind" | "done" | "settle";

export function SustainedNote({
  action = "delete",
  duration = 1.2,
  onConfirm,
  holdLabel,
  doneLabel,
  className,
}: SustainedNoteProps) {
  const dur = Math.round(Math.max(0.8, Math.min(3, duration)) * 10) / 10;
  const [phase, setPhase] = useState<Phase>("idle");
  const [say, setSay] = useState("");
  const fill = useRef<HTMLSpanElement>(null);
  const st = useRef({ phase: "idle" as Phase, p: 0, v: 0, last: 0, raf: 0, halfSaid: false, timer: 0 });
  const props = useRef({ dur, onConfirm, done: doneLabel ?? ACTIONS[action].done });
  props.current = { dur, onConfirm, done: doneLabel ?? ACTIONS[action].done };

  const go = (ph: Phase) => { st.current.phase = ph; setPhase(ph); };
  const draw = () => {
    if (fill.current) fill.current.style.transform = `translateX(${(-(1 - st.current.p) * 101).toFixed(2)}%)`;
  };

  const frame = (now: number) => {
    const s = st.current, dt = Math.min(0.05, (now - s.last) / 1000);
    s.last = now;
    if (s.phase === "holding") {
      s.v = 1 / props.current.dur;
      s.p = Math.min(1, s.p + s.v * dt);
      if (!s.halfSaid && s.p >= 0.5) { s.halfSaid = true; setSay("Halfway"); }
      if (s.p >= 1) {
        go("done");
        setSay(props.current.done);
        props.current.onConfirm?.();
        s.timer = window.setTimeout(() => {
          go("settle");
          s.timer = window.setTimeout(() => { s.p = 0; s.v = 0; draw(); go("idle"); }, 720);
        }, 2400);
      }
    } else if (s.phase === "rewind") {
      /* critically damped spring to zero: the fill keeps its speed, then falls back */
      const k = 260, c = 2 * Math.sqrt(k);
      s.v += (-k * s.p - c * s.v) * dt;
      s.p = Math.min(1, s.p + s.v * dt);
      if (s.p <= 0.001 && Math.abs(s.v) < 0.05) { s.p = 0; s.v = 0; go("idle"); }
    }
    draw();
    s.raf = s.phase === "holding" || s.phase === "rewind" ? requestAnimationFrame(frame) : 0;
  };

  const begin = () => {
    const s = st.current;
    if (s.phase !== "idle" && s.phase !== "rewind") return;
    s.halfSaid = s.p >= 0.5;
    s.last = performance.now();
    go("holding");
    cancelAnimationFrame(s.raf);
    s.raf = requestAnimationFrame(frame);
  };
  const release = () => {
    if (st.current.phase !== "holding") return;
    go("rewind");
    setSay("Cancelled");
  };

  /* a new action or length starts over */
  useEffect(() => {
    const s = st.current;
    window.clearTimeout(s.timer); cancelAnimationFrame(s.raf);
    s.raf = 0; s.p = 0; s.v = 0;
    draw(); go("idle");
    return () => { window.clearTimeout(s.timer); cancelAnimationFrame(s.raf); };
  }, [action, dur]); // eslint-disable-line react-hooks/exhaustive-deps

  const a = { ...ACTIONS[action], hold: holdLabel ?? ACTIONS[action].hold, done: doneLabel ?? ACTIONS[action].done };
  const done = phase === "done";
  const state = phase === "holding" ? ` ${p}-held` : phase === "settle" ? ` ${p}-back` : "";

  return (
    <div className={className ? `${p} ${className}` : p}>
      <button
        type="button"
        className={`${p}-panel${state}`}
        data-state={phase}
        onPointerDown={e => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); begin(); }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onContextMenu={e => e.preventDefault()}
        onKeyDown={e => {
          if (e.key === "Escape") { release(); return; }
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault(); if (!e.repeat) begin();
        }}
        onKeyUp={e => { if (e.key === "Enter" || e.key === " ") release(); }}
        onBlur={release}
      >
        <span className={`${p}-shadow`} aria-hidden="true" />
        <span className={`${p}-track`} aria-hidden="true"><span ref={fill} className={`${p}-fill`} /></span>
        <span key={done ? "dk" : "ak"} className={`${p}-knob`} aria-hidden="true">
          {done ? (
            <svg viewBox="0 0 20 20"><path className={`${p}-stroke`} d="M4.5 10.5 8.4 14.2 15.5 6" /></svg>
          ) : action === "delete" ? (
            <svg viewBox="0 0 20 20"><path className={`${p}-solid`} d={a.icon} /></svg>
          ) : (
            <svg viewBox="0 0 20 20"><path className={`${p}-stroke`} d={a.icon} /></svg>
          )}
        </span>
        <span key={done ? "dw" : "aw"} className={`${p}-word`}>{done ? a.done : a.hold}</span>
      </button>
      <span className={`${p}-sr`} aria-live="assertive">{say}</span>
    </div>
  );
}
