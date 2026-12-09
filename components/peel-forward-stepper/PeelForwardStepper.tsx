// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import "./PeelForwardStepper.css";
import "../../tokens.css";

export interface PeelForwardStepperProps {
  /** Number of steps (3 to 6). */
  steps?: number;
  /** Step the sticker starts on, starting at 1. */
  start?: number;
  /** Increase this number to send the sticker back to the start. */
  restart?: number;
  /** Called with the new step number, starting at 1. */
  onStepChange?: (step: number) => void;
  className?: string;
}

type Drag = { pid: number; sx: number; bx: number; lx: number; lt: number; on: boolean };

const C = "maito-peel-forward-stepper";
const PITCH = 52;
const STIFF = 260;
const DAMP = 20;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const band = (over: number) => (over * 0.5) / (1 + Math.abs(over) / 70);

function prefersReduced() {
  return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function PeelForwardStepper({
  steps = 4,
  start = 1,
  restart = 0,
  onStepChange,
  className,
}: PeelForwardStepperProps) {
  const n = clamp(Math.round(steps) || 4, 3, 6);
  const first = clamp(Math.round(start) || 1, 1, n) - 1;
  const [step, setStep] = useState(first);
  const [near, setNear] = useState(-1);
  const [held, setHeld] = useState(false);

  const el = useRef<HTMLButtonElement>(null);
  const initX = useRef(first * PITCH).current;
  const sim = useRef({ x: initX, v: 0, target: initX, lift: 0, lv: 0, hold: 0, raf: 0, last: 0, timer: 0 });
  const drag = useRef<Drag | null>(null);
  const stepRef = useRef(first);
  const nRef = useRef(n);
  nRef.current = n;
  const cb = useRef(onStepChange);
  cb.current = onStepChange;

  const paint = () => {
    const s = sim.current;
    const node = el.current;
    if (!node) return;
    const lift = clamp(s.lift, 0, 1.15);
    const rot = clamp(s.v * 0.018, -14, 14);
    node.style.transform = `translate3d(${s.x.toFixed(2)}px,${(-9 * lift).toFixed(2)}px,0) rotate(${rot.toFixed(2)}deg) scale(${(1 + 0.08 * lift).toFixed(3)})`;
    node.style.setProperty("--pfs-lift", lift.toFixed(3));
  };

  const tick = (t: number) => {
    const s = sim.current;
    const dt = Math.min(0.032, Math.max(0.001, (t - s.last) / 1000));
    s.last = t;
    const dragging = !!drag.current?.on;
    if (dragging) {
      s.v *= 0.86;
    } else {
      s.v += (STIFF * (s.target - s.x) - DAMP * s.v) * dt;
      s.x += s.v * dt;
    }
    const liftTo = dragging ? 1 : s.hold || (Math.abs(s.target - s.x) > 3 ? 1 : 0);
    s.lv += (300 * (liftTo - s.lift) - 26 * s.lv) * dt;
    s.lift += s.lv * dt;
    const rest =
      !dragging && !s.hold && Math.abs(s.target - s.x) < 0.2 && Math.abs(s.v) < 4 && Math.abs(s.lift) < 0.004 && Math.abs(s.lv) < 0.03;
    if (rest) {
      s.x = s.target;
      s.v = 0;
      s.lift = 0;
      s.lv = 0;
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

  const snap = (x: number) => {
    const s = sim.current;
    cancelAnimationFrame(s.raf);
    window.clearTimeout(s.timer);
    Object.assign(s, { x, v: 0, target: x, lift: 0, lv: 0, hold: 0, raf: 0 });
    paint();
  };

  const go = (to: number, notify = true, windUp = true) => {
    const s = sim.current;
    const i = clamp(to, 0, nRef.current - 1);
    const goal = i * PITCH;
    window.clearTimeout(s.timer);
    s.hold = 0;
    if (i === stepRef.current && windUp) {
      if (prefersReduced()) return;
      s.target = goal;
      s.v += (to < i ? -1 : 1) * 260;
      run();
      return;
    }
    if (i !== stepRef.current) {
      stepRef.current = i;
      setStep(i);
      if (notify) cb.current?.(i + 1);
    }
    if (prefersReduced()) {
      snap(goal);
      return;
    }
    if (windUp && Math.abs(s.v) < 30) {
      s.target = s.x - Math.sign(goal - s.x) * 5;
      s.hold = 1;
      s.timer = window.setTimeout(() => {
        s.hold = 0;
        s.target = goal;
        run();
      }, 120);
    } else {
      s.target = goal;
    }
    run();
  };

  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    go(first, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, first, restart]);

  useEffect(() => {
    const s = sim.current;
    return () => {
      cancelAnimationFrame(s.raf);
      window.clearTimeout(s.timer);
      s.raf = 0;
    };
  }, []);

  const onDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || drag.current) return;
    const s = sim.current;
    window.clearTimeout(s.timer);
    s.target = s.x;
    s.hold = 0.45;
    drag.current = { pid: e.pointerId, sx: e.clientX, bx: s.x, lx: e.clientX, lt: e.timeStamp, on: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    setHeld(true);
    if (!prefersReduced()) run();
  };

  const onMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.pid !== e.pointerId) return;
    const s = sim.current;
    const dx = e.clientX - d.sx;
    if (!d.on && Math.abs(dx) < 4) return;
    d.on = true;
    const max = (nRef.current - 1) * PITCH;
    const raw = d.bx + dx;
    s.x = raw < 0 ? band(raw) : raw > max ? max + band(raw - max) : raw;
    const dt = Math.max(1, e.timeStamp - d.lt) / 1000;
    s.v = s.v * 0.4 + ((e.clientX - d.lx) / dt) * 0.6;
    d.lx = e.clientX;
    d.lt = e.timeStamp;
    setNear(clamp(Math.round(s.x / PITCH), 0, nRef.current - 1));
    if (prefersReduced()) paint();
    else run();
  };

  const onUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.pid !== e.pointerId) return;
    drag.current = null;
    setHeld(false);
    setNear(-1);
    const s = sim.current;
    s.hold = 0;
    if (e.type === "pointercancel") {
      go(stepRef.current, true, false);
    } else if (d.on) {
      s.v = clamp(s.v, -2400, 2400);
      go(Math.round((s.x + s.v * 0.15) / PITCH), true, false);
    } else {
      go(stepRef.current + 1);
    }
  };

  const onClick = (e: ReactMouseEvent<HTMLButtonElement>) => {
    if (e.detail === 0) go(stepRef.current + 1);
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const k = e.key;
    let to: number | null = null;
    if (k === "ArrowRight" || k === "ArrowUp") to = stepRef.current + 1;
    else if (k === "ArrowLeft" || k === "ArrowDown") to = stepRef.current - 1;
    else if (k === "Home") to = 0;
    else if (k === "End") to = n - 1;
    else if (k === "Enter" && e.shiftKey) to = stepRef.current - 1;
    if (to === null) return;
    e.preventDefault();
    go(to);
  };

  const shown = Math.min(step, n - 1);
  const slots = Array.from({ length: n }, (_, i) => i);

  return (
    <div className={className ? `${C} ${className}` : C}>
      <div className={`${C}-track`} style={{ width: n * PITCH }}>
        <div className={`${C}-slots`} aria-hidden="true">
          {slots.map((i) => (
            <div
              key={i}
              className={`${C}-slot`}
              data-state={i < shown ? "done" : i === shown ? "here" : "later"}
              data-near={near === i ? "" : undefined}
              onClick={() => go(i)}
            >
              <span className={`${C}-num`}>{i + 1}</span>
              <svg className={`${C}-check`} viewBox="0 0 16 16">
                <path d="M4 8.4 L7 11.2 L12 5.4" />
              </svg>
            </div>
          ))}
        </div>
        <button
          ref={el}
          type="button"
          role="slider"
          className={`${C}-sticker`}
          aria-label="Step"
          aria-valuemin={1}
          aria-valuemax={n}
          aria-valuenow={shown + 1}
          aria-valuetext={`Step ${shown + 1} of ${n}`}
          aria-orientation="horizontal"
          data-held={held ? "" : undefined}
          style={{ transform: `translate3d(${initX}px,0,0)` }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onClick={onClick}
          onKeyDown={onKey}
        >
          <span className={`${C}-shadow`} />
          <span className={`${C}-face`}>
            <span className={`${C}-roll`} style={{ transform: `translateY(${(-shown * 100) / n}%)` }}>
              {slots.map((i) => (
                <span key={i} className={`${C}-digit`}>
                  {i + 1}
                </span>
              ))}
            </span>
            <span className={`${C}-fold`}>
              <span className={`${C}-cut`} />
              <span className={`${C}-flap`}>
                <span className={`${C}-back`} />
              </span>
            </span>
          </span>
        </button>
      </div>
      <span className={`${C}-live`} aria-live="polite">
        {`Step ${shown + 1} of ${n}`}
      </span>
    </div>
  );
}
