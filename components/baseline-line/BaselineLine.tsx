// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./BaselineLine.css";
import "../../tokens.css";

const s = {
  root: "maito-baseline-line-root",
  held: "maito-baseline-line-held",
  svg: "maito-baseline-line-svg",
  dot: "maito-baseline-line-dot",
  halo: "maito-baseline-line-halo",
  layer: "maito-baseline-line-layer",
  anchor: "maito-baseline-line-anchor",
  pill: "maito-baseline-line-pill",
  neg: "maito-baseline-line-neg",
  digit: "maito-baseline-line-digit",
  strip: "maito-baseline-line-strip",
  cell: "maito-baseline-line-cell",
};

export interface BaselineLineProps {
  /** Values per point, left to right. */
  values?: number[];
  /** Point selected at first. */
  defaultIndex?: number;
  /** Value that splits the line into its two colors. */
  baseline?: number;
  /** Accessible name of the chart. */
  label?: string;
  formatValue?: (v: number) => string;
  className?: string;
}

export const DEFAULT_VALUES = [420, 380, 300, 3100, 3020, 2370, 2290, 1980, 1890, 1210, 1120, 420, 310, -180, -260, -330, 450, 380, 3180, 3100];

const money = (v: number) => (v < 0 ? "−" : "") + "$" + Math.abs(Math.round(v)).toLocaleString("en-US");

/* viewBox units; the svg scales uniformly */
const VW = 320, VH = 150, PX = 10, PY = 12;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/* resistance past the ends: tends to 1 point, never reaches it */
const band = (d: number) => (d * .55) / (1 + .55 * d);

/* monotone cubic through the points (no overshoot): path + a reader for any fractional index */
function curve(ys: number[], yOf: (v: number) => number) {
  const n = ys.length, dx = (VW - 2 * PX) / (n - 1), h = dx / 3;
  const y = ys.map(yOf), m: number[] = [], t: number[] = [];
  for (let i = 0; i < n - 1; i++) m[i] = (y[i + 1] - y[i]) / dx;
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (!m[i]) { t[i] = t[i + 1] = 0; continue; }
    const a = t[i] / m[i], b = t[i + 1] / m[i], q = a * a + b * b;
    if (q > 9) { const k = 3 / Math.sqrt(q); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
  }
  const xAt = (i: number) => PX + i * dx;
  let d = `M${xAt(0)},${y[0]}`;
  for (let i = 0; i < n - 1; i++) d += `C${xAt(i) + h},${y[i] + t[i] * h} ${xAt(i + 1) - h},${y[i + 1] - t[i + 1] * h} ${xAt(i + 1)},${y[i + 1]}`;
  const at = (p: number) => {
    const c = clamp(p, 0, n - 1), i = Math.min(n - 2, Math.floor(c)), u = c - i, v = 1 - u;
    return {
      x: xAt(p),
      y: v * v * v * y[i] + 3 * v * v * u * (y[i] + t[i] * h) + 3 * v * u * u * (y[i + 1] - t[i + 1] * h) + u * u * u * y[i + 1],
    };
  };
  return { d, at, dx, n };
}

const markT = (x: number, y: number) => `translate(${x} ${y})`;
const pillT = (x: number, y: number) => `translate(${clamp(x, 38, VW - 38) / VW * 100}%, ${y / VH * 100}%)`;

