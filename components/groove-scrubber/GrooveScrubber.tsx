// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./GrooveScrubber.css";
import "../../tokens.css";

const s = {
  root: "maito-groove-scrubber-root",
  dial: "maito-groove-scrubber-dial",
  dragging: "maito-groove-scrubber-dragging",
  svg: "maito-groove-scrubber-svg",
  groove: "maito-groove-scrubber-groove",
  played: "maito-groove-scrubber-played",
  thumb: "maito-groove-scrubber-thumb",
  value: "maito-groove-scrubber-value",
  sr: "maito-groove-scrubber-sr",
};

export type GrooveScrubberProps = {
  /** Where the needle sits, from 0 (rim) to 100 (center). */
  position?: number;
  /** Called with the value under the needle, 0 to 100. */
  onScrub?: (value: number) => void;
  ariaLabel?: string;
  className?: string;
};

const C = 180, R0 = 152, RI = 76, TURNS = 5;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const radiusAt = (u: number) => R0 - u * (R0 - RI);

/* the groove: one spiral from the rim (0) to the center (1) */
const SPIRAL = (() => {
  const n = TURNS * 120;
  let d = "";
  for (let i = 0; i <= n; i++) {
    const u = i / n, r = radiusAt(u), a = -u * TURNS * 2 * Math.PI;
    d += (i ? "L" : "M") + (C + r * Math.cos(a)).toFixed(1) + " " + (C + r * Math.sin(a)).toFixed(1);
  }
  return d;
})();

/* past a limit the disc follows the hand with growing resistance */
const BAND = 0.03;
function rubber(raw: number) {
  const over = raw < 0 ? raw : raw > 1 ? raw - 1 : 0;
  if (!over) return raw;
  const a = Math.abs(over) / BAND;
  return (raw < 0 ? 0 : 1) + Math.sign(over) * BAND * (1 - 1 / (1 + a * 0.55));
}

