// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import "./ArchOdometer.css";
import "../../tokens.css";

const p = "maito-arch-odometer";
const STIFFNESS = 260;
const DAMPING = 22;
const ANTICIPATION_MS = 80;
const ANTICIPATION = 0.14;
const HOLD_DELAY_MS = 400;
const HOLD_EVERY_MS = 90;
const DRAG_PX = 26;

export type ArchOdometerProps = {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  onChange?: (value: number) => void;
  className?: string;
};

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const mod = (n: number, m: number) => ((n % m) + m) % m;
const band = (over: number) => (0.45 * over) / (over + 1);

/* Where a wheel sits (0–10) for a continuous count: it turns only while every wheel to its right passes 9 → 0. */
const wheel = (pos: number, place: number) => {
  const base = 10 ** place;
  return mod(Math.floor(pos / base), 10) + Math.max(0, mod(pos, base) - (base - 1));
};
const shift = (d: number) => `translateY(${(-d / 11) * 100}%)`;

export function ArchOdometer({
  value,
  defaultValue = 8,
  min = 0,
  max = 120,
  step = 1,
  label = "Quantity",
  onChange,
  className,
}: ArchOdometerProps) {
  const lo = Math.max(0, Math.floor(min));
  const hi = Math.max(lo, Math.floor(max));
  const clamp = (n: number) => Math.min(hi, Math.max(lo, Math.round(n)));

  const [cur, setCur] = useState(() => clamp(value ?? defaultValue));
  const first = useRef(cur);
  const sim = useRef({ pos: cur, vel: 0, target: cur, antiGoal: cur, antiUntil: 0, last: 0 });
  const raf = useRef(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const strips = useRef<(HTMLSpanElement | null)[]>([]);
  const holdTimer = useRef(0);
  const drag = useRef<{ x: number; y: number; touch: boolean; base: number; t: number } | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const width = String(hi).length;

  const paint = () => {
    const { pos } = sim.current;
    strips.current.forEach((el, place) => {
      if (el) el.style.transform = shift(wheel(pos, place));
    });
  };
  const rest = () => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    const s = sim.current;
    s.pos = s.target;
    s.vel = 0;
    paint();
    rootRef.current?.removeAttribute("data-rolling");
  };
  const frame = (t: number) => {
    const s = sim.current;
    const dt = Math.min(0.032, Math.max(0, (t - s.last) / 1000));
    s.last = t;
    const waiting = t < s.antiUntil;
    const goal = waiting ? s.antiGoal : s.target;
    const damping = Math.abs(s.pos - s.target) > 2 ? 2 * Math.sqrt(STIFFNESS) : DAMPING;
    s.vel += (-STIFFNESS * (s.pos - goal) - damping * s.vel) * dt;
    s.pos += s.vel * dt;
    if (!waiting && Math.abs(s.pos - s.target) < 0.002 && Math.abs(s.vel) < 0.02) return rest();
    paint();
    raf.current = requestAnimationFrame(frame);
  };
  const start = () => {
    if (reduced()) return rest();
    rootRef.current?.setAttribute("data-rolling", "");
    if (raf.current) return;
    sim.current.last = performance.now();
    raf.current = requestAnimationFrame(frame);
  };

  const commit = (n: number, notify: boolean) => {
    sim.current.target = n;
    setCur(n);
    if (notify) onChangeRef.current?.(n);
  };

  /* Returns true when the full move fitted inside the limits. */
  const set = (n: number) => {
    const s = sim.current;
    const next = clamp(n);
    const dir = Math.sign(n - s.target);
    if (next === s.target) {
      if (dir && !reduced()) {
        s.vel += dir * 6;
        start();
      }
      return false;
    }
    if (!raf.current && !drag.current) {
      s.antiGoal = s.pos - dir * ANTICIPATION;
      s.antiUntil = performance.now() + ANTICIPATION_MS;
    }
    commit(next, true);
    start();
    return next === n;
  };
  const by = (k: number) => set(sim.current.target + k * step);

  useEffect(() => {
    const s = sim.current;
    const n = clamp(value ?? s.target);
    if (n !== s.target) commit(n, false);
    if (drag.current) return;
    if (n === s.pos && !raf.current) paint();
    else start();
  }, [value, lo, hi, width]);

  const stopHold = () => window.clearTimeout(holdTimer.current);
  /* A finger steps on release, so a scroll that starts on a button changes nothing. */
  const tap = useRef(false);
  const startHold = (sign: number) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    stopHold();
    tap.current = e.pointerType !== "mouse";
    if (!tap.current && !by(sign)) return;
    const tick = () => {
      tap.current = false;
      if (!by(sign)) return;
      holdTimer.current = window.setTimeout(tick, HOLD_EVERY_MS);
    };
    holdTimer.current = window.setTimeout(tick, HOLD_DELAY_MS);
  };

  const cancelHold = () => {
    tap.current = false;
    stopHold();
  };
  const click = (sign: number) => (e: { detail: number }) => {
    if (e.detail === 0 || tap.current) by(sign);
    tap.current = false;
  };

  const onDown = (e: ReactPointerEvent<HTMLSpanElement>) => {
    if (e.button !== 0) return;
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    const s = sim.current;
    s.antiUntil = 0;
    s.vel = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, touch: e.pointerType !== "mouse", base: s.pos, t: performance.now() };
  };
  const onMove = (e: ReactPointerEvent<HTMLSpanElement>) => {
    const g = drag.current;
    if (!g) return;
    const s = sim.current;
    const raw = g.base + (g.touch ? e.clientX - g.x : g.y - e.clientY) / DRAG_PX;
    const near = clamp(raw);
    const pos = reduced() ? near : raw > hi ? hi + band(raw - hi) : raw < lo ? lo - band(lo - raw) : raw;
    const now = performance.now();
    s.vel = s.vel * 0.6 + ((pos - s.pos) / Math.max(1, now - g.t)) * 400;
    s.pos = pos;
    g.t = now;
    paint();
    if (!reduced()) rootRef.current?.setAttribute("data-rolling", "");
    if (near !== s.target) commit(near, true);
  };
  const onUp = () => {
    const g = drag.current;
    drag.current = null;
    if (!g) return;
    const s = sim.current;
    if (performance.now() - g.t > 80) s.vel = 0;
    const land = clamp(s.pos + s.vel * 0.15);
    if (land !== s.target) commit(land, true);
    start();
  };

  const onKey = (e: ReactKeyboardEvent<HTMLSpanElement>) => {
    const moves: Record<string, () => void> = {
      ArrowUp: () => by(1),
      ArrowRight: () => by(1),
      ArrowDown: () => by(-1),
      ArrowLeft: () => by(-1),
      PageUp: () => by(10),
      PageDown: () => by(-10),
      Home: () => set(lo),
      End: () => set(hi),
    };
    const go = moves[e.key];
    if (!go) return;
    e.preventDefault();
    go();
  };

  useEffect(() => () => {
    window.clearTimeout(holdTimer.current);
    cancelAnimationFrame(raf.current);
  }, []);

  const lit = String(cur).length;

  return (
    <div ref={rootRef} className={[p, className].filter(Boolean).join(" ")}>
      <button type="button" className={`${p}-btn`} tabIndex={-1} aria-label="Decrease" data-off={cur <= lo || undefined}
        onPointerDown={startHold(-1)} onPointerUp={stopHold} onPointerLeave={stopHold} onPointerCancel={cancelHold}
        onContextMenu={(e) => e.preventDefault()} onClick={click(-1)}>
        <svg className={`${p}-icon`} viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10" /></svg>
      </button>
      <span
        className={`${p}-value`}
        role="spinbutton"
        tabIndex={0}
        aria-label={label}
        aria-valuenow={cur}
        aria-valuemin={lo}
        aria-valuemax={hi}
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {Array.from({ length: width }, (_, i) => {
          const place = width - 1 - i;
          return (
            <span key={place} className={`${p}-window`} aria-hidden="true" data-lead={place >= lit || undefined}>
              <span
                ref={(el) => {
                  strips.current[place] = el;
                }}
                className={`${p}-strip`}
                style={{ transform: shift(wheel(first.current, place)) }}
              >
                {Array.from({ length: 11 }, (_, n) => (
                  <span key={n} className={`${p}-cell`}>{n % 10}</span>
                ))}
              </span>
            </span>
          );
        })}
        <span className={`${p}-glow`} aria-hidden="true" />
      </span>
      <button type="button" className={`${p}-btn`} tabIndex={-1} aria-label="Increase" data-off={cur >= hi || undefined}
        onPointerDown={startHold(1)} onPointerUp={stopHold} onPointerLeave={stopHold} onPointerCancel={cancelHold}
        onContextMenu={(e) => e.preventDefault()} onClick={click(1)}>
        <svg className={`${p}-icon`} viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10M10 5v10" /></svg>
      </button>
    </div>
  );
}

export default ArchOdometer;
