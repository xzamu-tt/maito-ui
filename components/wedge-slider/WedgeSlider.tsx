// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./WedgeSlider.css";
import "../../tokens.css";

const P = "maito-wedge-slider-";
const MAX = 99;
const BIG = 10;
const WEDGE_W = 72;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const TICKS = DIGITS.map((d) => (d * BIG * 100) / MAX);

export interface WedgeSliderProps {
  /** Starting value, 0 to 99. */
  value?: number;
  /** Free moves by one; steps snaps to tens. */
  mode?: "free" | "steps";
  /** Called with the new value. */
  onChange?: (value: number) => void;
}

const clamp = (v: number, lo = 0, hi = MAX) => Math.max(lo, Math.min(hi, v));
const snap = (v: number, m: string) => { const s = m === "steps" ? BIG : 1; return clamp(Math.round(v / s) * s); };
/* past the limits the wedge follows less and less */
const rubber = (o: number) => (o * 0.45) / (1 + o * 4);
const band = (r: number) => (r < 0 ? -rubber(-r) : r > 1 ? 1 + rubber(r - 1) : r);

export function WedgeSlider({ value: valueProp = 42, mode = "free", onChange }: WedgeSliderProps) {
  const [value, setValue] = useState(snap(valueProp, mode));
  const [drag, setDrag] = useState(false);

  const [seen, setSeen] = useState({ valueProp, mode });
  if (seen.valueProp !== valueProp || seen.mode !== mode) {
    setValue(snap(seen.valueProp !== valueProp ? valueProp : value, mode));
    setSeen({ valueProp, mode });
  }

  const rootRef = useRef<HTMLDivElement>(null);
  const carrierRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const leanRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const first = useRef(value / MAX);
  /* a touch beside the wedge waits: sideways drags, a tap jumps, a scroll does nothing */
  const wait = useRef<{ id: number; x: number; y: number } | null>(null);
  const sim = useRef({
    p: value / MAX, target: value / MAX, v: 0, lean: 0,
    drag: false, keep: false, px: 0, off: 0, left: 0, travel: 1, raf: 0, last: 0,
  });

  const paint = () => {
    const s = sim.current;
    if (carrierRef.current) carrierRef.current.style.transform = `translateX(${(s.p * 100).toFixed(3)}%)`;
    if (fillRef.current) fillRef.current.style.transform = `scaleX(${clamp(s.p, 0, 1).toFixed(4)})`;
    if (leanRef.current) leanRef.current.style.transform = `skewX(${s.lean.toFixed(2)}deg)`;
  };

  const measure = () => {
    const s = sim.current;
    const el = rootRef.current;
    if (!el) return;
    s.left = el.getBoundingClientRect().left;
    s.travel = Math.max(1, el.clientWidth - WEDGE_W);
  };

  const rawOf = () => { const s = sim.current; return (s.px - s.off - s.left) / s.travel; };

  const tick = (now: number) => {
    const s = sim.current;
    const dt = s.last ? Math.min(0.032, (now - s.last) / 1000) : 0.016;
    s.last = now;
    if (s.drag) {
      if (!s.keep) s.off *= Math.exp(-dt / 0.09);
      const p = band(rawOf());
      s.v += ((p - s.p) / dt - s.v) * 0.4;
      s.p = p;
    } else {
      s.v += (-260 * (s.p - s.target) - 22 * s.v) * dt;
      s.p += s.v * dt;
    }
    /* the wedge leans back against its own speed */
    const want = clamp(-s.v * s.travel * 0.02, -14, 14);
    s.lean += (want - s.lean) * (1 - Math.exp(-dt / 0.06));
    const still = Math.abs(s.v) < 0.002 && Math.abs(s.lean) < 0.05;
    const done = s.drag ? still && (s.keep || Math.abs(s.off) < 0.3) : still && Math.abs(s.p - s.target) < 0.0005;
    if (done) {
      if (!s.drag) s.p = s.target;
      s.v = 0; s.lean = 0; s.raf = 0; s.last = 0;
      paint();
      return;
    }
    paint();
    s.raf = requestAnimationFrame(tick);
  };

  const kick = () => {
    const s = sim.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      s.off = 0;
      s.p = s.drag ? clamp(rawOf(), 0, 1) : s.target;
      s.v = 0; s.lean = 0;
      paint();
      return;
    }
    if (!s.raf) s.raf = requestAnimationFrame(tick);
  };

  /* a new value from keys or props springs from wherever the wedge is now */
  useEffect(() => {
    const s = sim.current;
    s.target = value / MAX;
    if (s.drag || (s.p === s.target && !s.raf)) return;
    measure();
    kick();
  });

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  const commit = (nv: number) => {
    if (nv !== value) { setValue(nv); onChange?.(nv); }
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button > 0) return;
    const s = sim.current;
    e.currentTarget.setPointerCapture(e.pointerId);
    measure();
    s.px = e.clientX;
    s.off = e.clientX - (s.left + s.p * s.travel);
    s.keep = !!thumbRef.current?.contains(e.target as Node);
    if (e.pointerType === "mouse") thumbRef.current?.focus({ preventScroll: true });
    if (e.pointerType !== "mouse" && !s.keep) { wait.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; }
    start();
  };
  const start = () => {
    const s = sim.current;
    wait.current = null;
    s.drag = true;
    setDrag(true);
    kick();
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    const w = wait.current;
    if (w && w.id === e.pointerId) {
      const dx = Math.abs(e.clientX - w.x);
      if (dx < 6 || dx < Math.abs(e.clientY - w.y)) return;
      start();
    }
    if (!s.drag) return;
    s.px = e.clientX;
    commit(snap(clamp(rawOf(), 0, 1) * MAX, mode));
    kick();
  };
  const release = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    const w = wait.current;
    if (w && w.id === e.pointerId) {
      wait.current = null;
      if (e.type !== "pointerup" || Math.abs(e.clientY - w.y) > 10) return;
      start();
      s.off = 0; // a tap lands the needle under the finger
    }
    if (!s.drag) return;
    s.drag = false;
    setDrag(false);
    /* the throw carries on a little, then lands on the nearest value */
    const nv = snap(clamp(band(rawOf()) + s.v * 0.1, 0, 1) * MAX, mode);
    s.target = nv / MAX;
    commit(nv);
    kick();
  };

  const step = mode === "steps" ? BIG : 1;
  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = {
      ArrowRight: value + step, ArrowUp: value + step, ArrowLeft: value - step, ArrowDown: value - step,
      PageUp: value + BIG, PageDown: value - BIG, Home: 0, End: MAX,
    };
    if (e.key in map) { e.preventDefault(); commit(snap(map[e.key], mode)); }
  };

  const tens = Math.floor(value / 10);
  const strip = (d: number) => (
    <span className={P + "strip"} style={{ transform: `translateY(${-d * 10}%)` }}>
      {DIGITS.map((n) => <span key={n} className={P + "digit"}>{n}</span>)}
    </span>
  );

  return (
    <div
      ref={rootRef}
      className={P + "root" + (drag ? " " + P + "active" : "")}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <span className={P + "track"} aria-hidden="true">
        <span ref={fillRef} className={P + "fill"} style={{ transform: `scaleX(${first.current})` }}>
          <span className={P + "aurora"} />
        </span>
      </span>
      {mode === "steps" && (
        <span className={P + "ticks"} aria-hidden="true">
          {TICKS.map((left) => <span key={left} className={P + "tick"} style={{ left: `${left}%` }} />)}
        </span>
      )}
      <div ref={carrierRef} className={P + "carrier"} style={{ transform: `translateX(${first.current * 100}%)` }}>
        <div
          ref={thumbRef}
          className={P + "thumb"}
          role="slider"
          tabIndex={0}
          aria-label="Value"
          aria-valuemin={0}
          aria-valuemax={MAX}
          aria-valuenow={value}
          onKeyDown={onKey}
        >
          <span ref={leanRef} className={P + "lean"}>
            <span className={P + "wedge"}>
              <span className={P + "num" + (tens ? "" : " " + P + "one")} aria-hidden="true">
                <span className={P + "col " + P + "tens"}>{strip(tens)}</span>
                <span className={P + "col"}>{strip(value % 10)}</span>
              </span>
            </span>
          </span>
          <span className={P + "needle"} aria-hidden="true" />
        </div>
      </div>
      <span className={P + "sr"} aria-live="polite">{value}</span>
    </div>
  );
}
