// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./RotatingTriptychStepper.css";
import "../../tokens.css";

const COUNT = 5;
const LAST = COUNT - 1;
const MIN = -135;
const GAP = 270 / LAST;
const STIFF = 220;
const DAMP = 18;
const clamp = (i: number) => Math.max(0, Math.min(LAST, Math.round(i)));
const angleOf = (i: number) => MIN + i * GAP;
const STEPS = Array.from({ length: COUNT }, (_, n) => n);

export interface RotatingTriptychStepperProps {
  /** Dial size. */
  size?: "compact" | "full";
  /** Current step, starting at 0. */
  step?: number;
  /** Increment to move to the next step. */
  next?: number;
}

export function RotatingTriptychStepper({ size = "full", step = 1, next = 0 }: RotatingTriptychStepperProps) {
  const [i, setI] = useState(clamp(step));
  const [held, setHeld] = useState(false);
  const [said, setSaid] = useState("");
  const [startAngle] = useState(() => angleOf(clamp(step)));
  const dialRef = useRef<HTMLDivElement>(null);
  const turnRef = useRef<HTMLSpanElement>(null);
  const S = useRef({
    a: startAngle, v: 0, target: startAngle, i: clamp(step),
    raf: 0, last: 0, wait: 0, reduce: false,
    drag: null as null | { ang: number; x: number; from: number; touch: boolean; raw: number; t: number; moved: boolean },
  });

  const paint = () => { if (turnRef.current) turnRef.current.style.transform = `rotate(${S.current.a.toFixed(2)}deg)`; };
  const frame = (t: number) => {
    const s = S.current;
    const dt = Math.min(0.032, (t - s.last) / 1000);
    s.last = t;
    s.v += (-STIFF * (s.a - s.target) - DAMP * s.v) * dt;
    s.a += s.v * dt;
    if (!s.wait && Math.abs(s.a - s.target) < 0.05 && Math.abs(s.v) < 1) { s.a = s.target; s.v = 0; s.raf = 0; paint(); return; }
    paint();
    s.raf = requestAnimationFrame(frame);
  };
  const run = () => { const s = S.current; if (!s.raf) { s.last = performance.now(); s.raf = requestAnimationFrame(frame); } };
  const halt = () => { const s = S.current; cancelAnimationFrame(s.raf); s.raf = 0; window.clearTimeout(s.wait); s.wait = 0; };
  const show = (j: number) => { if (j !== S.current.i) { S.current.i = j; setI(j); } };

  /* wind back a little, then spring to the step; at the ends the dial bumps and returns */
  const go = (to: number, wind = true) => {
    const s = S.current;
    const j = clamp(to);
    const dir = Math.sign(to - s.i);
    window.clearTimeout(s.wait); s.wait = 0;
    if (s.reduce) { show(j); s.a = s.target = angleOf(j); s.v = 0; paint(); }
    else if (j === s.i && s.target === angleOf(j)) { if (wind) s.v += dir * 260; run(); }
    else if (wind && dir) {
      s.target = s.a - dir * 7;
      s.wait = window.setTimeout(() => { s.wait = 0; s.target = angleOf(j); }, 90);
      show(j); run();
    } else { s.target = angleOf(j); show(j); run(); }
    setSaid(`Step ${j + 1} of ${COUNT}`);
  };

  useEffect(() => {
    S.current.reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    return halt;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const firstStep = useRef(step);
  useEffect(() => { if (step !== firstStep.current) { firstStep.current = step; go(step); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [step]);
  const firstNext = useRef(next);
  useEffect(() => { if (next !== firstNext.current) { firstNext.current = next; go(S.current.i + 1); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [next]);

  const ang = (e: PointerEvent) => {
    const b = dialRef.current!.getBoundingClientRect();
    return (Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180) / Math.PI;
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    S.current.drag = { ang: ang(e), x: e.clientX, from: S.current.i, touch: e.pointerType !== "mouse", raw: S.current.a, t: e.timeStamp, moved: false };
    setHeld(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = S.current, d = s.drag;
    if (!d) return;
    /* a finger swipes sideways (48px a step) so the page keeps its vertical scroll; a mouse turns */
    const now = ang(e);
    let da = d.touch ? (e.clientX - d.x) * (GAP / 48) : now - d.ang;
    if (!d.touch) da -= Math.round(da / 360) * 360;
    d.ang = now;
    d.x = e.clientX;
    if (!d.moved) {
      d.raw += da;
      if (Math.abs(d.raw - s.a) < 4) return;
      d.moved = true; halt(); d.raw = s.a; d.t = e.timeStamp;
      return;
    }
    d.raw += da;
    const max = angleOf(LAST);
    /* 1:1 inside the range, rubber band past either end */
    const a = d.raw < MIN ? MIN - (MIN - d.raw) * 0.28 : d.raw > max ? max + (d.raw - max) * 0.28 : d.raw;
    const dt = Math.max(1, e.timeStamp - d.t) / 1000;
    s.v = s.v * 0.6 + ((a - s.a) / dt) * 0.4;
    d.t = e.timeStamp;
    s.a = s.target = a;
    paint();
    show(clamp((a - MIN) / GAP));
  };
  const onUp = () => {
    const s = S.current, d = s.drag;
    if (!d) return;
    s.drag = null;
    setHeld(false);
    if (!d.moved) { go(s.i + 1); return; }
    if (s.reduce) { go(s.i, false); return; }
    s.v = Math.max(-1400, Math.min(1400, s.v));
    const j = clamp((s.a + s.v * 0.12 - MIN) / GAP);
    s.target = angleOf(j);
    show(j); run();
    setSaid(`Step ${j + 1} of ${COUNT}`);
  };
  const onCancel = () => {
    const d = S.current.drag;
    if (!d) return;
    S.current.drag = null;
    setHeld(false);
    if (d.moved) go(d.from, false);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, number> = { ArrowDown: -1, ArrowLeft: -1, ArrowUp: 1, ArrowRight: 1, Enter: 1, " ": 1 };
    if (e.key in map) go(S.current.i + map[e.key]);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(LAST);
    else return;
    e.preventDefault();
  };

  const p = "maito-rotating-triptych-stepper-";
  return (
    <div className={`${p}root ${p}${size === "compact" ? "compact" : "full"}`}>
      <div className={`${p}ring`}>
        {STEPS.map((n) => (
          <span key={n} className={`${p}tick${n <= i ? ` ${p}on` : ""}${n === i ? ` ${p}active` : ""}`} style={{ transform: `rotate(${angleOf(n)}deg)` }} aria-hidden="true">
            <span className={`${p}dot`}><span className={`${p}fill`} /><span className={`${p}glow`} /></span>
          </span>
        ))}
        <div
          ref={dialRef}
          className={`${p}dial${held ? ` ${p}held` : ""}`}
          role="slider"
          tabIndex={0}
          aria-label="Step"
          aria-valuemin={1}
          aria-valuemax={COUNT}
          aria-valuenow={i + 1}
          aria-valuetext={`Step ${i + 1} of ${COUNT}`}
          onKeyDown={onKey}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onCancel}
        >
          <span className={`${p}face`} aria-hidden="true">
            <span ref={turnRef} className={`${p}turn`} style={{ transform: `rotate(${startAngle.toFixed(2)}deg)` }}>
              <span className={`${p}hand`} />
            </span>
            <span className={`${p}value`}>
              <span className={`${p}window`}>
                <span className={`${p}roll`} style={{ transform: `translateY(${-i}em)` }}>
                  {STEPS.map((n) => <span key={n} className={`${p}digit`}>{n + 1}</span>)}
                </span>
              </span>
              <span className={`${p}of`}>of {COUNT}</span>
            </span>
          </span>
        </div>
        {STEPS.map((n) => (
          <button
            key={n}
            type="button"
            tabIndex={-1}
            className={`${p}hit`}
            aria-label={`Step ${n + 1}`}
            style={{ transform: `rotate(${angleOf(n)}deg) translateY(calc(var(--rts-f) / -2 + 3px))` }}
            onClick={() => { if (n !== S.current.i) go(n); }}
          />
        ))}
        {held && <span className={`${p}peek`} aria-hidden="true">{i + 1}</span>}
      </div>
      <p className={`${p}sr`} aria-live="polite">{said}</p>
    </div>
  );
}
