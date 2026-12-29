// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./CycleCoil.css";
import "../../tokens.css";

export interface CycleCoilProps {
  /** Number of loops in the coil. */
  cycles?: number;
  /** Selected cycle, 1-based. A change moves the marker there. */
  value?: number;
  /** Accessible name; also starts the spoken value ("Cycle 8 of 12"). */
  label?: string;
  className?: string;
}

/* coil geometry: a prolate cycloid, one loop per cycle.
   x = X0 + P·u − D·sin 2πu,  y = CY − D·cos 2πu; the marker rests on top of loop i at u = i. */
const P = 26, D = 20, PAD = 14, CY = 36, H = 70, X0 = PAD + D + P / 2;
const TAU = Math.PI * 2;
const px = (u: number) => X0 + P * u - D * Math.sin(TAU * u);
const py = (u: number) => CY - D * Math.cos(TAU * u);
const loopPath = (i: number) => {
  const pts: string[] = [];
  for (let k = 0; k <= 48; k++) { const u = i - .5 + k / 48; pts.push(`${px(u).toFixed(2)},${py(u).toFixed(2)}`); }
  return "M" + pts.join("L");
};
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lit = (u: number, i: number) => clamp(u - i + 1, 0, 1);
const place = (u: number) => `translate(${px(u).toFixed(2)}px,${py(u).toFixed(2)}px)`;
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function CycleCoil({ cycles = 12, value = 8, label = "Cycle", className }: CycleCoilProps) {
  const n = clamp(Math.round(cycles) || 1, 1, 24);
  const start = clamp(Math.round(value) - 1, 0, n - 1);
  const [sel, setSel] = useState(start);
  const [pulse, setPulse] = useState(0);
  const [held, setHeld] = useState(false);
  const gid = "cc" + useId().replace(/[^A-Za-z0-9_-]/g, "");

  const svgRef = useRef<SVGSVGElement>(null);
  const dotRef = useRef<SVGGElement>(null);
  const fillRefs = useRef<(SVGPathElement | null)[]>([]);
  /* spring state, in cycles: position, velocity, target */
  const sim = useRef({ u: start, v: 0, to: start, raf: 0, last: 0, drag: false, landed: true });
  const press = useRef({ on: false, x: 0, moved: false, from: 0 });
  const first = useRef(true);

  const paint = () => {
    const { u } = sim.current;
    if (dotRef.current) dotRef.current.style.transform = place(u);
    fillRefs.current.forEach((el, i) => { if (el) el.style.opacity = String(lit(u, i)); });
  };

  const frame = (now: number) => {
    const m = sim.current;
    const dt = Math.min(.032, (now - m.last) / 1000);
    m.last = now;
    /* dragging: stiff and critically damped, so the marker stays under the pointer; free: one soft overshoot */
    const k = m.drag ? 700 : 180, c = m.drag ? 53 : 19;
    m.v += (-k * (m.u - m.to) - c * m.v) * dt;
    m.u += m.v * dt;
    if (!m.drag && !m.landed && Math.abs(m.u - m.to) < .04) { m.landed = true; setPulse(p => p + 1); }
    if (!m.drag && Math.abs(m.u - m.to) < .001 && Math.abs(m.v) < .01) { m.u = m.to; m.v = 0; m.raf = 0; paint(); return; }
    paint();
    m.raf = requestAnimationFrame(frame);
  };
  const run = () => {
    const m = sim.current;
    if (reduced()) { m.u = m.to; m.v = 0; paint(); return; }
    if (!m.raf) { m.last = performance.now(); m.raf = requestAnimationFrame(frame); }
  };

  /* commit a cycle: from rest the marker first leans back a little, then rolls through the loops */
  const go = (i: number) => {
    const m = sim.current, to = clamp(i, 0, n - 1);
    if (to !== m.to || m.drag) {
      if (!m.drag && Math.abs(m.v) < .05 && to !== m.u) m.v = -Math.sign(to - m.u) * 1.5;
      m.landed = false;
    }
    m.drag = false; m.to = to;
    setSel(to);
    run();
  };

  useLayoutEffect(paint);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    go(start);
  }, [start, n]);
  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  /* pointer x → cycles, with a rubber band past both ends */
  const at = (clientX: number) => {
    const r = svgRef.current!.getBoundingClientRect();
    const u = ((clientX - r.left) * (W / r.width) - X0) / P, hi = n - 1;
    return u < 0 ? Math.max(-.42, u * .3) : u > hi ? hi + Math.min(.42, (u - hi) * .3) : u;
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    press.current = { on: true, x: e.clientX, moved: false, from: sim.current.to };
    e.currentTarget.setPointerCapture(e.pointerId);
    setHeld(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p.on) return;
    if (!p.moved && Math.abs(e.clientX - p.x) < 4) return;
    p.moved = true;
    const m = sim.current;
    m.drag = true; m.to = at(e.clientX);
    setSel(clamp(Math.round(m.to), 0, n - 1));
    run();
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p.on) return;
    p.on = false;
    setHeld(false);
    /* the page took the gesture to scroll: keep the cycle it had */
    if (e.type === "pointercancel") {
      if (p.moved) go(p.from);
      return;
    }
    go(Math.round(p.moved ? sim.current.to : at(e.clientX)));
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const to = sim.current.drag ? sel : sim.current.to;
    const next = ({ ArrowRight: to + 1, ArrowUp: to + 1, ArrowLeft: to - 1, ArrowDown: to - 1, Home: 0, End: n - 1 } as Record<string, number>)[e.key];
    if (next == null) return;
    e.preventDefault();
    go(next);
  };

  const W = PAD * 2 + P * n + D * 2;
  const loops = Array.from({ length: n }, (_, i) => loopPath(i));

  return (
    <div
      className={["maito-cycle-coil-root", held && "maito-cycle-coil-held", className].filter(Boolean).join(" ")}
      style={{ maxWidth: W }}
      role="slider" tabIndex={0} aria-label={label}
      aria-valuemin={1} aria-valuemax={n} aria-valuenow={sel + 1} aria-valuetext={`${label} ${sel + 1} of ${n}`}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onKeyDown={onKey}
    >
      <span className="maito-cycle-coil-readout" aria-hidden="true">{sel + 1} / {n}</span>
      <svg ref={svgRef} className="maito-cycle-coil-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" style={{ stopColor: "var(--cc-bg)" }} />
            <stop offset=".14" style={{ stopColor: "var(--cc-haze)" }} />
            <stop offset=".5" style={{ stopColor: "var(--cc-orchid)" }} />
            <stop offset="1" style={{ stopColor: "var(--cc-indigo)" }} />
          </linearGradient>
        </defs>
        {loops.map((d, i) => <path key={i} className="maito-cycle-coil-track" d={d} />)}
        {loops.map((d, i) => (
          <path key={i} ref={el => { fillRefs.current[i] = el; }} className="maito-cycle-coil-fill" d={d} style={{ opacity: lit(start, i) }} />
        ))}
        {loops.map((d, i) => (
          <path key={i} className={"maito-cycle-coil-aurora" + (i === sel ? " maito-cycle-coil-on" : "")} d={d} stroke={`url(#${gid})`} />
        ))}
        <g ref={dotRef} style={{ transform: place(start) }}>
          {pulse > 0 && <circle key={pulse} className="maito-cycle-coil-halo" r="7" />}
          <circle className="maito-cycle-coil-dot" r="7" />
        </g>
      </svg>
    </div>
  );
}

export default CycleCoil;
