// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./DriftCountdown.css";
import "../../tokens.css";

export type DriftUnit = "days" | "hours";

export type DriftCountdownProps = {
  /** Time left, in days. */
  days?: number;
  /** Count shown in days or in hours. */
  unit?: DriftUnit;
  onChange?: (hoursLeft: number) => void;
};

const H = 1, D = 24;
const UNIT = { days: { size: D, one: "day", many: "days" }, hours: { size: H, one: "hour", many: "hours" } };
const DIGITS = "0123456789".split("");
const STEP = 28; /* px of drag per unit */
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function DriftCountdown({ days = 12, unit = "days", onChange }: DriftCountdownProps) {
  const start = Math.max(1, Math.round(days)) * D;
  const [left, setLeft] = useState(start); /* hours left */
  const [live, setLive] = useState(false);
  const [held, setHeld] = useState(false);
  const [said, setSaid] = useState("");
  const numRef = useRef<HTMLSpanElement>(null);
  const leftRef = useRef(start);
  /* x/v: spring offset of the number; d: live drag offset on top of it */
  const spring = useRef({ x: 0, v: 0, d: 0 });
  const drag = useRef<{ y: number; steps: number; t: number; py: number; vel: number } | null>(null);
  const raf = useRef(0);
  const liveTimer = useRef(0);

  const u = UNIT[unit];
  const n = Math.max(1, Math.floor(left / u.size));
  const text = `${n} ${n === 1 ? u.one : u.many} left`;

  const place = () => {
    const s = spring.current;
    if (numRef.current) numRef.current.style.transform = `translateY(${(s.x + s.d).toFixed(2)}px)`;
  };
  /* one spring carries every nudge: it always continues from where it is, then stops */
  const run = () => {
    if (raf.current) return;
    let last = 0;
    const frame = (t: number) => {
      const dt = Math.min(0.032, (t - (last || t)) / 1000); last = t;
      const s = spring.current;
      s.v += (-s.x * 210 - s.v * 17) * dt; s.x += s.v * dt;
      if (Math.abs(s.x) < 0.1 && Math.abs(s.v) < 2) { s.x = s.v = 0; place(); raf.current = 0; return; }
      place();
      raf.current = requestAnimationFrame(frame);
    };
    raf.current = requestAnimationFrame(frame);
  };
  const flash = () => {
    setLive(true);
    clearTimeout(liveTimer.current);
    liveTimer.current = window.setTimeout(() => setLive(false), 720);
  };
  useEffect(() => () => { cancelAnimationFrame(raf.current); clearTimeout(liveTimer.current); }, []);

  const first = useRef(true);
  useEffect(() => {
    leftRef.current = start; setLeft(start);
  }, [start]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    flash();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start, unit]);

  /* returns false at the lower limit */
  const move = (dir: number, nudge: boolean) => {
    const next = leftRef.current + dir * u.size;
    if (next < u.size) return false;
    leftRef.current = next; setLeft(next); flash();
    /* anticipation: the number dips against the roll, the digits follow 70 ms later */
    if (nudge && !reduced()) { spring.current.v += dir * 170; run(); }
    const m = Math.floor(next / u.size);
    setSaid(`${m} ${m === 1 ? u.one : u.many} left`);
    onChange?.(next);
    return true;
  };
  const bump = () => { if (!reduced()) { spring.current.v += 120; run(); } };

  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    if (!move(map[e.key], true)) bump();
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, steps: 0, t: e.timeStamp, py: e.clientY, vel: 0 };
    setHeld(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const g = drag.current, s = spring.current;
    if (!g) return;
    const dt = e.timeStamp - g.t;
    if (dt > 0) { g.vel = ((e.clientY - g.py) / dt) * 1000; g.t = e.timeStamp; g.py = e.clientY; }
    const dy = e.clientY - g.y;
    let want = Math.round(dy / STEP);
    /* up adds, down removes; each step re-centers the grip without a jump */
    while (want !== g.steps) {
      const dir = want < g.steps ? 1 : -1;
      if (!move(dir, false)) break;
      g.steps -= dir;
      if (!reduced()) s.x -= dir * STEP;
    }
    const rem = dy - g.steps * STEP;
    /* 1:1 inside a step, rubber-band past the lower limit */
    s.d = reduced() ? 0 : Math.abs(rem) > STEP / 2 ? Math.sign(rem) * (STEP / 2 + (Math.abs(rem) - STEP / 2) * 0.3) : rem;
    place();
    if (s.x) run();
  };
  const onUp = () => {
    const g = drag.current, s = spring.current;
    if (!g) return;
    drag.current = null;
    setHeld(false);
    s.x += s.d; s.d = 0;
    s.v += Math.max(-600, Math.min(600, g.vel));
    if (s.x || s.v) run();
  };

  const chars = [...String(n)];

  return (
    <div className="maito-drift-countdown">
      <div
        className="maito-drift-countdown-figure"
        tabIndex={0}
        role="spinbutton"
        aria-label={`${u.many} left`}
        aria-valuenow={n}
        aria-valuemin={1}
        aria-valuetext={text}
        data-live={live ? "" : undefined}
        data-held={held ? "" : undefined}
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <span ref={numRef} className="maito-drift-countdown-num" aria-hidden="true">
          {chars.map((c, k) => (
            <span key={chars.length - k} className="maito-drift-countdown-dig">
              <span style={{ "--k": chars.length - 1 - k, transform: `translateY(${-Number(c) * 10}%)` } as CSSProperties}>
                {DIGITS.map((d) => <i key={d}>{d}</i>)}
              </span>
            </span>
          ))}
        </span>
        <span className="maito-drift-countdown-unit" aria-hidden="true">{n === 1 ? u.one : u.many}</span>
        <span className="maito-drift-countdown-aurora" aria-hidden="true" />
      </div>
      <p className="maito-drift-countdown-sr" aria-live="polite">{said}</p>
    </div>
  );
}
