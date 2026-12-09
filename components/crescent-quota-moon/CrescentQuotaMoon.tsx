// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./CrescentQuotaMoon.css";
import "../../tokens.css";

const SIZES = { small: 64, medium: 96, large: 144 } as const;
const FULL = 1.04;

/* lit share of the disc when the shadow sits d diameters off centre */
function lit(d: number) {
  if (d >= 1) return 1;
  if (d <= 0) return 0;
  return 1 - (2 * 0.25 * Math.acos(d) - (d * Math.sqrt(1 - d * d)) / 2) / (Math.PI * 0.25);
}
/* shadow offset (in diameters) whose uncovered area equals the lit share f */
function offsetFor(f: number) {
  if (f >= 1) return FULL;
  let lo = 0, hi = 1;
  for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (lit(m) < f) lo = m; else hi = m; }
  return lo;
}
/* past the ends the shadow follows at a third of the pointer */
function band(o: number) {
  return o < 0 ? o * 0.3 : o > FULL ? FULL + (o - FULL) * 0.3 : o;
}

export interface CrescentQuotaMoonProps {
  /** Size of the moon. */
  size?: "small" | "medium" | "large";
  /** How many items fit in the quota. */
  max?: number;
  /** Label under the count. */
  label?: string;
  /** Increment to add one. */
  add?: number;
  /** Increment to remove one. */
  remove?: number;
}

export function CrescentQuotaMoon({ size = "medium", max = 6, label = "Selected", add = 0, remove = 0 }: CrescentQuotaMoonProps) {
  const cap = Math.max(1, Math.round(max));
  const [count, setCount] = useState(3);
  const [press, setPress] = useState(false);
  const [said, setSaid] = useState("");
  const n = Math.min(count, cap);
  const first = useRef(offsetFor(n / cap));
  const moonRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLSpanElement>(null);
  const S = useRef({
    pos: first.current, vel: 0, to: first.current, raf: 0, last: 0, n, cap,
    g: null as null | { x0: number; o0: number; m: number; moved: boolean; lx: number; lt: number; v: number },
  });
  S.current.cap = cap;

  const paint = () => { if (shadeRef.current) shadeRef.current.style.transform = `translateX(${-S.current.pos * 100}%)`; };
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const halt = () => { cancelAnimationFrame(S.current.raf); S.current.raf = 0; };
  /* one spring owns the shadow: every new target continues from the current position and speed */
  const run = () => {
    const s = S.current;
    if (still()) { halt(); s.pos = s.to; s.vel = 0; paint(); return; }
    if (s.raf) return;
    s.last = 0;
    const tick = (t: number) => {
      const dt = s.last ? Math.min(0.032, (t - s.last) / 1000) : 0.016;
      s.last = t;
      s.vel += (220 * (s.to - s.pos) - 19 * s.vel) * dt;
      s.pos += s.vel * dt;
      if (Math.abs(s.vel) < 0.002 && Math.abs(s.to - s.pos) < 0.0005) { s.pos = s.to; s.vel = 0; s.raf = 0; paint(); return; }
      paint();
      s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  };
  const settle = (next: number, kick: boolean) => {
    const s = S.current;
    s.to = offsetFor(next / s.cap);
    /* anticipation: the shadow leans back a hair before it travels */
    if (kick && next !== s.n) s.vel -= Math.sign(s.to - s.pos) * 1.3;
    if (next !== s.n) { s.n = next; setCount(next); setSaid(`${next} of ${s.cap}`); }
    run();
  };
  const refuse = () => {
    if (!still()) moonRef.current?.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(-5px)" }, { transform: "translateX(3px)" }, { transform: "translateX(0)" }],
      { duration: 360, easing: "cubic-bezier(.22,1,.36,1)" },
    );
    setSaid(`Limit reached: ${S.current.cap}`);
  };
  const step = (d: number) => {
    const s = S.current, next = Math.max(0, Math.min(s.cap, s.n + d));
    if (next === s.n) { if (d > 0) refuse(); return; }
    settle(next, true);
  };

  useEffect(() => {
    const s = S.current;
    if (s.n > cap) { s.n = cap; setCount(cap); }
    s.to = offsetFor(s.n / cap);
    if (s.to !== s.pos && !s.g?.moved) run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cap]);
  useEffect(() => halt, []);

  const seen = useRef({ add, remove });
  useEffect(() => {
    const p = seen.current;
    if (add !== p.add) step(1);
    else if (remove !== p.remove) step(-1);
    seen.current = { add, remove };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [add, remove]);

  /* drag the shadow: it follows the pointer 1:1 and keeps its speed on release */
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    S.current.g = { x0: e.clientX, o0: S.current.pos, m: e.currentTarget.getBoundingClientRect().width || 96, moved: false, lx: e.clientX, lt: e.timeStamp, v: 0 };
    setPress(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = S.current, g = s.g;
    if (!g) return;
    if (!g.moved) {
      if (Math.abs(e.clientX - g.x0) < 4) return;
      g.moved = true; g.x0 = e.clientX; g.o0 = s.pos; halt();
    }
    const dt = (e.timeStamp - g.lt) / 1000;
    if (dt > 0) g.v = g.v * 0.4 + ((g.lx - e.clientX) / g.m / dt) * 0.6;
    g.lx = e.clientX; g.lt = e.timeStamp;
    s.pos = band(g.o0 + (g.x0 - e.clientX) / g.m);
    paint();
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const s = S.current, g = s.g;
    if (!g) return;
    s.g = null;
    setPress(false);
    if (!g.moved) { if (e.type === "pointerup") step(1); return; }
    const v = e.timeStamp - g.lt > 80 ? 0 : Math.max(-6, Math.min(6, g.v));
    s.vel = v;
    settle(Math.round(lit(Math.max(0, Math.min(1, s.pos + v * 0.12))) * s.cap), false);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = e.key;
    const d = k === "ArrowRight" || k === "ArrowUp" || k === "Enter" || k === " " ? 1
      : k === "ArrowLeft" || k === "ArrowDown" ? -1
      : k === "Home" ? -S.current.n : k === "End" ? S.current.cap - S.current.n : 0;
    if (!d && k !== "Home" && k !== "End") return;
    e.preventDefault();
    if (d) step(d);
  };

  const p = "maito-crescent-quota-moon-";
  const px = SIZES[size] ?? 96;
  const digits = Array.from({ length: cap + 1 }, (_, k) => k);
  return (
    <div className={`${p}root${n >= cap ? ` ${p}full` : ""}`}>
      <div
        ref={moonRef}
        className={`${p}moon${press ? ` ${p}press` : ""}`}
        style={{ width: px, height: px }}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={cap}
        aria-valuenow={n}
        aria-valuetext={`${n} of ${cap}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
      >
        <span className={`${p}disc`}>
          <span className={`${p}aurora`} />
          <span ref={shadeRef} className={`${p}shade`} style={{ transform: `translateX(${-first.current * 100}%)` }} />
        </span>
      </div>
      <div className={`${p}count`} aria-hidden="true">
        <span className={`${p}roll`}>
          <span className={`${p}strip`} style={{ transform: `translateY(${-n}em)` }}>
            {digits.map((k) => <span key={k}>{k}</span>)}
          </span>
        </span>
        <span className={`${p}of`}>/ {cap}</span>
        <span className={`${p}k`}>{label}</span>
      </div>
      <p className={`${p}sr`} aria-live="polite">{said}</p>
    </div>
  );
}
