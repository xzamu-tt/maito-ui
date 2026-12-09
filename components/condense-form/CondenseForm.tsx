// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import "./CondenseForm.css";
import "../../tokens.css";

const c = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).map((n) => `maito-condense-form-${n}`).join(" ");

export type CondenseFormSize = "regular" | "compact";

export type CondenseFormProps = {
  /** One word under the number. */
  label?: string;
  min?: number;
  max?: number;
  /** Starting number; a new value rolls to it. */
  value?: number;
  size?: CondenseFormSize;
  onChange?: (value: number) => void;
  ariaLabel?: string;
  className?: string;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const MINUS = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" /></svg>;
const PLUS = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12" /></svg>;

/* spring of the roll: slightly underdamped, so the digit overshoots and rests */
const STIFF = 210;
const DAMP = 20;
const KICK = 2.4; // counter-move before the roll, in digits per second
const BUMP = 5; // push past a limit, in digits per second

export function CondenseForm({
  label = "Guests",
  min = 1,
  max = 12,
  value = 2,
  size = "regular",
  onChange,
  ariaLabel,
  className,
}: CondenseFormProps) {
  const uid = useId();
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  const [num, setNum] = useState(() => clamp(Math.round(value), lo, hi));
  const a = useRef<HTMLSpanElement>(null);
  const b = useRef<HTMLSpanElement>(null);
  const sim = useRef({ x: num, v: 0, target: num, raf: 0, last: 0, lo, hi });
  sim.current.lo = lo;
  sim.current.hi = hi;

  /* two digits share the window: the one leaving and the one arriving */
  const paint = () => {
    const s = sim.current;
    const base = Math.floor(s.x);
    const frac = s.x - base;
    const put = (el: HTMLSpanElement | null, n: number, off: number) => {
      if (!el) return;
      const text = n >= s.lo && n <= s.hi ? String(n) : "";
      if (el.textContent !== text) el.textContent = text;
      el.style.transform = `translateY(${(off * 100).toFixed(2)}%)`;
      el.style.opacity = String(Math.max(0, 1 - Math.abs(off) * 1.15).toFixed(3));
    };
    put(a.current, base, -frac);
    put(b.current, base + 1, 1 - frac);
  };

  const run = () => {
    const s = sim.current;
    if (s.raf) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      s.x = s.target;
      s.v = 0;
      paint();
      return;
    }
    s.last = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.032, s.last ? (now - s.last) / 1000 : 0.016);
      s.last = now;
      s.v += (STIFF * (s.target - s.x) - DAMP * s.v) * dt;
      s.x += s.v * dt;
      if (Math.abs(s.v) < 0.02 && Math.abs(s.target - s.x) < 0.002) {
        s.x = s.target;
        s.v = 0;
        s.raf = 0;
        paint();
        return;
      }
      paint();
      s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  };

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  /* roll to a new number from wherever the digit is now */
  useEffect(() => {
    const s = sim.current;
    if (s.target === num) return;
    s.v -= Math.sign(num - s.target) * KICK;
    s.target = num;
    run();
  }, [num]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setNum(clamp(Math.round(value), lo, hi));
  }, [value, lo, hi]);

  const go = (to: number, dir: number) => {
    const next = clamp(to, lo, hi);
    if (next === num) {
      /* at a limit: the digit stretches past it and comes back */
      sim.current.v += dir * BUMP;
      run();
      return;
    }
    setNum(next);
    onChange?.(next);
  };

  const keys = (e: KeyboardEvent) => {
    const to: Record<string, [number, number]> = {
      ArrowUp: [num + 1, 1], ArrowRight: [num + 1, 1],
      ArrowDown: [num - 1, -1], ArrowLeft: [num - 1, -1],
      Home: [lo, -1], End: [hi, 1],
    };
    if (e.key in to) {
      e.preventDefault();
      go(...to[e.key]);
    }
  };

  const name = ariaLabel ?? label;
  const lower = label.toLowerCase();

  return (
    <div className={[c("root", size === "compact" && "compact"), className].filter(Boolean).join(" ")}>
      <button
        type="button" tabIndex={-1} className={c("step", num <= lo && "end")}
        aria-label={`Fewer ${lower}`} aria-disabled={num <= lo}
        onClick={() => go(num - 1, -1)}
      >
        {MINUS}
      </button>
      <div
        role="spinbutton" tabIndex={0} className={c("num")} aria-label={name}
        aria-valuenow={num} aria-valuemin={lo} aria-valuemax={hi} aria-valuetext={`${num} ${lower}`}
        onKeyDown={keys}
      >
        <span className={c("window")} aria-hidden="true">
          <span ref={a} className={c("digit")}>{num}</span>
          <span ref={b} className={c("digit", "next")} />
        </span>
        <span id={`${uid}-label`} className={c("label")} aria-hidden="true">{label}</span>
      </div>
      <button
        type="button" tabIndex={-1} className={c("step", num >= hi && "end")}
        aria-label={`More ${lower}`} aria-disabled={num >= hi}
        onClick={() => go(num + 1, 1)}
      >
        {PLUS}
      </button>
      <p className={c("sr")} aria-live="polite">{`${num} ${lower}`}</p>
    </div>
  );
}
