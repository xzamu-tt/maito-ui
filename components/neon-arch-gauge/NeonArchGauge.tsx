// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./NeonArchGauge.css";
import "../../tokens.css";

/* the arch: up the left side, over a half circle, down the right side (viewBox 300 × 372) */
const SIDE = 202;
const R = 120;
const TOP = Math.PI * R;
const LEN = SIDE * 2 + TOP;
const ARCH = "M30 352 V150 A120 120 0 0 1 270 150 V352";

/* point on the arch at pct; values past 0 or 100 continue straight down, for overshoot */
function pointAt(pct: number): [number, number] {
  const s = (pct / 100) * LEN;
  if (s <= SIDE) return [30, 352 - s];
  if (s <= SIDE + TOP) { const a = (s - SIDE) / R; return [150 - R * Math.cos(a), 150 - R * Math.sin(a)]; }
  return [270, 150 + (s - SIDE - TOP)];
}

/* percent along the arch nearest to a point in viewBox units (may leave 0–100) */
function pctAt(x: number, y: number) {
  let s: number;
  if (y > 150) s = x < 150 ? 352 - y : SIDE + TOP + (y - 150);
  else s = SIDE + Math.atan2(150 - y, 150 - x) * R;
  return (s / LEN) * 100;
}

/* the lit part is the whole line seen through a mask of three covers, each moved by transform only:
   one slides up the left side, one turns over the top, one slides down the right side */
function covers(pos: number): [string, string, string] {
  const s = (Math.max(0, Math.min(100, pos)) / 100) * LEN;
  const up = Math.min(s, SIDE);
  const turn = Math.max(0, Math.min(TOP, s - SIDE)) / R;
  const down = Math.max(0, s - SIDE - TOP);
  return [
    `translate(0 ${(SIDE - up).toFixed(2)})`,
    `rotate(${((turn * 180) / Math.PI - 180).toFixed(2)} 150 150)`,
    /* runs a little ahead, under the knob, so the round end shows at 100 */
    `translate(0 ${(down * ((SIDE + 6) / SIDE)).toFixed(2)})`,
  ];
}

