// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./FrameBreakChart.css";
import "../../tokens.css";

export interface FrameBreakChartProps {
  /** The goal line: bars above it break through. */
  goal?: number;
  /** Increment to play the entrance again. */
  replay?: number;
  className?: string;
  /** Bars as [label, value] pairs; values share the goal scale (about 0 to 135). */
  data?: FrameBreakDatum[];
}

export type FrameBreakDatum = [label: string, value: number];

const P = "maito-frame-break-chart";
/* simulated data: one quarter of sales per rep, in thousands */
export const DEFAULT_DATA: FrameBreakDatum[] = [["A", 62], ["B", 88], ["C", 104], ["D", 71], ["E", 96], ["F", 118], ["G", 79]];
const FLOOR = 280, UNIT = 2, LINE_END = 310;
const GOAL_MIN = 92, GOAL_MAX = 124, STEP = 4;
const lineY = (goal: number) => FLOOR - goal * UNIT;
const Y_MIN = lineY(GOAL_MAX), Y_MAX = lineY(GOAL_MIN);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const snap = (y: number) => clamp(Math.round((FLOOR - y) / UNIT / STEP) * STEP, GOAL_MIN, GOAL_MAX);
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

type Bar = { y: number; v: number; phase: 0 | 1 | 2; at: number; broke: boolean };

