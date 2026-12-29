// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./LivingDigits.css";
import "../../tokens.css";

const p = "maito-living-digits-";
const GLYPHS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
const ROLL_K = 170, ROLL_C = 18; // slightly under-damped: the wheel overshoots, then rests
const HOP_K = 420, HOP_C = 16;
const WIND = 110; // ms of counter-move before a wheel rolls
const STAGGER = 40;

type Wheel = {
  pos: number; vel: number; target: number; hold: number; startAt: number;
  y: number; vy: number; yGoal: number;
  lift: HTMLElement | null; strip: HTMLElement | null; glow: HTMLElement | null;
};

const shift = (pos: number) => `translateY(${(-((((pos % 10) + 10) % 10) / 11) * 100).toFixed(3)}%)`;
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export type LivingDigitsProps = {
  variant?: "compact" | "card" | "hero";
  value?: number;
  className?: string;
};

export function LivingDigits({ variant = "card", value = 1284, className }: LivingDigitsProps) {
  const v = Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
  const digits = String(v).split("").map(Number);
  const n = digits.length;

  const rootRef = useRef<HTMLDivElement>(null);
  const wheels = useRef(new Map<number, Wheel>());
  const born = useRef(new Set<number>());
  const mounted = useRef(false);
  const raf = useRef(0);
  const last = useRef(0);
  const [active, setActive] = useState(0);

  const paint = (w: Wheel) => {
    if (!w.strip || !w.lift || !w.glow) return;
    const speed = Math.abs(w.vel), act = Math.min(1, Math.abs(w.target - w.pos) * 1.5 + speed * 0.15);
    const blur = Math.min(1.6, speed * 0.06);
    w.strip.style.transform = shift(w.pos);
    w.strip.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "";
    w.glow.style.opacity = act.toFixed(3);
    w.glow.style.transform = `scaleX(${(0.4 + 0.6 * act).toFixed(3)})`;
    w.lift.style.transform = Math.abs(w.y) > 0.0005 ? `translateY(${w.y.toFixed(4)}em)` : "";
  };

  const tick = (t: number) => {
    const dt = Math.min(0.032, Math.max(0.001, (t - last.current) / 1000));
    last.current = t;
    let moving = false;
    wheels.current.forEach((w) => {
      const dir = Math.sign(w.target - w.hold);
      const goal = t >= w.startAt ? w.target : t >= w.startAt - WIND ? w.hold - 0.18 * dir : w.hold;
      w.vel += (ROLL_K * (goal - w.pos) - ROLL_C * w.vel) * dt;
      w.pos += w.vel * dt;
      w.vy += (HOP_K * (w.yGoal - w.y) - HOP_C * w.vy) * dt;
      w.y += w.vy * dt;
      const rollDone = t >= w.startAt && Math.abs(w.target - w.pos) < 0.002 && Math.abs(w.vel) < 0.02;
      const hopDone = Math.abs(w.yGoal - w.y) < 0.0005 && Math.abs(w.vy) < 0.005;
      if (rollDone) { w.pos = w.target; w.vel = 0; w.hold = w.target; }
      if (hopDone) { w.y = w.yGoal; w.vy = 0; }
      if (!rollDone || !hopDone) moving = true;
      paint(w);
    });
    raf.current = moving ? requestAnimationFrame(tick) : 0;
  };
  const run = () => {
    if (raf.current) return;
    last.current = performance.now();
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const now = performance.now(), still = reduced(), first = !mounted.current;
    mounted.current = true;
    let order = 0;
    for (let k = 0; k < n; k++) {
      const target = Math.floor(v / 10 ** k);
      let w = wheels.current.get(k);
      if (!w) {
        const pos = first ? target : target - (target % 10);
        w = { pos, vel: 0, target, hold: pos, startAt: 0, y: 0, vy: 0, yGoal: 0, lift: null, strip: null, glow: null };
        wheels.current.set(k, w);
      }
      const btn = root.querySelector<HTMLElement>(`[data-place="${k}"]`);
      w.lift = btn?.querySelector<HTMLElement>(`.${p}lift`) ?? null;
      w.strip = btn?.querySelector<HTMLElement>(`.${p}strip`) ?? null;
      w.glow = btn?.querySelector<HTMLElement>(`.${p}glow`) ?? null;
      const diff = target - w.pos;
      if (Math.abs(diff) > 0.001 || w.target !== target) {
        // long jumps keep the visible glyph and roll at most one turn
        if (Math.abs(diff) >= 10) {
          let travel = diff % 10;
          if (Math.abs(travel) < 0.5) travel += Math.sign(diff) * 10;
          w.pos = target - travel;
        }
        const busy = Math.abs(w.vel) > 0.3 || now < w.startAt;
        w.target = target;
        if (busy) { w.hold = w.pos; w.startAt = Math.min(w.startAt, now); }
        else { w.hold = w.pos; w.startAt = now + order * STAGGER + WIND; }
        order++;
      }
      if (still) { w.pos = target; w.hold = target; w.vel = 0; w.startAt = 0; w.y = 0; w.vy = 0; w.yGoal = 0; paint(w); }
    }
    wheels.current.forEach((_, k) => { if (k >= n) { wheels.current.delete(k); born.current.delete(k); } });
    if (!still && order) run();
  }, [v, n]);

  useEffect(() => () => { cancelAnimationFrame(raf.current); raf.current = 0; }, []);

  const press = (k: number) => {
    const w = wheels.current.get(k);
    if (!w || reduced()) return;
    w.yGoal = 0.05;
    run();
  };
  const release = (k: number, hop: boolean) => {
    const w = wheels.current.get(k);
    if (!w || w.yGoal === 0) return;
    w.yGoal = 0;
    if (hop) w.vy -= 3.2;
    run();
  };

  /* the whole row is the touch area: the nearest digit answers, and a sideways slide runs a wave */
  const held = useRef(-1);
  const nearest = (x: number) => {
    let best = -1, gap = Infinity;
    rootRef.current?.querySelectorAll<HTMLElement>("[data-place]").forEach((el) => {
      const r = el.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - x);
      if (d < gap) { gap = d; best = Number(el.dataset.place); }
    });
    return best;
  };
  const touchAt = (x: number) => {
    const k = nearest(x);
    if (k === held.current) return;
    release(held.current, true);
    held.current = k;
    press(k);
  };
  const lift = (hop: boolean) => {
    release(held.current, hop);
    held.current = -1;
  };

  const focusPlace = (k: number) => {
    const to = Math.max(0, Math.min(n - 1, k));
    rootRef.current?.querySelector<HTMLElement>(`[data-place="${to}"]`)?.focus();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, k: number) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); focusPlace(k + 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); focusPlace(k - 1); }
    else if (e.key === "Home") { e.preventDefault(); focusPlace(n - 1); }
    else if (e.key === "End") { e.preventDefault(); focusPlace(0); }
    else if ((e.key === "Enter" || e.key === " ") && !e.repeat) press(k);
  };

  const label = v.toLocaleString("en-US");
  const tab = Math.min(active, n - 1);

  return (
    <div ref={rootRef} className={`${p}root${className ? ` ${className}` : ""}`} data-variant={variant} role="group" aria-label={label}
      onPointerDown={(e) => { if (e.button === 0) touchAt(e.clientX); }}
      onPointerMove={(e) => { if (held.current >= 0) touchAt(e.clientX); }}
      onPointerUp={() => lift(true)}
      onPointerLeave={() => lift(false)}
      onPointerCancel={() => lift(false)}
    >
      {digits.map((d, i) => {
        const k = n - 1 - i;
        const w = wheels.current.get(k);
        if (!w && mounted.current) born.current.add(k);
        const shown = w ? w.pos : mounted.current ? 0 : d;
        return (
          <span key={k} className={`${p}cell`}>
            <button
              type="button"
              className={`${p}digit${born.current.has(k) ? ` ${p}new` : ""}`}
              data-place={k}
              tabIndex={k === tab ? 0 : -1}
              aria-label={`${d} × ${(10 ** k).toLocaleString("en-US")}`}
              onFocus={() => setActive(k)}
              onKeyDown={(e) => onKeyDown(e, k)}
              onKeyUp={(e) => { if (e.key === "Enter" || e.key === " ") release(k, true); }}
              onBlur={() => release(k, false)}
            >
              <span className={`${p}lift`}>
                <span className={`${p}win`}>
                  <span className={`${p}strip`} style={{ transform: shift(shown) }} aria-hidden="true">
                    {GLYPHS.map((g, j) => <span key={j} className={`${p}glyph`}>{g}</span>)}
                  </span>
                </span>
              </span>
              <span className={`${p}glow`} aria-hidden="true" />
            </button>
            {k > 0 && k % 3 === 0 ? <span className={`${p}sep`} aria-hidden="true">,</span> : null}
          </span>
        );
      })}
      <span className={`${p}sr`} aria-live="polite">{label}</span>
    </div>
  );
}

export default LivingDigits;
