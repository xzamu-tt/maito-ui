// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./ServeSelect.css";
import "../../tokens.css";

/** One option set: the group title and its options. */
export type ServeSelectSet = { title: string; items: string[] };

export const DEFAULT_SETS: Record<"plan" | "size", ServeSelectSet> = {
  plan: { title: "Plan", items: ["Monthly", "Yearly", "Team"] },
  size: { title: "Size", items: ["S", "M", "L", "XL"] },
};

type Spring = { v: number; vel: number };
const sp = (v: number): Spring => ({ v, vel: 0 });

export interface ServeSelectProps {
  /** Which option set to show. */
  set?: "plan" | "size";
  /** Index of the chosen option, starting at 0. */
  selected?: number;
  /** Increment to serve the ball to the next option. */
  next?: number;
  /** The option sets behind `set`. */
  sets?: Record<"plan" | "size", ServeSelectSet>;
}

export function ServeSelect({ set = "plan", selected = 1, next = 0, sets = DEFAULT_SETS }: ServeSelectProps) {
  const data = sets[set] ?? sets.plan ?? DEFAULT_SETS.plan;
  const items = data.items;
  const wrap = (i: number) => ((Math.round(i) % items.length) + items.length) % items.length;
  const [sel, setSel] = useState(wrap(selected));
  const [said, setSaid] = useState("");
  const [ready, setReady] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sockRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const S = useRef({
    reduce: false, raf: 0, last: 0, sel: 0,
    seats: [] as { x: number; y: number }[],
    dips: [] as Spring[],
    x: 0, y: 0, vx: 0, vy: 0, pid: 0, pidFrom: 0,
    mode: "rest" as "rest" | "crouch" | "arc" | "drag",
    t: 0, arc: { x0: 0, y0: 0, dur: 0, h: 0 },
    sq: sp(0), sqT: 0, grab: sp(0),
    drag: null as null | { dx: number; dy: number; t: number },
  });

  const step = (o: Spring, target: number, dt: number, k: number, d: number) => {
    if (S.current.reduce) { o.v = target; o.vel = 0; return false; }
    o.vel += (k * (target - o.v) - d * o.vel) * dt;
    o.v += o.vel * dt;
    if (Math.abs(target - o.v) < 0.002 && Math.abs(o.vel) < 0.02) { o.v = target; o.vel = 0; return false; }
    return true;
  };

  // socket centres, measured in layout space so transforms never skew them
  const measure = () => {
    const s0 = S.current, root = rootRef.current;
    if (!root) return;
    s0.seats = items.map((_, i) => {
      const sock = sockRefs.current[i];
      let x = 0, y = 0, el: HTMLElement | null = sock;
      while (el && el !== root) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent as HTMLElement | null; }
      return { x: x + (sock?.offsetWidth ?? 0) / 2, y: y + (sock?.offsetHeight ?? 0) / 2 };
    });
  };
  const seat = (i: number) => {
    const s0 = S.current, p = s0.seats[i] ?? { x: 0, y: 0 };
    return { x: p.x, y: p.y + (s0.dips[i]?.v ?? 0) };
  };
  const nearest = (x: number, y: number) => {
    let best = 0, bd = Infinity;
    S.current.seats.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = i; } });
    return best;
  };

  const paint = () => {
    const s0 = S.current;
    s0.dips.forEach((d, i) => { const b = btnRefs.current[i]; if (b) b.style.translate = d.v ? `0 ${d.v.toFixed(2)}px` : ""; });
    const g = 1 + 0.16 * s0.grab.v, q = s0.sq.v;
    if (ballRef.current) ballRef.current.style.transform = `translate(${s0.x.toFixed(2)}px,${s0.y.toFixed(2)}px) scale(${(g * (1 + q * 0.6)).toFixed(3)},${(g * (1 - q)).toFixed(3)})`;
  };

  const launch = () => {
    const s0 = S.current, end = seat(s0.pid), dist = Math.hypot(end.x - s0.x, end.y - s0.y);
    s0.mode = "arc"; s0.t = 0; s0.sqT = 0;
    s0.arc = { x0: s0.x, y0: s0.y, dur: 380 + Math.min(140, dist * 0.5), h: Math.min(52, 16 + dist * 0.22) };
  };

  const tick = (now: number) => {
    const s0 = S.current, dt = Math.min(0.033, (now - s0.last) / 1000);
    s0.last = now;
    let moving = false;
    if (s0.mode === "crouch") {
      // anticipation: the ball presses into its socket before it leaves
      s0.t += dt * 1000;
      const p = seat(s0.pidFrom);
      s0.x = p.x; s0.y = p.y;
      if (s0.t >= 110) launch();
      moving = true;
    } else if (s0.mode === "arc") {
      const A = s0.arc;
      s0.t = Math.min(1, s0.t + (dt * 1000) / A.dur);
      const e = s0.t < 0.5 ? 2 * s0.t * s0.t : 1 - Math.pow(-2 * s0.t + 2, 2) / 2;
      const end = seat(s0.pid);
      s0.x = A.x0 + (end.x - A.x0) * e;
      s0.y = A.y0 + (end.y - A.y0) * e - A.h * 4 * e * (1 - e);
      moving = true;
      if (s0.t >= 1) {
        // landing: the ball squashes and the pill gives under it
        s0.mode = "rest";
        s0.sq.vel += 6;
        if (s0.dips[s0.pid]) s0.dips[s0.pid].vel += 70;
      }
    } else if (s0.mode === "rest") {
      const p = seat(s0.pid);
      s0.x = p.x; s0.y = p.y;
    }
    moving = step(s0.sq, s0.sqT, dt, 320, 14) || moving;
    moving = step(s0.grab, s0.mode === "drag" ? 1 : 0, dt, 300, 22) || moving;
    s0.dips.forEach((d, i) => { moving = step(d, s0.mode === "crouch" && i === s0.pidFrom ? 1.5 : 0, dt, 260, 19) || moving; });
    if (s0.mode === "rest" && !moving) { const p = seat(s0.pid); s0.x = p.x; s0.y = p.y; }
    paint();
    s0.raf = moving ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    const s0 = S.current;
    if (!s0.raf) { s0.last = performance.now(); s0.raf = requestAnimationFrame(tick); }
  };

  const settle = (i: number) => {
    const s0 = S.current;
    s0.mode = "rest"; s0.pid = i; s0.sqT = 0; s0.sq = sp(0); s0.grab = sp(0);
    s0.dips.forEach((d) => { d.v = 0; d.vel = 0; });
    const p = seat(i);
    s0.x = p.x; s0.y = p.y;
    paint();
  };

  const choose = (i: number) => {
    const s0 = S.current;
    i = wrap(i);
    if (i !== s0.sel) setSaid(`${items[i]} selected`);
    const from = s0.mode, same = i === s0.pid;
    if (from === "rest") s0.pidFrom = s0.pid;
    s0.sel = i; s0.pid = i;
    setSel(i);
    if (s0.reduce) { settle(i); return; }
    if (from === "rest") { if (same) return; s0.mode = "crouch"; s0.t = 0; s0.sqT = 0.24; }
    else if (from !== "crouch") launch(); // mid-air or released from a drag: continue from where the ball is
    wake();
  };

  useEffect(() => {
    const s0 = S.current;
    s0.reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    s0.dips = items.map(() => sp(0));
    const i = wrap(selected);
    s0.sel = i; setSel(i);
    measure();
    settle(i);
    setReady(true);
    const ro = new ResizeObserver(() => { measure(); if (S.current.mode === "rest") { const p = seat(S.current.pid); S.current.x = p.x; S.current.y = p.y; paint(); } });
    if (rootRef.current) ro.observe(rootRef.current);
    return () => { ro.disconnect(); cancelAnimationFrame(s0.raf); s0.raf = 0; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [set]);

  const firstSel = useRef(selected);
  useEffect(() => { if (selected !== firstSel.current) { firstSel.current = selected; choose(selected); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [selected]);
  const firstNext = useRef(next);
  useEffect(() => { if (next !== firstNext.current) { firstNext.current = next; choose(S.current.sel + 1); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [next]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const to = wrap(i + d);
    btnRefs.current[to]?.focus();
    choose(to);
  };

  const onBallDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const s0 = S.current, r = rootRef.current!.getBoundingClientRect();
    s0.drag = { dx: s0.x - (e.clientX - r.left), dy: s0.y - (e.clientY - r.top), t: performance.now() };
    s0.mode = "drag"; s0.vx = s0.vy = 0; s0.sqT = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    wake();
  };
  const onBallMove = (e: PointerEvent<HTMLDivElement>) => {
    const s0 = S.current, d = s0.drag, root = rootRef.current;
    if (!d || !root) return;
    const r = root.getBoundingClientRect(), now = performance.now();
    // 1:1 inside the group, rubber-band past its edges
    const band = (v: number, lo: number, hi: number) => (v < lo ? lo - (lo - v) * 0.35 : v > hi ? hi + (v - hi) * 0.35 : v);
    const nx = band(e.clientX - r.left + d.dx, 0, r.width), ny = band(e.clientY - r.top + d.dy, -24, r.height + 24);
    const dt = Math.max(0.008, (now - d.t) / 1000);
    s0.vx = 0.6 * s0.vx + (0.4 * (nx - s0.x)) / dt;
    s0.vy = 0.6 * s0.vy + (0.4 * (ny - s0.y)) / dt;
    s0.x = nx; s0.y = ny; d.t = now;
    paint();
  };
  const onBallUp = () => {
    const s0 = S.current, d = s0.drag;
    if (!d) return;
    if (performance.now() - d.t > 80) s0.vx = s0.vy = 0;
    s0.drag = null;
    // the throw carries: land where the release velocity points
    choose(nearest(s0.x + s0.vx * 0.14, s0.y + s0.vy * 0.14));
  };

  const p = "maito-serve-select-";
  return (
    <div ref={rootRef} className={`${p}root`}>
      <div className={`${p}group`} role="radiogroup" aria-label={data.title}>
        {items.map((label, i) => (
          <button
            key={`${set}-${i}`}
            ref={(el) => { btnRefs.current[i] = el; }}
            type="button"
            role="radio"
            className={`${p}opt`}
            aria-checked={i === sel}
            tabIndex={i === sel ? 0 : -1}
            onClick={() => choose(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <span ref={(el) => { sockRefs.current[i] = el; }} className={`${p}socket`} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      <div
        ref={ballRef}
        className={`${p}ball${ready ? "" : ` ${p}wait`}`}
        aria-hidden="true"
        onPointerDown={onBallDown}
        onPointerMove={onBallMove}
        onPointerUp={onBallUp}
        onPointerCancel={onBallUp}
      />
      <p className={`${p}sr`} aria-live="polite">{said}</p>
    </div>
  );
}