export function FrameBreakChart({ goal = 100, replay = 0, className, data: DATA = DEFAULT_DATA }: FrameBreakChartProps) {
  /* seven bars fill 287 units in slots of 41; other counts share the same span */
  const N = DATA.length, SLOT = 287 / Math.max(1, N), W = Math.min(26, SLOT * 26 / 41);
  const xs = DATA.map((_, i) => 12 + i * SLOT + (SLOT - W) / 2);
  const tops = DATA.map(d => FLOOR - d[1] * UNIT);
  const uid = "fb" + useId().replace(/[^A-Za-z0-9_-]/g, "");
  const g = clamp(goal, GOAL_MIN, GOAL_MAX);
  const [goalNow, setGoalNow] = useState(g);
  const [dragging, setDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const over = useRef<(SVGRectElement | null)[]>([]);
  const under = useRef<(SVGRectElement | null)[]>([]);
  const clipOver = useRef<SVGRectElement>(null);
  const clipUnder = useRef<SVGRectElement>(null);
  const lineRef = useRef<SVGGElement>(null);
  const joltRef = useRef<SVGGElement>(null);
  const numRef = useRef<SVGTextElement>(null);
  const liveRef = useRef<SVGTextElement>(null);
  const handleRef = useRef<HTMLSpanElement>(null);
  const touch = useRef(false);
  const bars = useRef<Bar[]>(DATA.map(() => ({ y: FLOOR, v: 0, phase: 0, at: 0, broke: false })));
  while (bars.current.length < N) bars.current.push({ y: FLOOR, v: 0, phase: 0, at: 0, broke: false });
  bars.current.length = N;
  const line = useRef({ y: lineY(g), v: 0, to: lineY(g) });
  const drag = useRef<{ y0: number; ly0: number; t: number } | null>(null);
  const raf = useRef(0);
  const last = useRef(0);

  useEffect(() => { setGoalNow(g); }, [g]);

  const apply = () => {
    const ly = line.current.y;
    bars.current.forEach((b, i) => {
      const t = `translate(${xs[i]}px, ${b.y.toFixed(2)}px)`;
      const o = over.current[i], u = under.current[i];
      if (o) o.style.transform = t;
      if (u) u.style.transform = t;
    });
    if (lineRef.current) lineRef.current.style.transform = `translateY(${ly.toFixed(2)}px)`;
    clipOver.current?.setAttribute("height", String(Math.max(0, ly + 200)));
    clipUnder.current?.setAttribute("y", String(ly));
    clipUnder.current?.setAttribute("height", String(Math.max(0, FLOOR - ly)));
    const n = String(clamp(Math.round((FLOOR - ly) / UNIT), GOAL_MIN, GOAL_MAX));
    if (numRef.current && numRef.current.textContent !== n) numRef.current.textContent = n;
    if (liveRef.current && liveRef.current.textContent !== n) liveRef.current.textContent = n;
    if (handleRef.current) handleRef.current.style.top = `${(ly / 3).toFixed(2)}%`;
  };
  const jolt = () => joltRef.current?.animate(
    [{ transform: "translateY(0)" }, { transform: "translateY(-5px)" }, { transform: "translateY(2px)" }, { transform: "translateY(0)" }],
    { duration: 280, easing: "ease-out" });
  const rest = () => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    if (!drag.current) { line.current.y = line.current.to; line.current.v = 0; }
    bars.current.forEach((b, i) => { b.y = tops[i]; b.v = 0; b.phase = 2; b.broke = tops[i] < line.current.y - .5; });
    apply();
  };
  const step = (now: number) => {
    const dt = Math.min(.032, (now - last.current) / 1000 || .016);
    last.current = now;
    const L = line.current;
    let busy = false;
    if (!drag.current) {
      /* the line springs to its goal and keeps the velocity of the release */
      L.v += (-260 * (L.y - L.to) - 22 * L.v) * dt;
      L.y += L.v * dt;
      if (Math.abs(L.y - L.to) < .05 && Math.abs(L.v) < .5) { L.y = L.to; L.v = 0; } else busy = true;
    }
    bars.current.forEach((b, i) => {
      const T = tops[i], breaks = T < L.y - .5;
      if (b.phase === 0 && now < b.at) { busy = true; return; }
      if (b.phase === 1) {
        /* pressed against the line: a small dip, then the punch */
        const e = (now - b.at) / 150;
        b.y = L.y + 3 * Math.sin(Math.PI * Math.min(1, e));
        if (e >= 1) { b.phase = 2; b.v = -520; b.broke = true; jolt(); }
        busy = true;
        return;
      }
      const rise = b.phase === 0;
      b.v += (-(rise ? 180 : 210) * (b.y - T) - (rise ? 24 : 15) * b.v) * dt;
      b.y += b.v * dt;
      if (rise && b.y < L.y) {
        b.y = L.y;
        if (breaks) { b.phase = 1; b.v = 0; b.at = now; } else b.v *= -.35;
      } else if (!rise && breaks !== b.broke) {
        /* the line crossed the bar: it hops through, or sinks back under */
        b.broke = breaks;
        b.v += breaks ? -160 : 90;
        if (breaks) jolt();
      }
      if (Math.abs(b.y - T) < .05 && Math.abs(b.v) < .5) { b.y = T; b.v = 0; b.phase = 2; b.broke = breaks; } else busy = true;
    });
    apply();
    raf.current = busy ? requestAnimationFrame(step) : 0;
  };
  const kick = () => {
    if (raf.current) return;
    last.current = performance.now();
    raf.current = requestAnimationFrame(step);
  };

  /* entrance: bars rise, the ones over the goal press on the line and punch through */
  useEffect(() => {
    if (reduced()) { rest(); return; }
    const now = performance.now();
    bars.current.forEach((b, i) => { b.y = FLOOR; b.v = 0; b.phase = 0; b.at = now + 120 + i * 40; b.broke = false; });
    apply();
    kick();
    return () => { cancelAnimationFrame(raf.current); raf.current = 0; };
  }, [replay]);

  useEffect(() => {
    line.current.to = lineY(goalNow);
    if (reduced()) rest(); else kick();
  }, [goalNow]);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    touch.current = e.pointerType !== "mouse";
    /* a finger drags only from the goal handle, so the rest of the chart scrolls the page */
    if (touch.current && e.target !== handleRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y0: e.clientY, ly0: line.current.y, t: e.timeStamp };
    line.current.v = 0;
    setDragging(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current, h = svgRef.current?.getBoundingClientRect().height;
    if (!d || !h) return;
    let y = d.ly0 + ((e.clientY - d.y0) * 300) / h;
    /* rubber band past the ends */
    if (y < Y_MIN) y = Y_MIN - (Y_MIN - y) * .3;
    if (y > Y_MAX) y = Y_MAX + (y - Y_MAX) * .3;
    const L = line.current, dt = Math.max(1, e.timeStamp - d.t) / 1000;
    L.v = L.v * .4 + ((y - L.y) / dt) * .6;
    L.y = y;
    d.t = e.timeStamp;
    setGoalNow(snap(y));
    if (reduced()) rest(); else kick();
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = null;
    line.current.v = clamp(line.current.v, -1500, 1500);
    setDragging(false);
    if (reduced()) rest(); else kick();
  };
  /* one tap near the goal range moves the line there */
  const onTap = (e: { clientY: number; target: EventTarget }) => {
    const box = svgRef.current?.getBoundingClientRect();
    if (!touch.current || !box?.height || e.target === handleRef.current) return;
    const y = ((e.clientY - box.top) * 300) / box.height;
    if (y < Y_MIN - 24 || y > Y_MAX + 24) return;
    setGoalNow(snap(y));
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowUp" || e.key === "ArrowRight") setGoalNow(v => Math.min(GOAL_MAX, v + STEP));
    else if (e.key === "ArrowDown" || e.key === "ArrowLeft") setGoalNow(v => Math.max(GOAL_MIN, v - STEP));
    else if (e.key === "Home") setGoalNow(GOAL_MIN);
    else if (e.key === "End") setGoalNow(GOAL_MAX);
    else return;
    e.preventDefault();
  };

  const n = DATA.filter(d => d[1] > goalNow).length;
  const y0 = lineY(g);
  return (
    <figure className={[P, className].filter(Boolean).join(" ")}>
      <div
        className={[`${P}-stage`, dragging && `${P}-drag`].filter(Boolean).join(" ")} tabIndex={0} role="slider" aria-label="Goal" aria-orientation="vertical"
        aria-valuemin={GOAL_MIN} aria-valuemax={GOAL_MAX} aria-valuenow={goalNow} aria-valuetext={`goal ${goalNow}, ${n} of ${N} above`}
        onKeyDown={onKey} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onClick={onTap}
      >
        <svg ref={svgRef} className={`${P}-svg`} viewBox="0 0 400 300" aria-hidden="true">
          <defs>
            <clipPath id={`${uid}o`}><rect ref={clipOver} x="-20" y="-200" width="440" height={y0 + 200} /></clipPath>
            <clipPath id={`${uid}u`}><rect ref={clipUnder} x="-20" y={y0} width="440" height={FLOOR - y0} /></clipPath>
            <linearGradient id={`${uid}a`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="130">
              <stop offset="0" className={`${P}-s-indigo`} />
              <stop offset=".34" className={`${P}-s-orchid`} />
              <stop offset=".72" className={`${P}-s-haze`} />
              <stop offset="1" className={`${P}-s-white`} />
            </linearGradient>
          </defs>
          <g clipPath={`url(#${uid}u)`}>
            {DATA.map((_, i) => <rect key={i} ref={el => { under.current[i] = el; }} className={`${P}-bar`} width={W} height="320" rx="7" style={{ transform: `translate(${xs[i]}px, ${FLOOR}px)` }} />)}
          </g>
          <g clipPath={`url(#${uid}o)`}>
            {DATA.map((_, i) => <rect key={i} ref={el => { over.current[i] = el; }} className={`${P}-tip`} fill={`url(#${uid}a)`} width={W} height="320" rx="7" style={{ transform: `translate(${xs[i]}px, ${FLOOR}px)` }} />)}
          </g>
          <g ref={lineRef} className={`${P}-goal`} style={{ transform: `translateY(${y0}px)` }}>
            <g ref={joltRef}>
              <line x1="8" y1="0" x2={LINE_END} y2="0" className={`${P}-line`} />
              <text ref={liveRef} x="10" y="-8" className={`${P}-live`}>{g}</text>
              <g className={`${P}-pill`}>
                <rect x={LINE_END} y="-15" width="82" height="30" rx="15" className={`${P}-pill-bg`} />
                <text x={LINE_END + 10} y="5" className={`${P}-label`}>Goal</text>
                <text ref={numRef} x={LINE_END + 74} y="5" textAnchor="end" className={`${P}-num`}>{g}</text>
              </g>
            </g>
          </g>
        </svg>
        <span ref={handleRef} className={`${P}-handle`} style={{ top: `${y0 / 3}%` }} />
      </div>
      <p className={`${P}-sr`} aria-live="polite">{`${n} of ${N} above goal ${goalNow}`}</p>
      <table className={`${P}-sr`}>
        <caption>Values</caption>
        <tbody>{DATA.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}
