// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";
import "./HangingWeightGrid.css";
import "../../tokens.css";

const s = {
  root: "maito-hanging-weight-grid",
  rail: "maito-hanging-weight-grid-rail",
  pivot: "maito-hanging-weight-grid-pivot",
  thread: "maito-hanging-weight-grid-thread",
  glow: "maito-hanging-weight-grid-glow",
  drop: "maito-hanging-weight-grid-drop",
  card: "maito-hanging-weight-grid-card",
  sheet: "maito-hanging-weight-grid-sheet",
  value: "maito-hanging-weight-grid-value",
  held: "maito-hanging-weight-grid-held",
  readout: "maito-hanging-weight-grid-readout",
};

const MIN = 28; // thread length at value 0, px
const MAX = 170; // thread length at value 100, px
const SLACK = 34; // most the thread stretches past a limit
const TILT = 0.42; // largest drag angle, as sin

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const toLen = (v: number) => MIN + ((MAX - MIN) * clamp(v, 0, 100)) / 100;
const toValue = (len: number) => Math.round((clamp(len, MIN, MAX) - MIN) / (MAX - MIN) * 100);
/* past a limit the thread gives less and less */
const band = (len: number) => {
  if (len > MAX) return MAX + SLACK * (1 - 1 / ((len - MAX) / SLACK + 1));
  if (len < MIN) return MIN - (MIN - 8) * (1 - 1 / ((MIN - len) / 20 + 1));
  return len;
};

export type HangingWeightGridProps = {
  /** Starting value, 0 to 100. The thread length follows it. */
  value?: number;
  /** Pendulum sway after a release or a step. */
  swing?: boolean;
  /** Change this number to hang the weight again. */
  replay?: number;
  onValueChange?: (value: number) => void;
};

