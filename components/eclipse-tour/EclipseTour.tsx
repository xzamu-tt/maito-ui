// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./EclipseTour.css";
import "../../tokens.css";

const P = "maito-eclipse-tour-";

export type EclipseShape = "box" | "round";

export type TourStep = { title: string };

export type EclipseTourProps = {
  /** Ring shape around the current step. */
  shape?: EclipseShape;
  /** Index of the current step, starting at 0. */
  step?: number;
  /** Space between the step and the ring, in px. */
  padding?: number;
  /** Show the ring. */
  open?: boolean;
  steps?: TourStep[];
  onStepChange?: (index: number) => void;
  className?: string;
};

export const DEFAULT_STEPS: TourStep[] = [
  { title: "Search" },
  { title: "Your balance" },
  { title: "This week" },
  { title: "Invoices" },
  { title: "Create one" },
];

const SIZE = 32; // step button, px (mirrors the CSS)
const PITCH = 56; // distance between step centers, px (mirrors the CSS)
const STIFF = 260;
const DAMP = 22;
const BACK = 5; // anticipation: px against the direction of travel
const BACK_MS = 90;

export function EclipseTour({
  shape = "box",
  step = 0,
  padding = 6,
  open = true,
  steps = DEFAULT_STEPS,
  onStepChange,
  className,
}: EclipseTourProps) {
  const count = steps.length;
  const clamp = (i: number) => Math.min(Math.max(Math.round(i), 0), Math.max(count - 1, 0));
  const [index, setIndex] = useState(() => clamp(step));
  const first = useRef(index);
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);
  const sim = useRef({ x: index * PITCH, v: 0, to: index * PITCH, raf: 0, last: 0, wait: 0, radius: SIZE / 2 + padding });
  sim.current.radius = SIZE / 2 + padding;

  useEffect(() => { setIndex(clamp(step)); }, [step, count]); // eslint-disable-line react-hooks/exhaustive-deps

  const paint = useCallback(() => {
    const s = sim.current;
    const stretch = Math.min(Math.abs(s.v) / 2400, 0.22);
    if (ringRef.current) ringRef.current.style.transform = `translate3d(${s.x.toFixed(2)}px,0,0) scale(${(1 + stretch).toFixed(3)},${(1 - stretch / 2).toFixed(3)})`;
    if (spinRef.current) spinRef.current.style.transform = `rotate(${((s.x / s.radius) * 57.2958).toFixed(1)}deg)`;
  }, []);

  const tick = useCallback((now: number) => {
    const s = sim.current;
    const dt = Math.min((now - s.last) / 1000, 0.032);
    s.last = now;
    for (let i = 0; i < 4; i++) {
      s.v += (-STIFF * (s.x - s.to) - DAMP * s.v) * (dt / 4);
      s.x += s.v * (dt / 4);
    }
    if (Math.abs(s.v) < 2 && Math.abs(s.x - s.to) < 0.1 && !s.wait) {
      s.x = s.to;
      s.v = 0;
      s.raf = 0;
      paint();
      return;
    }
    paint();
    s.raf = requestAnimationFrame(tick);
  }, [paint]);

  useEffect(() => {
    const s = sim.current;
    const goal = index * PITCH;
    if (goal === s.to && !s.wait) return;
    window.clearTimeout(s.wait);
    s.wait = 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      s.x = s.to = goal;
      s.v = 0;
      paint();
      return;
    }
    if (Math.abs(s.v) < 40 && Math.abs(goal - s.x) > 1) {
      // At rest: lean back a little first, then go.
      s.to = s.x - Math.sign(goal - s.x) * BACK;
      s.wait = window.setTimeout(() => { s.wait = 0; s.to = goal; }, BACK_MS);
    } else {
      s.to = goal; // mid-flight: keep position and velocity, just retarget
    }
    if (!s.raf) {
      s.last = performance.now();
      s.raf = requestAnimationFrame(tick);
    }
  }, [index, paint, tick]);

  useEffect(() => {
    const s = sim.current;
    return () => { cancelAnimationFrame(s.raf); window.clearTimeout(s.wait); s.raf = 0; s.wait = 0; };
  }, []);

  useEffect(() => { paint(); }, [padding, paint]);

  const go = (i: number, focus?: boolean) => {
    const next = clamp(i);
    if (focus) rootRef.current?.querySelectorAll<HTMLButtonElement>(`.${P}step`)[next]?.focus();
    if (next === index) return;
    setIndex(next);
    onStepChange?.(next);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const to = e.key === "ArrowRight" ? index + 1 : e.key === "ArrowLeft" ? index - 1 : e.key === "Home" ? 0 : e.key === "End" ? count - 1 : null;
    if (to === null) return;
    e.preventDefault();
    go(to, true);
  };

  const current = steps[index];
  const rootStyle = { "--et-pad": `${padding}px` } as CSSProperties;

  return (
    <div ref={rootRef} className={className ? `${P}root ${className}` : `${P}root`} style={rootStyle}
      data-shape={shape} data-open={open ? "" : undefined} role="group" aria-label="Tour steps" onKeyDown={onKey}>
      <div ref={ringRef} className={`${P}ring`} style={{ transform: `translate3d(${first.current * PITCH}px,0,0)` }} aria-hidden="true">
        <div className={`${P}halo`}>
          <div className={`${P}glow`} />
          <div className={`${P}band`}><div ref={spinRef} className={`${P}spin`} /></div>
          <div className={`${P}core`} />
        </div>
      </div>
      {steps.map((s, i) => (
        <button key={i} type="button" className={`${P}step`} aria-label={s.title}
          aria-current={i === index ? "step" : undefined} onClick={() => go(i)}>
          {i + 1}
        </button>
      ))}
      <span className={`${P}sr`} aria-live="polite">{current ? `Step ${index + 1} of ${count}: ${current.title}` : ""}</span>
    </div>
  );
}
