// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./FabricRollSlider.css";
import "../../tokens.css";

const P = "maito-fabric-roll-slider-";
const MAX = 10000;
const STEP = 250;
const THUMB = 28;
type Vars = CSSProperties & Record<`--${string}`, string | number>;

const money = (v: number) => "$" + Math.round(v).toLocaleString("en-US");
const snap = (v: number) => Math.max(0, Math.min(MAX, Math.round(v / STEP) * STEP));
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/* past the ends the thumb follows at 30%, up to 8% of the track */
const band = (r: number) => clamp(r < 0 ? r * 0.3 : r > 1 ? 1 + (r - 1) * 0.3 : r, -0.08, 1.08);

export interface FabricRollSliderProps {
  /** Starting amount, 0 to 10,000. */
  value?: number;
  /** Called with the new amount. */
  onChange?: (value: number) => void;
}

export function FabricRollSlider({ value: valueProp = 3750, onChange }: FabricRollSliderProps) {
  const [value, setValue] = useState(snap(valueProp));
  const [shown, setShown] = useState(value);
  const [active, setActive] = useState(false);

  const [seen, setSeen] = useState(valueProp);
  if (seen !== valueProp) { setSeen(valueProp); setValue(snap(valueProp)); }

  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const first = useRef(value / MAX);
  /* positions are fractions of the track (0 to 1); tilt is in degrees */
  const sim = useRef({
    pos: value / MAX, vel: 0, target: value / MAX, tilt: 0, tiltVel: 0,
    num: value, value, drag: 0, off: 0, dragging: false, raf: 0, last: 0, reduced: false,
  });

  const paint = () => {
    const s = sim.current;
    const el = rootRef.current;
    if (el) {
      el.style.setProperty("--frs-f", s.pos.toFixed(5));
      el.style.setProperty("--frs-tilt", s.tilt.toFixed(2) + "deg");
    }
    setShown(Math.abs(s.num - s.value) < 5 ? s.value : Math.round(s.num / 10) * 10);
  };

  const tick = (t: number) => {
    const s = sim.current;
    s.raf = 0;
    const dt = Math.min(0.032, (t - (s.last || t)) / 1000) || 0.016;
    s.last = t;
    let moving = true;

    if (s.reduced) {
      s.pos = s.dragging ? clamp(s.drag, 0, 1) : s.target;
      s.vel = 0; s.tilt = 0; s.tiltVel = 0; s.num = s.value;
      moving = false;
    } else {
      if (s.dragging) {
        /* 1:1 with the pointer; the grab offset melts away in the first frames */
        s.off *= Math.exp(-dt * 22);
        if (Math.abs(s.off) < 0.0005) s.off = 0;
        const next = s.drag + s.off;
        s.vel += ((next - s.pos) / dt - s.vel) * 0.45;
        if (Math.abs(s.vel) < 0.002) s.vel = 0;
        s.pos = next;
      } else {
        s.vel += (170 * (s.target - s.pos) - 20 * s.vel) * dt;
        s.pos += s.vel * dt;
        if (Math.abs(s.target - s.pos) < 0.0004 && Math.abs(s.vel) < 0.004) { s.pos = s.target; s.vel = 0; }
      }
      /* the label hangs back against the motion, then swings to rest */
      const lean = clamp(-s.vel * 9, -16, 16);
      s.tiltVel += (220 * (lean - s.tilt) - 16 * s.tiltVel) * dt;
      s.tilt += s.tiltVel * dt;
      if (lean === 0 && Math.abs(s.tilt) < 0.05 && Math.abs(s.tiltVel) < 0.5) { s.tilt = 0; s.tiltVel = 0; }
      s.num += (s.value - s.num) * (1 - Math.exp(-dt * 16));
      if (Math.abs(s.value - s.num) < 5) s.num = s.value;
      moving = s.vel !== 0 || s.off !== 0 || s.tilt !== 0 || s.num !== s.value || (!s.dragging && s.pos !== s.target);
    }
    paint();
    if (moving) s.raf = requestAnimationFrame(tick);
    else s.last = 0;
  };
  const run = () => { const s = sim.current; if (!s.raf) s.raf = requestAnimationFrame(tick); };

  useEffect(() => {
    const s = sim.current;
    s.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => { cancelAnimationFrame(s.raf); s.raf = 0; };
  }, []);

  useEffect(() => {
    const s = sim.current;
    s.value = value;
    if (!s.dragging) s.target = value / MAX;
    run();
  }, [value]);

  const set = (v: number) => {
    const nv = snap(v);
    if (nv !== value) { setValue(nv); onChange?.(nv); }
    return nv;
  };

  const at = (e: PointerEvent) => {
    const r = trackRef.current?.getBoundingClientRect();
    return r ? band((e.clientX - r.left - THUMB / 2) / Math.max(1, r.width - THUMB)) : 0;
  };

  /* a finger only takes hold after moving sideways, so a page scroll changes nothing */
  const touch = useRef<{ x: number; y: number } | null>(null);
  const grab = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    e.currentTarget.setPointerCapture(e.pointerId);
    s.drag = at(e);
    s.off = s.pos - s.drag;
    s.dragging = true;
    setActive(true);
    set(s.drag * MAX);
    run();
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") touch.current = { x: e.clientX, y: e.clientY };
    else grab(e);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    const t = touch.current;
    if (t) {
      const dx = Math.abs(e.clientX - t.x);
      if (dx < 6 || dx < Math.abs(e.clientY - t.y)) return;
      touch.current = null;
      grab(e);
      return;
    }
    if (!s.dragging) return;
    s.drag = at(e);
    set(s.drag * MAX);
    run();
  };
  const release = () => {
    const s = sim.current;
    if (!s.dragging) return;
    s.dragging = false;
    setActive(false);
    /* a flick carries on a little, then lands on the nearest step with its speed */
    s.target = set((s.pos + s.vel * 0.08) * MAX) / MAX;
    run();
  };

  /* a tap without movement jumps to the tapped point */
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    if (touch.current) { touch.current = null; grab(e); }
    release();
  };
  const onCancel = () => { touch.current = null; release(); };

  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = {
      ArrowRight: value + STEP, ArrowUp: value + STEP, ArrowLeft: value - STEP, ArrowDown: value - STEP,
      PageUp: value + STEP * 4, PageDown: value - STEP * 4, Home: 0, End: MAX,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    const nv = set(map[e.key]);
    /* a small step back before the jump */
    if (nv !== value && !sim.current.reduced) sim.current.vel -= Math.sign(nv - value) * 0.25;
  };

  const vars: Vars = { "--frs-f": first.current, "--frs-tilt": "0deg" };

  return (
    <div ref={rootRef} className={P + "root" + (active ? " " + P + "active" : "")} style={vars}>
      <div className={P + "field"}>
        <div
          ref={trackRef}
          className={P + "track"}
          role="slider"
          tabIndex={0}
          aria-label="Amount"
          aria-valuemin={0}
          aria-valuemax={MAX}
          aria-valuenow={value}
          aria-valuetext={money(value)}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onCancel}
          onLostPointerCapture={(e) => { if (e.target === e.currentTarget) release(); }}
          onKeyDown={onKey}
        >
          <div className={P + "groove"}>
            <div className={P + "fill"}><div className={P + "aurora"} /></div>
          </div>
        </div>
        <div className={P + "carrier"}>
          <div className={P + "tag"} aria-live="polite" aria-label={money(value)}>
            <span className={P + "value"} aria-hidden="true">{money(shown)}</span>
          </div>
          <div className={P + "thumb"} />
        </div>
      </div>
    </div>
  );
}