export function BaselineLine({
  values = DEFAULT_VALUES,
  defaultIndex = 16,
  baseline = 0,
  label = "Balance",
  formatValue = money,
  className,
}: BaselineLineProps) {
  const id = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const ys = values.length > 1 ? values : DEFAULT_VALUES;
  const n = ys.length;
  const start = clamp(Math.round(defaultIndex), 0, n - 1);
  const [sel, setSel] = useState(start);
  const [held, setHeld] = useState(false);

  const lo = Math.min(baseline, ...ys), hi = Math.max(baseline, ...ys), span = hi - lo || 1;
  const yOf = (v: number) => PY + (hi - v) / span * (VH - 2 * PY);
  const geo = curve(ys, yOf);
  const base = yOf(baseline);

  /* the marker lives outside React state: one spring, painted straight to the DOM */
  const m = useRef({ pos: start, vel: 0, target: start, drag: false, finger: false, wait: null as null | { x: number; y: number }, locked: false, lastP: 0, lastT: 0, raf: 0, sel: start });
  const live = useRef({ geo, base });
  live.current = { geo, base };
  const markRef = useRef<SVGGElement>(null);
  const guideRef = useRef<SVGLineElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);

  const paint = () => {
    const k = m.current, { geo: g, base: b } = live.current;
    const { x, y } = g.at(k.pos);
    markRef.current?.setAttribute("transform", markT(x, y));
    guideRef.current?.setAttribute("y1", String(k.finger ? -y : 0));
    guideRef.current?.setAttribute("y2", String(b - y));
    if (anchorRef.current) anchorRef.current.style.transform = pillT(x, k.finger ? 0 : y);
    const i = clamp(Math.round(k.drag ? k.pos : k.target), 0, g.n - 1);
    if (i !== k.sel) { k.sel = i; setSel(i); }
  };

  const run = () => {
    const k = m.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { k.pos = k.target; k.vel = 0; k.locked = true; paint(); return; }
    if (k.raf) return;
    let last = performance.now();
    const tick = (now: number) => {
      let dt = Math.min(.034, (now - last) / 1000); last = now;
      /* catching the pointer is stiff and critically damped; the release keeps its speed and overshoots once */
      const stiff = k.drag ? 900 : 240, damp = k.drag ? 60 : 19;
      for (; dt > 0; dt -= 1 / 240) {
        const h = Math.min(dt, 1 / 240);
        k.vel += (-stiff * (k.pos - k.target) - damp * k.vel) * h;
        k.pos += k.vel * h;
      }
      const near = Math.abs(k.pos - k.target);
      if (k.drag ? near < .04 : near < .002 && Math.abs(k.vel) < .02) {
        k.pos = k.target; k.locked = k.drag; k.raf = 0; if (!k.drag) k.vel = 0;
        paint();
        return;
      }
      paint();
      k.raf = requestAnimationFrame(tick);
    };
    k.raf = requestAnimationFrame(tick);
  };

  useEffect(() => () => cancelAnimationFrame(m.current.raf), []);

  /* a new start point or data length travels with the same spring */
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const k = m.current;
    if (k.drag) return;
    k.target = start;
    run();
  }, [start]);

  const read = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), g = live.current.geo;
    const p = ((e.clientX - r.left) / r.width * VW - PX) / g.dx, end = g.n - 1;
    return p < 0 ? -band(-p) : p > end ? end + band(p - end) : p;
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const k = m.current;
    /* a finger may be on its way to scroll the page: wait for a tap or a sideways move */
    if (e.pointerType === "touch") { k.wait = { x: e.clientX, y: e.clientY }; return; }
    grab(e);
  };
  const grab = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const k = m.current, p = read(e);
    k.finger = e.pointerType === "touch";
    k.drag = true; k.locked = false; k.target = p; k.lastP = p; k.lastT = e.timeStamp;
    setHeld(true);
    run();
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const k = m.current;
    if (k.wait) {
      const dx = Math.abs(e.clientX - k.wait.x), dy = Math.abs(e.clientY - k.wait.y);
      if (dx > 6 && dx > dy) { k.wait = null; grab(e); }
      return;
    }
    if (!k.drag) return;
    const p = read(e), dt = (e.timeStamp - k.lastT) / 1000;
    k.target = p;
    if (k.locked) {
      if (dt > 0) k.vel = clamp(.6 * (p - k.lastP) / dt + .4 * k.vel, -60, 60);
      k.pos = p;
      paint();
    } else run();
    k.lastP = p; k.lastT = e.timeStamp;
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const k = m.current;
    if (k.wait) {
      k.wait = null;
      if (e.type === "pointerup") {
        k.target = clamp(Math.round(read(e)), 0, live.current.geo.n - 1);
        run();
      }
      return;
    }
    if (!k.drag) return;
    if (e.timeStamp - k.lastT > 80) k.vel = 0;
    k.drag = false; k.finger = false; k.locked = false;
    /* a flick carries to the next point */
    k.target = clamp(Math.round(k.pos + k.vel * .06), 0, live.current.geo.n - 1);
    setHeld(false);
    run();
  };

  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = m.current, end = live.current.geo.n - 1, at = clamp(Math.round(k.target), 0, end);
    const to = e.key === "ArrowRight" || e.key === "ArrowUp" ? at + 1
      : e.key === "ArrowLeft" || e.key === "ArrowDown" ? at - 1
      : e.key === "Home" ? 0 : e.key === "End" ? end : null;
    if (to == null || k.drag) return;
    e.preventDefault();
    k.target = clamp(to, 0, end);
    run();
  };

  const i = clamp(sel, 0, n - 1), value = ys[i], text = formatValue(value);
  const { x, y } = geo.at(m.current.pos);
  const lines = (clip: string, color: string) => (
    <g clipPath={`url(#${clip}${id})`}>
      <path d={`${geo.d}L${VW - PX},${base}L${PX},${base}Z`} fill={`url(#f${clip}${id})`} />
      <path d={geo.d} fill="none" style={{ stroke: color }} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

  return (
    <div
      className={[s.root, held && s.held, className].filter(Boolean).join(" ")}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={n - 1}
      aria-valuenow={i}
      aria-valuetext={text}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={key}
    >
      <svg className={s.svg} viewBox={`0 0 ${VW} ${VH}`} aria-hidden="true">
        <defs>
          <linearGradient id={`fup${id}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={PY} y2={base}>
            <stop offset="0" style={{ stopColor: "var(--bl-ink)" }} stopOpacity=".1" /><stop offset="1" style={{ stopColor: "var(--bl-ink)" }} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`fdn${id}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={VH - PY} y2={base}>
            <stop offset="0" style={{ stopColor: "var(--bl-accent)" }} stopOpacity=".22" /><stop offset="1" style={{ stopColor: "var(--bl-accent)" }} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`au${id}`} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" style={{ stopColor: "var(--bl-bg)" }} /><stop offset=".3" style={{ stopColor: "var(--bl-haze)" }} />
            <stop offset=".65" style={{ stopColor: "var(--bl-orchid)" }} /><stop offset="1" style={{ stopColor: "var(--bl-indigo)" }} />
          </linearGradient>
          <clipPath id={`up${id}`}><rect x="-20" y="-20" width={VW + 40} height={Math.max(0, base + 20)} /></clipPath>
          <clipPath id={`dn${id}`}><rect x="-20" y={base} width={VW + 40} height={Math.max(0, VH - base + 20)} /></clipPath>
        </defs>
        <line x1="0" x2={VW} y1={base} y2={base} style={{ stroke: "var(--bl-ink-2)" }} strokeOpacity=".4" strokeDasharray="2 4" />
        {lines("up", "var(--bl-ink)")}
        {lines("dn", "var(--bl-accent)")}
        <g ref={markRef} transform={markT(x, y)}>
          <line ref={guideRef} x1="0" x2="0" y1="0" y2={base - y} style={{ stroke: "var(--bl-ink-2)" }} strokeOpacity=".5" strokeDasharray="2 3" />
          <circle className={s.halo} r="7" fill="none" stroke={`url(#au${id})`} strokeWidth="2" />
          <circle className={s.dot} r="6.5" fill={`url(#au${id})`} style={{ stroke: "var(--bl-bg)" }} strokeWidth="2.5" />
        </g>
      </svg>
      <div className={s.layer}>
        <div className={s.anchor} ref={anchorRef} style={{ transform: pillT(x, y) }} aria-hidden="true">
          <span className={`${s.pill}${value < baseline ? " " + s.neg : ""}`}>
            {[...text].map((c, j) => /\d/.test(c)
              ? (
                <span key={`${text.length}-${j}`} className={s.digit}>
                  <span className={s.strip} style={{ transform: `translateY(${-Number(c) * 10}%)`, transitionDelay: `${j * 30}ms` }}>
                    {Array.from({ length: 10 }, (_, d) => <span key={d} className={s.cell}>{d}</span>)}
                  </span>
                </span>
              )
              : <span key={`${text.length}-${j}`}>{c}</span>)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default BaselineLine;
