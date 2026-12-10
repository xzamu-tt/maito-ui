// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./StrideStepper.css";
import "../../tokens.css";

export type StrideStepperProps = {
  /** Current step, 1-based. */
  step?: number;
  /** Step names, at least two. */
  steps?: string[];
  /** Called with the new 1-based step when a step is chosen. */
  onStepChange?: (step: number) => void;
  className?: string;
};

export const DEFAULT_STEPS = ["Cart", "Account", "Shipping", "Delivery", "Payment", "Review"];

/* layout, px */
const DOT = 30;
const PILL = 116;
const GAP = 8;
const PITCH = DOT + GAP;

/* spring for the pill */
const STIFF = 260;
const DAMP = 22;
const KICK = 320;

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

export function StrideStepper({ step = 4, steps = DEFAULT_STEPS, onStepChange, className }: StrideStepperProps) {
  const list = steps.length >= 2 ? steps : DEFAULT_STEPS;
  const n = list.length;
  const clamp = (v: number) => Math.max(0, Math.min(n - 1, Math.round(v) - 1));
  const [current, setCurrent] = useState(() => clamp(step));
  const [startX] = useState(() => clamp(step) * PITCH);
  const [live, setLive] = useState("");

  const pillRef = useRef<HTMLDivElement>(null);
  const sim = useRef({ x: startX, v: 0, target: startX, dir: 1, raf: 0, last: 0 });
  const mounted = useRef(false);

  /* follow the step prop */
  useEffect(() => {
    if (mounted.current) setCurrent(clamp(step));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);
  useEffect(() => { setCurrent(c => Math.min(c, n - 1)); }, [n]);

  /* the pill: crouch back, hop to the new slot, land and settle */
  useEffect(() => {
    const el = pillRef.current;
    const m = sim.current;
    const target = current * PITCH;
    if (!mounted.current) { mounted.current = true; return; }
    if (target === m.target) return;
    setLive(`Step ${current + 1} of ${n}: ${list[current]}`);
    m.target = target;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(m.raf);
      m.raf = 0; m.x = target; m.v = 0;
      el.style.transform = `translate3d(${target}px,0,0)`;
      return;
    }
    m.dir = target > m.x ? 1 : -1;
    m.v -= m.dir * KICK;
    if (m.raf) return;
    m.last = 0;
    const tick = (now: number) => {
      const dt = m.last ? Math.min(0.034, (now - m.last) / 1000) : 0.016;
      m.last = now;
      for (let i = 0; i < 4; i++) {
        m.v += (STIFF * (m.target - m.x) - DAMP * m.v) * (dt / 4);
        m.x += m.v * (dt / 4);
      }
      if (Math.abs(m.v) < 2 && Math.abs(m.target - m.x) < 0.2) {
        m.x = m.target; m.v = 0; m.raf = 0;
        el.style.transform = `translate3d(${m.x}px,0,0)`;
        return;
      }
      const along = m.v * m.dir;
      const lift = Math.min(16, Math.max(0, along) * 0.035);
      const crouch = Math.min(0.12, Math.max(0, -along) * 0.0004);
      const sy = 1 - crouch + lift * 0.004;
      const sx = 1 + crouch - lift * 0.003;
      el.style.transform = `translate3d(${m.x.toFixed(2)}px,${(-lift).toFixed(2)}px,0) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
      m.raf = requestAnimationFrame(tick);
    };
    m.raf = requestAnimationFrame(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  useEffect(() => {
    const m = sim.current;
    return () => { cancelAnimationFrame(m.raf); m.raf = 0; };
  }, []);

  const goTo = (j: number) => {
    const next = Math.max(0, Math.min(n - 1, j));
    if (next === current) return;
    setCurrent(next);
    onStepChange?.(next + 1);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); goTo(current + 1); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); goTo(current - 1); }
    else if (e.key === "Home") { e.preventDefault(); goTo(0); }
    else if (e.key === "End") { e.preventDefault(); goTo(n - 1); }
  };

  const width = (n - 1) * PITCH + PILL;

  return (
    <nav className={cx("maito-stride-stepper-root", className)} aria-label="Progress" onKeyDown={onKey}>
      <ol className="maito-stride-stepper-track" style={{ width }}>
        {list.map((name, j) => {
          const here = j === current;
          const slot: CSSProperties = {
            transform: `translate3d(${j * PITCH + (j > current ? PILL - DOT : 0)}px,0,0)`,
            transitionDelay: `${Math.min(4, Math.abs(j - current)) * 30}ms`,
          };
          return (
            <li key={j} className="maito-stride-stepper-slot" style={slot}>
              <button
                type="button"
                className={cx("maito-stride-stepper-dot", here && "maito-stride-stepper-here", j < current && "maito-stride-stepper-done")}
                aria-label={`Step ${j + 1}: ${name}`}
                aria-current={here ? "step" : undefined}
                onClick={() => goTo(j)}
              >
                <span aria-hidden="true">{j + 1}</span>
              </button>
            </li>
          );
        })}
        <li className="maito-stride-stepper-slot maito-stride-stepper-float" aria-hidden="true">
          <div ref={pillRef} className="maito-stride-stepper-pill" style={{ transform: `translate3d(${startX}px,0,0)` }}>
            <span key={current} className="maito-stride-stepper-label">
              <b>{current + 1}</b>{list[current]}
            </span>
          </div>
        </li>
      </ol>
      <p className="maito-stride-stepper-sr" aria-live="polite">{live}</p>
    </nav>
  );
}

export default StrideStepper;