export function GrooveScrubber({
  position = 64,
  onScrub,
  ariaLabel = "Scrub position",
  className,
}: GrooveScrubberProps) {
  const uid = useId().replace(/:/g, "");
  const [u, setU] = useState(() => clamp01(position / 100));
  const [dragging, setDragging] = useState(false);
  const [live, setLive] = useState("");

  const sim = useRef({ pos: u, vel: 0, target: null as number | null });
  const drag = useRef<{ a: number; raw: number; ms: number; x: number; touch: boolean; moved: boolean } | null>(null);
  const raf = useRef(0);
  const reduce = useRef(false);
  const dialRef = useRef<HTMLDivElement>(null);
  const onScrubRef = useRef(onScrub);
  onScrubRef.current = onScrub;

  const run = () => {
    if (raf.current) return;
    let last = 0;
    const frame = (ts: number) => {
      const dt = Math.min(0.032, (ts - (last || ts - 16)) / 1000); last = ts;
      const m = sim.current;
      if (drag.current) { raf.current = 0; return; }
      if (m.target === null) {
        /* coast: keep the release velocity, lose it to friction */
        m.pos += m.vel * dt;
        m.vel *= Math.exp(-3.2 * dt);
        if (m.pos < 0 || m.pos > 1) { m.target = clamp01(m.pos); m.vel = Math.max(-0.3, Math.min(0.3, m.vel)); }
        else if (Math.abs(m.vel) < 0.004) m.vel = 0;
      } else {
        /* spring: slightly underdamped, so it overshoots once and rests */
        m.vel += (-180 * (m.pos - m.target) - 19 * m.vel) * dt;
        m.pos += m.vel * dt;
        if (Math.abs(m.pos - m.target) < 0.0004 && Math.abs(m.vel) < 0.004) { m.pos = m.target; m.vel = 0; m.target = null; }
      }
      setU(m.pos);
      raf.current = m.vel === 0 && m.target === null ? 0 : requestAnimationFrame(frame);
    };
    raf.current = requestAnimationFrame(frame);
  };

  /* move to a value from wherever the disc is now */
  const goTo = (target: number) => {
    const m = sim.current;
    if (reduce.current) { m.pos = target; m.vel = 0; m.target = null; setU(target); return; }
    const dist = target - m.pos;
    /* anticipation: a resting disc first leans back a touch */
    if (m.target === null && Math.abs(m.vel) < 0.01) m.vel = -Math.sign(dist) * Math.min(0.35, Math.abs(dist) * 2.2);
    m.target = target;
    run();
  };

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => { cancelAnimationFrame(raf.current); raf.current = 0; };
  }, []);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) return;
    goTo(clamp01(position / 100));
  }, [position]); // eslint-disable-line react-hooks/exhaustive-deps

  const value = Math.round(clamp01(u) * 100);
  useEffect(() => {
    if (first.current) return;
    onScrubRef.current?.(value);
    const id = setTimeout(() => setLive(`${value} percent`), 450);
    return () => clearTimeout(id);
  }, [value]);
  useEffect(() => { first.current = false; }, []);

  /* ---- pointer: a mouse turns the disc 1:1; a finger slides sideways, so the page still scrolls ---- */
  const polar = (e: { clientX: number; clientY: number }) => {
    const b = dialRef.current?.getBoundingClientRect();
    if (!b) return { a: 0, r: 0, max: 0 };
    const x = e.clientX - (b.left + b.width / 2), y = e.clientY - (b.top + b.height / 2);
    return { a: Math.atan2(y, x), r: Math.hypot(x, y), max: b.width / 2 };
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    const p = polar(e);
    if (p.r > p.max) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const m = sim.current;
    m.vel = 0; m.target = null;
    drag.current = { a: p.a, raw: m.pos, ms: e.timeStamp, x: e.clientX, touch: e.pointerType === "touch", moved: false };
    setDragging(true);
    e.currentTarget.focus({ preventScroll: true });
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const dr = drag.current;
    if (!dr) return;
    const p = polar(e);
    let du: number;
    if (dr.touch) {
      /* a full slide across the disc covers half the groove */
      if (!dr.moved && Math.abs(e.clientX - dr.x) < 6) return;
      du = (e.clientX - dr.x) / (p.max * 4);
    } else {
      if (p.r < p.max * 0.08) { dr.a = p.a; return; }
      let d = p.a - dr.a;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      dr.a = p.a;
      du = d / (2 * Math.PI * TURNS);
      if (!dr.moved && Math.abs(e.clientX - dr.x) < 3 && Math.abs(du) < 0.002) return;
    }
    dr.x = e.clientX;
    dr.moved = true;
    const dt = Math.max(1, e.timeStamp - dr.ms) / 1000, m = sim.current;
    dr.ms = e.timeStamp;
    dr.raw += du;
    m.vel = m.vel * 0.6 + (du / dt) * 0.4;
    m.pos = rubber(dr.raw);
    setU(m.pos);
  };

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const dr = drag.current;
    if (!dr) return;
    drag.current = null;
    setDragging(false);
    const m = sim.current;
    /* a tap drops the needle on the ring under it: rim is 0, center is 100 */
    if (!dr.moved && e.type === "pointerup") {
      const p = polar(e), r = (p.r / p.max) * C;
      if (r >= RI - 14) { goTo(clamp01(Math.round(((R0 - r) / (R0 - RI)) * 100) / 100)); return; }
    }
    if (reduce.current) { m.pos = clamp01(m.pos); m.vel = 0; setU(m.pos); return; }
    if (e.timeStamp - dr.ms > 80) m.vel = 0;
    m.vel = Math.max(-1.4, Math.min(1.4, m.vel));
    if (m.pos < 0 || m.pos > 1) { m.target = clamp01(m.pos); m.vel = 0; }
    run();
  };

  const onKey = (e: KeyboardEvent) => {
    const m = sim.current, base = clamp01(m.target ?? m.pos);
    let v: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") v = base + 0.01;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") v = base - 0.01;
    else if (e.key === "PageUp") v = base + 1 / TURNS;
    else if (e.key === "PageDown") v = base - 1 / TURNS;
    else if (e.key === "Home") v = 0;
    else if (e.key === "End") v = 1;
    if (v === null) return;
    e.preventDefault();
    goTo(clamp01(Math.round(v * 100) / 100));
  };

  const cu = clamp01(u);
  return (
    <div className={[s.root, dragging ? s.dragging : "", className].filter(Boolean).join(" ")}>
      <div ref={dialRef} className={s.dial} role="slider" tabIndex={0} aria-label={ariaLabel}
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}
        onKeyDown={onKey} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <svg className={s.svg} viewBox="0 0 360 360" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-aurora`} gradientUnits="userSpaceOnUse" x1="30" y1="30" x2="330" y2="330">
              <stop offset="0" style={{ stopColor: "var(--gs-haze)" }} />
              <stop offset=".5" style={{ stopColor: "var(--gs-orchid)" }} />
              <stop offset="1" style={{ stopColor: "var(--gs-indigo)" }} />
            </linearGradient>
          </defs>
          <g transform={`rotate(${(u * TURNS * 360).toFixed(2)} ${C} ${C})`}>
            <path className={s.groove} d={SPIRAL} />
            <path className={s.played} d={SPIRAL} pathLength={1} stroke={`url(#${uid}-aurora)`}
              strokeDasharray={`${cu.toFixed(4)} 1`} opacity={cu > 0.002 ? 1 : 0} />
          </g>
          <g transform={`translate(${(C + radiusAt(cu)).toFixed(1)} ${C})`}>
            <circle className={s.thumb} r="9" />
          </g>
          <text className={s.value} x={C} y={C} dy=".35em">{value}</text>
        </svg>
      </div>
      <p className={s.sr} aria-live="polite">{live}</p>
    </div>
  );
}
