// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./Misregister.css";
import "../../tokens.css";

const p = "maito-misregister";
const SEP = 128; /* px between the two passes when pulled apart */
const K = 260, C = 19; /* spring: stiffness, damping (slightly under-damped) */

export type MisregisterBase = "month" | "year";

export type MisregisterProps = {
  /** The earlier version the current number is compared against. */
  base?: MisregisterBase;
  /** Start with the two passes pulled apart. */
  separated?: boolean;
  /** Label above the number. */
  label?: string;
  /** The current value. */
  value?: number;
  /** The earlier value for each base. */
  earlier?: Record<MisregisterBase, number>;
  className?: string;
};

export const DEFAULT_VALUE = 1410;
export const DEFAULT_EARLIER: Record<MisregisterBase, number> = { month: 1240, year: 1120 };

const fmt = (v: number) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/* past the limits the drag follows with rising resistance */
const band = (t: number) => (t < 0 ? -(-t / (1 - 3 * t)) : t > 1 ? 1 + (t - 1) / (1 + 3 * (t - 1)) : t);
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const beforeStyle = (x: number) => ({ transform: `translate3d(${(-x * SEP).toFixed(2)}px,0,0)`, opacity: clamp(x * 3, 0, 1).toFixed(3) });
const nowStyle = (x: number) => ({ transform: `translate3d(${(Math.max(0, -x) * SEP).toFixed(2)}px,0,0)` });
const barStyle = (x: number) => ({ transform: `scaleX(${Math.max(0, x).toFixed(4)})`, opacity: clamp(x * 3, 0, 1).toFixed(3) });

export function Misregister({
  base = "month",
  separated = false,
  label = "Attendees",
  value: NOW = DEFAULT_VALUE,
  earlier: BEFORE = DEFAULT_EARLIER,
  className,
}: MisregisterProps) {
  const init = useRef(separated ? 1 : 0).current;
  const [open, setOpen] = useState(separated);
  const [dragging, setDragging] = useState(false);
  const [shown, setShown] = useState(BEFORE[base]);
  const shownRef = useRef(shown);
  const beforeEl = useRef<HTMLSpanElement>(null);
  const nowEl = useRef<HTMLSpanElement>(null);
  const barEl = useRef<HTMLSpanElement>(null);
  const sim = useRef({ x: init, v: 0, target: init, raf: 0, last: 0 });
  const drag = useRef<{ x0: number; t0: number; moved: boolean; lt: number; v: number } | null>(null);

  const paint = (x: number) => {
    const b = beforeEl.current, n = nowEl.current, r = barEl.current;
    if (!b || !n || !r) return;
    Object.assign(b.style, beforeStyle(x));
    Object.assign(n.style, nowStyle(x));
    Object.assign(r.style, barStyle(x));
  };

  const tick = (ts: number) => {
    const s = sim.current;
    const dt = s.last ? Math.min(0.032, (ts - s.last) / 1000) / 2 : 0.008;
    s.last = ts;
    for (let i = 0; i < 2; i++) {
      s.v += (-K * (s.x - s.target) - C * s.v) * dt;
      s.x += s.v * dt;
    }
    if (Math.abs(s.x - s.target) < 0.002 && Math.abs(s.v) < 0.02) {
      s.x = s.target; s.v = 0; s.raf = 0;
      paint(s.x);
      return;
    }
    paint(s.x);
    s.raf = requestAnimationFrame(tick);
  };

  /* spring to a pass position from wherever it is; kick = extra starting velocity */
  const go = (target: number, kick = 0) => {
    const s = sim.current;
    s.target = target;
    setOpen(target === 1);
    if (reduced()) { cancelAnimationFrame(s.raf); s.raf = 0; s.x = target; s.v = 0; paint(target); return; }
    s.v += kick;
    if (!s.raf) { s.last = 0; s.raf = requestAnimationFrame(tick); }
  };
  /* a tap or key first leans the other way, then goes */
  const flip = (target: number) => { if (target !== sim.current.target) go(target, target === 1 ? -2.4 : 2.4); };

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    go(separated ? 1 : 0);
  }, [separated]); // eslint-disable-line react-hooks/exhaustive-deps

  /* a new base rolls the earlier number from the value on screen */
  useEffect(() => {
    const from = shownRef.current, to = BEFORE[base];
    if (from === to) return;
    if (reduced()) { shownRef.current = to; setShown(to); return; }
    let raf = 0, t0 = 0;
    const step = (ts: number) => {
      if (!t0) t0 = ts;
      const q = Math.min(1, (ts - t0) / 600), e = 1 - Math.pow(1 - q, 3);
      shownRef.current = from + (to - from) * e;
      setShown(shownRef.current);
      if (q < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [base]);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button > 0) return;
    const s = sim.current;
    cancelAnimationFrame(s.raf);
    s.raf = 0; s.v = 0;
    drag.current = { x0: e.clientX, t0: s.x, moved: false, lt: e.timeStamp, v: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current, s = sim.current;
    if (!d) return;
    const dx = d.x0 - e.clientX;
    if (Math.abs(dx) > 3) d.moved = true;
    if (!d.moved) return;
    const x = band(d.t0 + dx / SEP), dt = (e.timeStamp - d.lt) / 1000;
    if (dt > 0) d.v = 0.6 * ((x - s.x) / dt) + 0.4 * d.v;
    d.lt = e.timeStamp;
    s.x = x;
    paint(x);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current, s = sim.current;
    if (!d) return;
    drag.current = null;
    setDragging(false);
    if (!d.moved && e.type === "pointerup") { flip(s.target === 1 ? 0 : 1); return; }
    const v = e.timeStamp - d.lt > 80 ? 0 : clamp(d.v, -8, 8);
    go(s.x + v * 0.12 > 0.5 ? 1 : 0, reduced() ? 0 : v);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = e.key, t = sim.current.target;
    if (k === " " || k === "Enter") flip(t === 1 ? 0 : 1);
    else if (k === "ArrowLeft" || k === "ArrowUp" || k === "End") flip(1);
    else if (k === "ArrowRight" || k === "ArrowDown" || k === "Home") flip(0);
    else return;
    e.preventDefault();
  };

  return (
    <div className={[p, className].filter(Boolean).join(" ")}>
      <div
        className={dragging ? `${p}-card ${p}-dragging` : `${p}-card`}
        role="switch"
        tabIndex={0}
        aria-checked={open}
        aria-label="Show earlier value"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
      >
        <span className={`${p}-label`}>{label}</span>
        <span className={`${p}-value`} aria-hidden="true">
          <span ref={barEl} className={`${p}-bar`} style={barStyle(init)} />
          <span ref={beforeEl} className={`${p}-before`} style={beforeStyle(init)}>{fmt(shown)}</span>
          <span ref={nowEl} className={`${p}-now`} style={nowStyle(init)}>{fmt(NOW)}</span>
        </span>
      </div>
      <div className={`${p}-sr`} aria-live="polite">
        {open ? `Before ${fmt(BEFORE[base])}, now ${fmt(NOW)}` : `Now ${fmt(NOW)}`}
      </div>
    </div>
  );
}
