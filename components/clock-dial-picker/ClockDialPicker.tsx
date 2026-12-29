// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./ClockDialPicker.css";
import "../../tokens.css";

export type ClockDialPickerProps = {
  /** Time of day in minutes after midnight. */
  time?: number;
  /** Called with minutes after midnight when a time is picked. */
  onChange?: (time: number) => void;
  className?: string;
};

/* The hour hand angle `a` is in degrees and unbounded: 360 = 12 hours, 720 = one day. */
const STEP_DEG = 2.5; // five minutes
const DAY_DEG = 720;
const DIGITS = "0123456789".split("");
const TICKS = Array.from({ length: 12 }, (_, i) => i);

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const snapDeg = (a: number) => Math.round(a / STEP_DEG) * STEP_DEG;
const minutesOf = (a: number) => (((Math.round(a / STEP_DEG) * 5) % 1440) + 1440) % 1440;
const cleanTime = (t: number) => (((Math.round(t / 5) * 5) % 1440) + 1440) % 1440;
const pad = (n: number) => String(n).padStart(2, "0");
const spoken = (m: number) => `${Math.floor(m / 60) % 12 || 12}:${pad(m % 60)} ${m < 720 ? "AM" : "PM"}`;

type Sim = {
  a: number;
  v: number;
  target: number;
  from: number;
  drag: boolean;
  locked: boolean;
  ptr: number;
  offset: number;
  pos: number;
  pv: number;
  moved: number;
  raf: number;
  last: number;
  shown: number;
  value: number;
};