const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
const band = (v: number) => (v < 0 ? Math.max(-4, v * 0.25) : v > 100 ? Math.min(104, 100 + (v - 100) * 0.25) : v);
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function NeonArchGauge({
  value = 64,
  label = "Storage",
}: {
  value?: number;
  label?: string;
}) {
  const uid = "maito-nag" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const [level, setLevel] = useState(clamp(value));
  const [num, setNum] = useState(0);
  const [held, setHeld] = useState(false);
  const [live, setLive] = useState("");
  const art = useRef<SVGSVGElement>(null);
  const fill = useRef<SVGPathElement>(null);
  const knob = useRef<SVGGElement>(null);
  const coverUp = useRef<SVGRectElement>(null);
  const coverTurn = useRef<SVGPathElement>(null);
  const coverDown = useRef<SVGRectElement>(null);
  const grip = useRef<HTMLDivElement>(null);
  /* a finger on the arch: a tap or a sideways slide; vertical movement belongs to the page */
  const wait = useRef<{ id: number; x: number; y: number } | null>(null);
  const slide = useRef<{ x: number; from: number } | null>(null);
  /* one spring drives light, knob and number; it keeps position and velocity between targets */
  const sim = useRef({ pos: 0, vel: 0, target: 0, dip: 0, dipUntil: 0, drag: false, last: 0, raf: 0, lastPct: 0 });

  const paint = () => {
    const s = sim.current, p = pointAt(s.pos);
    const c = covers(s.pos);
    coverUp.current?.setAttribute("transform", c[0]);
    coverTurn.current?.setAttribute("transform", c[1]);
    coverDown.current?.setAttribute("transform", c[2]);
    fill.current?.setAttribute("opacity", s.pos > 0.4 ? "1" : "0");
    knob.current?.setAttribute("transform", `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)})`);
    if (grip.current) {
      grip.current.style.left = `${(p[0] / 3).toFixed(2)}%`;
      grip.current.style.top = `${(p[1] / 3.72).toFixed(2)}%`;
    }
    setNum(clamp(s.pos));
  };

  const tick = (now: number) => {
    const s = sim.current;
    const dt = Math.min(0.032, (now - s.last) / 1000) / 2;
    s.last = now;
    const dipping = now < s.dipUntil;
    const tgt = dipping ? s.dip : s.target;
    /* stiff while it follows the pointer or winds up, loose and springy on the way to rest */
    const k = s.drag || dipping ? 900 : 150, c = s.drag || dipping ? 60 : 15;
    for (let i = 0; i < 2; i++) {
      s.vel += (k * (tgt - s.pos) - c * s.vel) * dt;
      s.pos += s.vel * dt;
    }
    if (!dipping && Math.abs(tgt - s.pos) < 0.03 && Math.abs(s.vel) < 0.3) {
      s.pos = tgt; s.vel = 0; s.raf = 0;
      paint();
      return;
    }
    paint();
    s.raf = requestAnimationFrame(tick);
  };

  /* send the light to a new target from wherever it is; `windUp` adds the small counter-move */
  const go = (target: number, windUp: boolean) => {
    const s = sim.current;
    const delta = target - s.pos;
    s.target = target;
    if (reduced()) {
      cancelAnimationFrame(s.raf);
      s.raf = 0; s.pos = target; s.vel = 0; s.dipUntil = 0;
      paint();
      return;
    }
    if (windUp && Math.abs(delta) >= 8) {
      s.dip = s.pos - Math.sign(delta) * Math.min(3, Math.abs(delta) * 0.06);
      s.dipUntil = performance.now() + 130;
    } else s.dipUntil = 0;
    if (!s.raf) { s.last = performance.now(); s.raf = requestAnimationFrame(tick); }
  };

  useEffect(() => {
    const v = clamp(value);
    setLevel(v);
    go(v, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  const commit = (v: number, windUp: boolean) => {
    setLevel(v);
    setLive(`${label}: ${v}%`);
    go(v, windUp);
  };

  const read = (e: PointerEvent<HTMLDivElement>) => {
    const b = art.current!.getBoundingClientRect(), k = 300 / (b.width || 300);
    return pctAt((e.clientX - b.left) * k, (e.clientY - b.top) * k);
  };
  const begin = (e: PointerEvent<HTMLDivElement>, pct: number) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const s = sim.current;
    s.drag = true; s.lastPct = pct;
    setHeld(true);
    setLevel(clamp(pct));
    go(band(pct), false);
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    slide.current = null;
    /* the knob is the one handle that drags in any direction; it starts where it is */
    if (e.currentTarget === grip.current) begin(e, level);
    else if (e.pointerType === "touch") wait.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    else begin(e, read(e));
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current, w = wait.current;
    if (w && w.id === e.pointerId) {
      const dx = Math.abs(e.clientX - w.x);
      if (dx <= 6 || dx <= Math.abs(e.clientY - w.y)) return;
      wait.current = null;
      slide.current = { x: e.clientX, from: level };
      begin(e, level);
    }
    if (!s.drag) return;
    let pct: number;
    if (slide.current) {
      const width = art.current!.getBoundingClientRect().width || 220;
      pct = slide.current.from + ((e.clientX - slide.current.x) / width) * 100;
    } else {
      pct = read(e);
      if (Math.abs(pct - s.lastPct) > 50) return; /* never jump across the open bottom of the arch */
    }
    s.lastPct = pct;
    setLevel(clamp(pct));
    go(band(pct), false);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current, w = wait.current;
    if (w && w.id === e.pointerId) {
      wait.current = null;
      if (e.type !== "pointerup") return; /* the page scrolled */
      /* a tap counts only near the line, so a touch on the number changes nothing */
      const b = art.current!.getBoundingClientRect(), k = 300 / (b.width || 300);
      const v = clamp(read(e)), at = pointAt(v);
      if (Math.hypot((e.clientX - b.left) * k - at[0], (e.clientY - b.top) * k - at[1]) <= 56) commit(v, true);
      return;
    }
    if (!s.drag) return;
    s.drag = false;
    setHeld(false);
    commit(clamp(s.lastPct), false);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const steps: Record<string, number> = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 };
    if (e.key in steps) {
      e.preventDefault();
      commit(clamp(level + steps[e.key]), true);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      commit(e.key === "Home" ? 0 : 100, true);
    }
  };

  const p = pointAt(sim.current.pos);
  const cov = covers(sim.current.pos);

  return (
    <div className={"maito-neon-arch-gauge" + (held ? " maito-neon-arch-gauge-held" : "")}>
      <div
        className="maito-neon-arch-gauge-sensor"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={level}
        aria-valuetext={`${level}%`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
      />
      <div
        ref={grip}
        className="maito-neon-arch-gauge-grip"
        style={{ left: `${(p[0] / 3).toFixed(2)}%`, top: `${(p[1] / 3.72).toFixed(2)}%` }}
        aria-hidden="true"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      />
      <svg ref={art} className="maito-neon-arch-gauge-art" viewBox="0 0 300 372" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}a`} gradientUnits="userSpaceOnUse" x1="30" y1="352" x2="270" y2="150">
            <stop offset="0" className="maito-neon-arch-gauge-s1" />
            <stop offset=".5" className="maito-neon-arch-gauge-s2" />
            <stop offset="1" className="maito-neon-arch-gauge-s3" />
          </linearGradient>
          <clipPath id={`${uid}u`}><rect x="0" y="0" width="300" height="150" /></clipPath>
          <clipPath id={`${uid}d`}><rect x="250" y="149.5" width="40" height="230" /></clipPath>
          <mask id={`${uid}m`} maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="372">
            <rect ref={coverUp} x="18" y="149" width="24" height="213" fill="#fff" transform={cov[0]} />
            <g clipPath={`url(#${uid}u)`}>
              <path ref={coverTurn} d="M10 150 A140 140 0 0 1 290 150 Z" fill="#fff" transform={cov[1]} />
            </g>
            <g clipPath={`url(#${uid}d)`}>
              <rect ref={coverDown} x="258" y="-62.5" width="24" height="212" fill="#fff" transform={cov[2]} />
            </g>
          </mask>
        </defs>
        <path className="maito-neon-arch-gauge-track" d={ARCH} />
        <path
          ref={fill}
          className="maito-neon-arch-gauge-fill"
          d={ARCH}
          stroke={`url(#${uid}a)`}
          mask={`url(#${uid}m)`}
          opacity={sim.current.pos > 0.4 ? 1 : 0}
        />
        <g ref={knob} transform={`translate(${p[0].toFixed(2)} ${p[1].toFixed(2)})`}>
          <circle className="maito-neon-arch-gauge-ring" r="19" />
          <circle className="maito-neon-arch-gauge-knob" r="12" />
        </g>
      </svg>
      <div className="maito-neon-arch-gauge-hollow" aria-hidden="true">
        <span className="maito-neon-arch-gauge-title">{label}</span>
        <span className="maito-neon-arch-gauge-number">{num}<small>%</small></span>
      </div>
      <p className="maito-neon-arch-gauge-sr" aria-live="polite">{live}</p>
    </div>
  );
}
