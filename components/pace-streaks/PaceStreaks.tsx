// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./PaceStreaks.css";
import "../../tokens.css";

const P = "maito-pace-streaks";

export type PaceStreaksProps = {
  /** Current rate. */
  pace?: number;
  /** Rate that counts as on target; from there the streaks turn aurora. */
  target?: number;
  /** Rate that gives full-length streaks. */
  max?: number;
  /** Unit after the number. */
  unit?: string;
  ariaLabel?: string;
  className?: string;
};

const N = 7;
const RANK = [5, 3, 1, 0, 2, 4, 6]; // middle streaks appear first
const JITTER = Array.from({ length: N }, (_, i) => 0.72 + 0.28 * Math.cos(i * 2.1));
const K = 170; // spring stiffness
const C = 16; // spring damping: one small overshoot, then rest

const lenFor = (pace: number, max: number) => (pace <= 0 ? 0 : 0.18 + 0.82 * Math.min(1, pace / max));
const countFor = (pace: number, max: number) => (pace <= 0 ? 0 : Math.max(2, Math.min(N, Math.round(2 + (5 * pace) / max))));
const wantFor = (i: number, pace: number, max: number) => (RANK[i] < countFor(pace, max) ? lenFor(pace, max) * JITTER[i] : 0);
const streakStyle = (i: number, len: number) => ({
  transform: `translateY(${(i - 3) * 1.5}px) rotate(${((3 - i) * 3).toFixed(1)}deg) scaleX(${Math.max(0, len).toFixed(4)})`,
  opacity: Math.min(1, Math.max(0, len) * 10).toFixed(3),
});

export function PaceStreaks({
  pace = 110,
  target = 140,
  max = 220,
  unit = "/min",
  ariaLabel = "Current pace",
  className = "",
}: PaceStreaksProps) {
  const value = Math.max(0, Math.round(pace));
  const top = Math.max(1, max);
  const hot = value > 0 && value >= target;
  const [live, setLive] = useState("");

  /* first paint is the rest state; after that only the frame loop writes these nodes */
  const first = useRef({ value, top }).current;
  const streakEls = useRef<(HTMLSpanElement | null)[]>([]);
  const headEl = useRef<HTMLSpanElement>(null);
  const numEl = useRef<HTMLSpanElement>(null);
  const anim = useRef({
    len: JITTER.map((_, i) => wantFor(i, first.value, first.top)),
    vel: JITTER.map(() => 0),
    wait: JITTER.map(() => 0),
    head: 0,
    headVel: 0,
    shown: first.value,
    goal: first.value,
    top: first.top,
    raf: 0,
    last: 0,
  });

  const write = () => {
    const a = anim.current;
    streakEls.current.forEach((el, i) => {
      if (!el) return;
      const s = streakStyle(i, a.len[i]);
      el.style.transform = s.transform;
      el.style.opacity = s.opacity;
    });
    if (headEl.current) headEl.current.style.transform = `translateX(${a.head.toFixed(2)}px)`;
    if (numEl.current) numEl.current.textContent = String(Math.round(a.shown));
  };

  /* advances every spring; returns true while anything still moves */
  const step = (dt: number) => {
    const a = anim.current, s = dt / 1000;
    let moving = false;
    for (let i = 0; i < N; i++) {
      if (a.wait[i] > 0) {
        a.wait[i] -= dt;
        moving = true;
        continue;
      }
      const want = wantFor(i, a.goal, a.top);
      a.vel[i] += (-K * (a.len[i] - want) - C * a.vel[i]) * s;
      a.len[i] += a.vel[i] * s;
      if (Math.abs(a.len[i] - want) < 0.001 && Math.abs(a.vel[i]) < 0.01) (a.len[i] = want), (a.vel[i] = 0);
      else moving = true;
    }
    a.headVel += (-220 * a.head - 15 * a.headVel) * s;
    a.head += a.headVel * s;
    if (Math.abs(a.head) < 0.02 && Math.abs(a.headVel) < 0.5) (a.head = 0), (a.headVel = 0);
    else moving = true;
    a.shown += (a.goal - a.shown) * (1 - Math.exp(-dt / 170));
    if (Math.abs(a.goal - a.shown) < 0.5) a.shown = a.goal;
    else moving = true;
    return moving;
  };

  const run = () => {
    const a = anim.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(a.raf);
      a.raf = 0;
      for (let i = 0; i < N; i++) (a.len[i] = wantFor(i, a.goal, a.top)), (a.vel[i] = 0), (a.wait[i] = 0);
      a.head = a.headVel = 0;
      a.shown = a.goal;
      write();
      return;
    }
    if (a.raf) return;
    a.last = performance.now();
    const frame = (t: number) => {
      const dt = Math.min(32, t - a.last);
      a.last = t;
      const moving = step(dt);
      write();
      a.raf = moving ? requestAnimationFrame(frame) : 0;
    };
    a.raf = requestAnimationFrame(frame);
  };

  /* pace change: the head leans the other way, then the streaks follow from the middle out */
  const prev = useRef({ value, hot, top, first: true });
  useEffect(() => {
    const pr = prev.current, a = anim.current;
    prev.current = { value, hot, top, first: false };
    if (pr.first || (pr.value === value && pr.top === top && pr.hot === hot)) return;
    if (hot && !pr.hot) setLive("On target");
    else if (!hot && pr.hot && value > 0) setLive("Below target");
    if (value === 0 && pr.value > 0) setLive("Stopped");
    else if (value > 0 && pr.value === 0 && !hot) setLive("Moving");
    if (pr.value === value && pr.top === top) return;
    a.goal = value;
    a.top = top;
    a.headVel -= Math.sign(value - pr.value) * 70;
    for (let i = 0; i < N; i++) a.wait[i] = 90 + RANK[i] * 35;
    run();
  }, [value, top, hot]);

  useEffect(() => () => cancelAnimationFrame(anim.current.raf), []);

  /* press: the streaks compress and spring back out */
  const pulse = () => {
    const a = anim.current;
    for (let i = 0; i < N; i++) (a.vel[i] -= 2.4 * a.len[i]), (a.wait[i] = RANK[i] * 25);
    a.headVel -= 60;
    run();
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    if (!e.repeat) pulse();
  };

  return (
    <div
      className={`${P} ${className}`.trim()}
      data-hot={hot}
      tabIndex={0}
      role="meter"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={Math.max(top, value)}
      aria-valuenow={value}
      aria-valuetext={`${value} ${unit}`}
      onPointerDown={pulse}
      onKeyDown={onKey}
    >
      <span className={`${P}-field`} aria-hidden="true">
        {JITTER.map((_, i) => (
          <span
            key={i}
            ref={(el) => {
              streakEls.current[i] = el;
            }}
            className={`${P}-streak`}
            style={{ ...streakStyle(i, wantFor(i, first.value, first.top)), transitionDelay: `${RANK[i] * 35}ms` }}
          />
        ))}
        <span ref={headEl} className={`${P}-head`} />
      </span>
      <span className={`${P}-read`} aria-hidden="true">
        <span ref={numEl} className={`${P}-v`}>{first.value}</span>
        <span className={`${P}-u`}>{unit}</span>
      </span>
      <span className={`${P}-sr`} aria-live="polite">{live}</span>
    </div>
  );
}
