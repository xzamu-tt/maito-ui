// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import "./RangeCapsule.css";
import "../../tokens.css";

const P = "maito-range-capsule-";
const STEP = 50;
const MAX = 1000;
const LO = 300;
const HI = 800;
/* spring: slightly underdamped, so a thrown thumb overshoots once and rests */
const K = 260;
const C = 21;
const BAND = 90;

type Vars = CSSProperties & Record<`--${string}`, string | number>;

const armAt = (x: number) => `translateX(${(x / MAX) * 100}%)`;
const fillAt = (a: number, b: number) => `translateX(${(a / MAX) * 100}%) scaleX(${Math.max(0, (b - a) / MAX)})`;
/* constant first-render styles: React never rewrites them, the loop owns them after */
const ARM0: CSSProperties[] = [{ transform: armAt(LO) }, { transform: armAt(HI) }];
const FILL0: CSSProperties = { transform: fillAt(LO, HI) };

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const band = (o: number) => BAND * (1 - 1 / ((o * 0.55) / BAND + 1));
const rubber = (x: number, a: number, b: number) => (x < a ? a - band(a - x) : x > b ? b + band(x - b) : x);
const reduced = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export interface RangeCapsuleProps {
  /** Currency sign before prices. */
  currency?: string;
}

function Num({ value, dir, currency }: { value: number; dir: number; currency: string }) {
  const chars = [...value.toLocaleString("en-US")];
  return (
    <span className={P + "num"} aria-hidden="true">
      <span className={P + "cur"}>{currency}</span>
      {chars.map((ch, i) => {
        const r = chars.length - i;
        const vars: Vars = { "--rc-d": dir, "--rc-i": r - 1 };
        return <span key={r + ch} className={P + "slot" + (dir ? " " + P + "roll" : "")} style={vars}>{ch}</span>;
      })}
    </span>
  );
}