export function ClockDialPicker({ time = 630, onChange, className }: ClockDialPickerProps) {
  const [init] = useState(() => cleanTime(time));
  const [shown, setShown] = useState(init);
  const [value, setValue] = useState(init);
  const [active, setActive] = useState(false);
  const [say, setSay] = useState("");

  const dialRef = useRef<HTMLDivElement>(null);
  const hourRef = useRef<HTMLDivElement>(null);
  const minuteRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const sim = useRef<Sim>({
    a: init / 2, v: 0, target: init / 2, from: init / 2, drag: false, locked: false,
    ptr: 0, offset: 0, pos: 0, pv: 0, moved: 0, raf: 0, last: 0, shown: init, value: init,
  });

  const paint = () => {
    const s = sim.current;
    if (hourRef.current) hourRef.current.style.transform = `rotate(${s.a}deg)`;
    if (minuteRef.current) minuteRef.current.style.transform = `rotate(${s.a * 12}deg)`;
    // While the spring overshoots, the number stays on the target instead of flickering.
    const seen = s.drag ? s.a : clamp(s.a, Math.min(s.from, s.target), Math.max(s.from, s.target));
    const m = minutesOf(seen);
    if (m !== s.shown) {
      s.shown = m;
      setShown(m);
    }
  };

  const tick = (now: number) => {
    const s = sim.current;
    const dt = Math.min(0.034, (now - s.last) / 1000);
    s.last = now;
    const chase = s.drag && !s.locked;
    const k = chase ? 420 : 180;
    const c = chase ? 38 : 17;
    for (let i = 0; i < 4; i++) {
      s.v += (k * (s.target - s.a) - c * s.v) * (dt / 4);
      s.a += s.v * (dt / 4);
    }
    const near = Math.abs(s.target - s.a);
    if (chase && near < 1.5) {
      // The hand caught the pointer: from here it follows 1:1.
      s.locked = true;
      s.offset += s.a - s.target;
      s.raf = 0;
      paint();
      return;
    }
    if (!s.drag && near < 0.02 && Math.abs(s.v) < 0.5) {
      const turns = Math.floor(s.target / DAY_DEG) * DAY_DEG;
      s.a = s.target - turns;
      s.target = s.from = s.a;
      s.v = 0;
      s.raf = 0;
      paint();
      return;
    }
    paint();
    s.raf = requestAnimationFrame(tick);
  };

  const run = () => {
    const s = sim.current;
    if (s.raf) return;
    s.last = performance.now();
    s.raf = requestAnimationFrame(tick);
  };

  /** Send the hand to `target` from wherever it is, keeping its speed. */
  const go = (target: number, announce: boolean) => {
    const s = sim.current;
    s.target = target;
    s.from = s.a;
    const m = minutesOf(target);
    if (m !== s.value) {
      s.value = m;
      setValue(m);
      onChangeRef.current?.(m);
    }
    if (announce) setSay(spoken(m));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      s.a = s.from = target;
      s.v = 0;
      paint();
      return;
    }
    run();
  };

  useEffect(() => {
    const s = sim.current;
    const base = cleanTime(time) / 2;
    if (minutesOf(s.target) === base * 2) return;
    go(base + DAY_DEG * Math.round((s.target - base) / DAY_DEG), false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [time]);

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  const angleAt = (e: PointerEvent) => {
    const r = dialRef.current!.getBoundingClientRect();
    const deg = (Math.atan2(e.clientX - (r.left + r.width / 2), r.top + r.height / 2 - e.clientY) * 180) / Math.PI;
    return (deg + 360) % 360;
  };
  const nearTo = (raw: number, ref: number) => raw + 360 * Math.round((ref - raw) / 360);

  /* a finger on the face is a tap or a page scroll; only the knob drags */
  const tap = useRef<{ x: number; y: number } | null>(null);
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const s = sim.current;
    const onKnob = !!(e.target as Element).closest(".maito-clock-dial-picker-knob");
    if (e.pointerType === "touch" && !onKnob) {
      tap.current = { x: e.clientX, y: e.clientY };
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    knobRef.current?.focus({ preventScroll: true });
    s.ptr = nearTo(angleAt(e), s.a);
    s.offset = onKnob ? s.a - s.ptr : 0;
    s.pos = s.ptr + s.offset;
    s.pv = 0;
    s.moved = performance.now();
    s.drag = true;
    s.locked = onKnob || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (s.locked) {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      s.a = s.pos;
      s.v = 0;
      paint();
    } else {
      s.target = s.pos;
      run();
    }
    setActive(true);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (!s.drag) return;
    const now = performance.now();
    s.ptr = nearTo(angleAt(e), s.ptr);
    const pos = s.ptr + s.offset;
    const dt = Math.max(1, now - s.moved) / 1000;
    s.pv = s.pv * 0.5 + ((pos - s.pos) / dt) * 0.5;
    s.pos = pos;
    s.moved = now;
    if (s.locked) {
      s.a = pos;
      s.v = s.pv;
      paint();
    } else {
      s.target = pos;
      run();
    }
  };

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    const t = tap.current;
    tap.current = null;
    if (t && e.type === "pointerup" && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 10) {
      const r = dialRef.current!.getBoundingClientRect();
      // the hub only shows the time
      if (Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) > 42) {
        go(snapDeg(nearTo(angleAt(e), s.target)), true);
      }
    }
    if (!s.drag) return;
    s.drag = false;
    setActive(false);
    if (s.locked) s.v = performance.now() - s.moved > 90 ? 0 : clamp(s.pv, -540, 540);
    // Keep the throw: the hand lands on the five-minute step it was heading for.
    go(snapDeg((s.locked ? s.a : s.pos) + s.v * 0.14), true);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const s = sim.current;
    const day = Math.floor(s.target / DAY_DEG) * DAY_DEG;
    let t: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") t = s.target + STEP_DEG;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") t = s.target - STEP_DEG;
    else if (e.key === "PageUp") t = s.target + 30;
    else if (e.key === "PageDown") t = s.target - 30;
    else if (e.key === "Home") t = day;
    else if (e.key === "End") t = day + DAY_DEG - STEP_DEG;
    if (t === null) return;
    e.preventDefault();
    go(snapDeg(t), true);
  };

  const nudge = (deg: number) => go(snapDeg(sim.current.target + deg), true);
  /* half a day looks the same on the face, so the hands stay put */
  const swapHalf = () => {
    const s = sim.current;
    s.a += 360;
    go(s.target + 360, true);
  };

  const h = Math.floor(shown / 60) % 12 || 12;
  const m = shown % 60;
  const digits = [Math.floor(h / 10), h % 10, Math.floor(m / 10), m % 10];

  return (
    <div className={"maito-clock-dial-picker-root" + (className ? " " + className : "")} data-active={active ? "" : undefined}>
      <div
        className="maito-clock-dial-picker-dial"
        ref={dialRef}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <svg className="maito-clock-dial-picker-ticks" viewBox="0 0 260 260" aria-hidden="true">
          {TICKS.map((i) => (
            <line
              className={"maito-clock-dial-picker-tick" + (i % 3 ? "" : " maito-clock-dial-picker-tick-major")}
              key={i}
              x1="130"
              y1="30"
              x2="130"
              y2="36"
              transform={`rotate(${i * 30} 130 130)`}
            />
          ))}
        </svg>
        <div className="maito-clock-dial-picker-hand" ref={minuteRef} style={{ transform: `rotate(${init * 6}deg)` }} aria-hidden="true">
          <i className="maito-clock-dial-picker-minute" />
        </div>
        <div className="maito-clock-dial-picker-hand" ref={hourRef} style={{ transform: `rotate(${init / 2}deg)` }}>
          <i className="maito-clock-dial-picker-hour" aria-hidden="true" />
          <div
            className="maito-clock-dial-picker-knob"
            ref={knobRef}
            role="slider"
            tabIndex={0}
            aria-label="Time"
            aria-valuemin={0}
            aria-valuemax={1435}
            aria-valuenow={value}
            aria-valuetext={spoken(value)}
            onKeyDown={onKey}
          >
            <i className="maito-clock-dial-picker-halo" aria-hidden="true" />
            <i className="maito-clock-dial-picker-dot" aria-hidden="true" />
          </div>
        </div>
        <div className="maito-clock-dial-picker-hub" aria-hidden="true">
          <span className="maito-clock-dial-picker-read">
            {digits.map((d, i) => (
              <span className="maito-clock-dial-picker-digit" key={i} data-sep={i === 2 ? "" : undefined}>
                <span className="maito-clock-dial-picker-col" style={{ transform: `translateY(${-d * 10}%)`, transitionDelay: `${(3 - i) * 25}ms` }}>
                  {DIGITS.map((n) => (
                    <span key={n}>{n}</span>
                  ))}
                </span>
              </span>
            ))}
          </span>
          <span className="maito-clock-dial-picker-period">
            <span className="maito-clock-dial-picker-col" style={{ transform: `translateY(${shown < 720 ? 0 : -50}%)` }}>
              <span>AM</span>
              <span>PM</span>
            </span>
          </span>
        </div>
      </div>
      <div className="maito-clock-dial-picker-steps">
        <button type="button" className="maito-clock-dial-picker-step" aria-label="Five minutes earlier" onClick={() => nudge(-STEP_DEG)}>−5</button>
        <button type="button" className="maito-clock-dial-picker-step" aria-label="Switch AM or PM" onClick={swapHalf}>{shown < 720 ? "AM" : "PM"}</button>
        <button type="button" className="maito-clock-dial-picker-step" aria-label="Five minutes later" onClick={() => nudge(STEP_DEG)}>+5</button>
      </div>
      <p className="maito-clock-dial-picker-sr" aria-live="polite">{say}</p>
    </div>
  );
}