export function HangingWeightGrid({ value = 40, swing = true, replay = 0, onValueChange }: HangingWeightGridProps) {
  const [shown, setShown] = useState(() => Math.round(clamp(value, 0, 100)));
  const [held, setHeld] = useState(false);

  const pivotRef = useRef<HTMLDivElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const sim = useRef({ len: toLen(value), vLen: 0, ang: 0, vAng: 0, target: toLen(value), raf: 0, last: 0 });
  const drag = useRef<{ id: number; y0: number; len0: number; offX: number; t: number } | null>(null);
  const shownRef = useRef(shown);
  const swingRef = useRef(swing);
  swingRef.current = swing;
  const changeRef = useRef(onValueChange);
  changeRef.current = onValueChange;
  const firstRun = useRef(true);

  const paint = () => {
    const m = sim.current;
    if (pivotRef.current) pivotRef.current.style.transform = `rotate(${(-m.ang * 180) / Math.PI}deg)`;
    if (threadRef.current) threadRef.current.style.transform = `scaleY(${m.len})`;
    if (dropRef.current) dropRef.current.style.transform = `translateY(${m.len}px)`;
    const v = toValue(m.len);
    if (v !== shownRef.current) {
      shownRef.current = v;
      setShown(v);
    }
  };

  const still = () =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const tick = (now: number) => {
    const m = sim.current;
    const dt = Math.min(0.032, (now - m.last) / 1000 || 0.016);
    m.last = now;
    if (!drag.current) {
      /* thread: firm spring with one small overshoot */
      m.vLen += (-210 * (m.len - m.target) - 19 * m.vLen) * dt;
      m.len += m.vLen * dt;
      /* pendulum: slow, lightly damped; stiff and dead when swing is off */
      const k = swingRef.current ? 46 : 160;
      const c = swingRef.current ? 3.4 : 26;
      m.vAng += (-k * m.ang - c * m.vAng) * dt;
      m.ang += m.vAng * dt;
      const rest =
        Math.abs(m.len - m.target) < 0.1 && Math.abs(m.vLen) < 2 && Math.abs(m.ang) < 0.0015 && Math.abs(m.vAng) < 0.01;
      if (rest) {
        m.len = m.target;
        m.vLen = 0;
        m.ang = 0;
        m.vAng = 0;
        m.raf = 0;
        paint();
        return;
      }
    }
    paint();
    m.raf = drag.current ? 0 : requestAnimationFrame(tick);
  };

  const run = () => {
    const m = sim.current;
    if (still()) {
      m.len = m.target;
      m.vLen = 0;
      m.ang = 0;
      m.vAng = 0;
      paint();
      return;
    }
    if (!m.raf) {
      m.last = performance.now();
      m.raf = requestAnimationFrame(tick);
    }
  };

  const commit = (v: number) => {
    const next = clamp(Math.round(v), 0, 100);
    sim.current.target = toLen(next);
    changeRef.current?.(next);
  };

  useLayoutEffect(() => {
    paint();
    return () => cancelAnimationFrame(sim.current.raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* a new value or a replay continues from wherever the weight is now */
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (drag.current) return;
    sim.current.target = toLen(value);
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useEffect(() => {
    if (replay === 0 || drag.current) return;
    const m = sim.current;
    m.len = 8;
    m.vLen = 0;
    m.ang = swingRef.current ? 0.2 : 0;
    m.vAng = 0;
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replay]);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const m = sim.current;
    const box = pivotRef.current?.getBoundingClientRect();
    if (!box) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    cancelAnimationFrame(m.raf);
    m.raf = 0;
    drag.current = { id: e.pointerId, y0: e.clientY, len0: m.len, offX: e.clientX - m.len * Math.sin(m.ang), t: e.timeStamp };
    m.vLen = 0;
    m.vAng = 0;
    setHeld(true);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const m = sim.current;
    const len = band(d.len0 + (e.clientY - d.y0));
    const ang = Math.asin(clamp((e.clientX - d.offX) / Math.max(len, MIN), -TILT, TILT));
    const dt = Math.max(0.008, (e.timeStamp - d.t) / 1000);
    /* smoothed pointer velocity, handed to the springs on release */
    m.vLen = m.vLen * 0.4 + ((len - m.len) / dt) * 0.6;
    m.vAng = m.vAng * 0.4 + ((ang - m.ang) / dt) * 0.6;
    m.len = len;
    m.ang = ang;
    d.t = e.timeStamp;
    paint();
  };

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setHeld(false);
    const m = sim.current;
    if (e.timeStamp - d.t > 90) {
      m.vLen = 0;
      m.vAng = 0;
    }
    m.vLen = clamp(m.vLen, -1600, 1600);
    m.vAng = clamp(m.vAng, -9, 9);
    commit(toValue(m.len));
    run();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const now = toValue(sim.current.target);
    let next = now;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = now + 1;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = now - 1;
    else if (e.key === "PageDown") next = now + 10;
    else if (e.key === "PageUp") next = now - 10;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 100;
    else return;
    e.preventDefault();
    next = clamp(next, 0, 100);
    if (next === now) return;
    /* a step nudges the pendulum the way the weight is going */
    if (swingRef.current) sim.current.vAng += (next > now ? 1 : -1) * Math.min(1.4, 0.35 + Math.abs(next - now) * 0.05);
    commit(next);
    run();
  };

  /* one tap anywhere under the rail hangs the weight there, no drag needed */
  const onTap = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest(`.${s.card}`)) return;
    const box = pivotRef.current?.getBoundingClientRect();
    if (!box || e.clientY < box.top) return;
    commit(toValue(e.clientY - box.top - 32)); /* 32: half the card */
    run();
  };

  return (
    <div className={s.root} onClick={onTap}>
      <span className={`${s.readout}${held ? ` ${s.held}` : ""}`} aria-hidden="true">{shown}</span>
      <div className={s.rail} aria-hidden="true" />
      <div ref={pivotRef} className={s.pivot}>
        <div ref={threadRef} className={s.thread} aria-hidden="true">
          <div className={`${s.glow}${held ? ` ${s.held}` : ""}`} />
        </div>
        <div ref={dropRef} className={s.drop}>
          <div
            className={`${s.card}${held ? ` ${s.held}` : ""}`}
            role="slider"
            tabIndex={0}
            aria-label="Weight"
            aria-orientation="vertical"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={shown}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onKeyDown={onKey}
          >
            <div className={s.sheet}>
              <span className={s.value}>{shown}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