export function RangeCapsule({ currency = "$" }: RangeCapsuleProps) {
  const uid = useId();
  const [s, setS] = useState({ lo: LO, hi: HI, dLo: 0, dHi: 0 });
  const [held, setHeld] = useState(-1);

  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLElement>(null);
  const armRefs = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const gripRefs = [useRef<HTMLButtonElement>(null), useRef<HTMLButtonElement>(null)];
  const sim = useRef({ x: [LO, HI], v: [0, 0], t: [LO, HI], drag: -1, chase: false, off: 0, px: 0, moved: 0, raf: 0, last: 0 });

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  const money = (n: number) => currency + n.toLocaleString("en-US");
  const limits = (i: number): [number, number] => (i === 0 ? [0, sim.current.t[1] - STEP] : [sim.current.t[0] + STEP, MAX]);

  const paint = () => {
    const { x } = sim.current;
    armRefs.forEach((r, i) => { if (r.current) r.current.style.transform = armAt(x[i]); });
    if (fillRef.current) fillRef.current.style.transform = fillAt(x[0], x[1]);
  };

  const commit = (i: number, val: number) => {
    sim.current.t[i] = val;
    setS((p) => {
      const cur = i ? p.hi : p.lo;
      if (cur === val) return p;
      const d = val > cur ? 1 : -1;
      return i ? { ...p, hi: val, dHi: d } : { ...p, lo: val, dLo: d };
    });
  };

  /* the held thumb sits under the pointer; past a limit it rubber-bands */
  const follow = () => {
    const m = sim.current;
    const [a, b] = limits(m.drag);
    m.x[m.drag] = rubber(m.px + m.off, a, b);
    commit(m.drag, clamp(Math.round(m.x[m.drag] / STEP) * STEP, a, b));
  };

  const tick = (now: number) => {
    const m = sim.current;
    const dt = Math.min(0.032, (now - m.last) / 1000);
    m.last = now;
    let busy = false;
    for (let i = 0; i < 2; i++) {
      if (m.drag === i) {
        if (m.chase) {
          m.off *= Math.exp(-dt * 20);
          if (Math.abs(m.off) < 0.5) { m.off = 0; m.chase = false; } else busy = true;
          follow();
        }
        continue;
      }
      const dx = m.x[i] - m.t[i];
      if (Math.abs(dx) < 0.3 && Math.abs(m.v[i]) < 3) { m.x[i] = m.t[i]; m.v[i] = 0; continue; }
      m.v[i] += (-K * dx - C * m.v[i]) * dt;
      m.x[i] += m.v[i] * dt;
      busy = true;
    }
    paint();
    m.raf = busy ? requestAnimationFrame(tick) : 0;
  };
  const run = () => {
    const m = sim.current;
    if (m.raf) return;
    m.last = performance.now();
    m.raf = requestAnimationFrame(tick);
  };
  const settle = (i: number) => {
    const m = sim.current;
    if (reduced()) { m.x[i] = m.t[i]; m.v[i] = 0; paint(); } else run();
  };

  const valueAt = (clientX: number) => {
    const r = trackRef.current?.getBoundingClientRect();
    return r && r.width ? ((clientX - r.left) / r.width) * MAX : 0;
  };

  /* a finger that may still be scrolling the page: nothing moves until it taps or slides sideways */
  const wait = useRef<{ id: number; x: number; y: number; val: number; i: number; grip: boolean } | null>(null);

  const start = (i: number, val: number, grip: boolean, time: number) => {
    const m = sim.current;
    m.drag = i;
    m.px = val;
    m.off = m.x[i] - val;
    m.chase = !grip && !reduced();
    if (!grip && !m.chase) m.off = 0;
    m.v[i] = 0;
    m.moved = time;
    setHeld(i);
    gripRefs[i].current?.focus({ preventScroll: true });
    follow();
    paint();
    if (m.chase) run();
  };
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button > 0) return;
    const m = sim.current;
    const g = (e.target as HTMLElement).closest<HTMLElement>("[data-i]");
    const val = valueAt(e.clientX);
    const i = g ? Number(g.dataset.i) : Math.abs(val - m.x[0]) <= Math.abs(val - m.x[1]) ? 0 : 1;
    if (e.pointerType === "touch") {
      wait.current = { id: e.pointerId, x: e.clientX, y: e.clientY, val, i, grip: !!g };
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    e.preventDefault();
    start(i, val, !!g, e.timeStamp);
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const m = sim.current;
    const w = wait.current;
    if (w && w.id === e.pointerId) {
      const dx = Math.abs(e.clientX - w.x);
      if (dx <= 6 || dx <= Math.abs(e.clientY - w.y)) return;
      wait.current = null;
      start(w.i, w.val, w.grip, e.timeStamp);
    }
    if (m.drag < 0) return;
    const i = m.drag;
    const before = m.x[i];
    m.px = valueAt(e.clientX);
    follow();
    const dt = (e.timeStamp - m.moved) / 1000;
    if (dt > 0) m.v[i] = m.v[i] * 0.6 + ((m.x[i] - before) / dt) * 0.4;
    m.moved = e.timeStamp;
    if (!m.raf) paint();
  };
  const onUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const m = sim.current;
    const w = wait.current;
    if (w && w.id === e.pointerId) {
      wait.current = null;
      if (e.type !== "pointerup") return; /* the page scrolled */
      gripRefs[w.i].current?.focus({ preventScroll: true });
      /* a tap on the thumb itself keeps its value; by distance, since touch can retarget to a nearby button */
      const px = (Math.abs(w.val - m.x[w.i]) / MAX) * (trackRef.current?.offsetWidth ?? 0);
      if (px <= 12) return;
      const [a, b] = limits(w.i);
      commit(w.i, clamp(Math.round(w.val / STEP) * STEP, a, b));
      settle(w.i);
      return;
    }
    if (m.drag < 0) return;
    const i = m.drag;
    const [a, b] = limits(i);
    /* keep the throw: aim where the velocity would carry it, land on a step */
    if (e.timeStamp - m.moved > 80) m.v[i] = 0;
    m.v[i] = clamp(m.v[i], -5000, 5000);
    m.drag = -1;
    m.chase = false;
    commit(i, clamp(Math.round((m.x[i] + m.v[i] * 0.1) / STEP) * STEP, a, b));
    setHeld(-1);
    settle(i);
  };

  const onKey = (i: number) => (e: KeyboardEvent) => {
    const now = sim.current.t[i];
    const [a, b] = limits(i);
    let x: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") x = now + STEP;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") x = now - STEP;
    else if (e.key === "PageUp") x = now + STEP * 4;
    else if (e.key === "PageDown") x = now - STEP * 4;
    else if (e.key === "Home") x = a;
    else if (e.key === "End") x = b;
    if (x == null) return;
    e.preventDefault();
    commit(i, clamp(x, a, b));
    settle(i);
  };

  const vals = [s.lo, s.hi];
  return (
    <div className={P + "root"} role="group" aria-label="Price range" data-active={held >= 0 ? "" : undefined}>
      <Num value={s.lo} dir={s.dLo} currency={currency} />
      <div className={P + "zone"} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <div className={P + "track"} ref={trackRef}>
          <div className={P + "rail"}><i className={P + "fill"} ref={fillRef} style={FILL0} /></div>
          {[0, 1].map((i) => (
            <div key={i} className={P + "arm"} ref={armRefs[i]} style={ARM0[i]}>
              <button
                ref={gripRefs[i]}
                id={uid + "g" + i}
                type="button"
                className={P + "grip"}
                data-i={i}
                data-held={held === i ? "" : undefined}
                role="slider"
                aria-label={i ? "Max price" : "Min price"}
                aria-orientation="horizontal"
                aria-valuemin={i ? s.lo + STEP : 0}
                aria-valuemax={i ? MAX : s.hi - STEP}
                aria-valuenow={vals[i]}
                aria-valuetext={money(vals[i])}
                onKeyDown={onKey(i)}
              >
                <span className={P + "knob"} />
              </button>
            </div>
          ))}
        </div>
      </div>
      <Num value={s.hi} dir={s.dHi} currency={currency} />
      <span className={P + "sr"} aria-live="polite">{money(s.lo)} to {money(s.hi)}</span>
    </div>
  );
}
