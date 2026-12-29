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
const STEP = 28; /* px of sideways drag per unit */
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
  const drag = useRef<{ x: number; steps: number } | null>(null);
  const raf = useRef(0);
  const liveTimer = useRef(0);

  const u = UNIT[unit];
  const n = Math.max(1, Math.floor(left / u.size));
  const text = `${n} ${n === 1 ? u.one : u.many} left`;

  const place = () => {
    const s = spring.current;
    if (numRef.current) numRef.current.style.transform = `translate(${s.d.toFixed(2)}px, ${s.x.toFixed(2)}px)`;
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
    drag.current = { x: e.clientX, steps: 0 };
    setHeld(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const g = drag.current, s = spring.current;
    if (!g) return;
    const dx = e.clientX - g.x;
    const want = Math.round(dx / STEP);
    /* right adds, left removes */
    while (want !== g.steps) {
      const dir = want > g.steps ? 1 : -1;
      if (!move(dir, true)) break;
      g.steps += dir;
    }
    s.d = reduced() ? 0 : Math.max(-10, Math.min(10, (dx - g.steps * STEP) * 0.4));
    place();
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = null;
    setHeld(false);
    spring.current.d = 0;
    place();
    run();
  };
  const tap = (dir: number) => { if (!move(dir, true)) bump(); };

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
      <div className="maito-drift-countdown-steps">
        <button type="button" className="maito-drift-countdown-step" aria-label={`One ${u.one} less`} disabled={n <= 1} onClick={() => tap(-1)}>−</button>
        <button type="button" className="maito-drift-countdown-step" aria-label={`One ${u.one} more`} onClick={() => tap(1)}>+</button>
      </div>
      <p className="maito-drift-countdown-sr" aria-live="polite">{said}</p>
    </div>
  );
}
