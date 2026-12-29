// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import "./SunrayAvailability.css";
import "../../tokens.css";

const C = 200;
const BASE = 60;
const REST = 20;
const FULL = 62;
const N = 12;
const START = 8;
const ROW = 52;
const STIFF = 260;
const DAMP = 18;
const PETAL = "M0 0C-11 -10 -12 -30 -7 -46C-3 -60 -11 -74 -5 -88Q-2 -96 0 -100Q2 -96 5 -88C11 -74 3 -60 7 -46C12 -30 11 -10 0 0Z";
const LABELS: [number, string][] = [
  [1, "9 AM"],
  [4, "12"],
  [7, "3 PM"],
  [10, "6 PM"],
];
const INIT = Array.from({ length: N }, (_, i) => i >= 2 && i <= 5);

const ang = (i: number) => (i + 0.5) * 30 - 180;
const hourTxt = (h: number) => (h === 12 ? "12 PM" : h > 12 ? `${h - 12} PM` : `${h} AM`);
const slotTxt = (i: number) => `${hourTxt(START + i).replace(/ (AM|PM)/, "")}–${hourTxt(START + i + 1)}`;
const rest = (on: boolean): number => (on ? FULL : REST);
const band = (raw: number) => (raw > FULL ? FULL + Math.min(14, (raw - FULL) * 0.25) : raw < 8 ? 8 - Math.min(4, (8 - raw) * 0.25) : raw);

type Drag = { start: number; last: number; paint: boolean; sweep: boolean; x: number; y: number; moved: boolean; t: number };

export function SunrayAvailability() {
  const uid = "sa" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [mine, setMine] = useState(INIT);
  const [focus, setFocus] = useState(0);
  const [hover, setHover] = useState(-1);
  const [press, setPress] = useState(-1);
  const [at, setAt] = useState(-1);
  const svgRef = useRef<SVGSVGElement>(null);
  const rayRefs = useRef<(SVGGElement | null)[]>([]);
  const bladeRefs = useRef<(SVGGElement | null)[]>([]);
  const drag = useRef<Drag | null>(null);
  const len = useRef(INIT.map(rest));
  const vel = useRef<number[]>(Array(N).fill(0));
  const tgt = useRef(INIT.map(rest));
  const held = useRef(-1);
  const raf = useRef(0);
  const clock = useRef(0);
  const count = mine.filter(Boolean).length;

  const paint = (i: number) => {
    const el = bladeRefs.current[i];
    if (el) el.style.transform = `scale(1, ${(len.current[i] / 100).toFixed(4)})`;
  };

  const tick = (now: number) => {
    const dt = Math.min(0.032, (now - clock.current) / 1000);
    clock.current = now;
    let live = false;
    for (let i = 0; i < N; i++) {
      if (i === held.current) continue;
      const x = len.current[i] - tgt.current[i];
      const v = vel.current[i];
      if (Math.abs(x) < 0.05 && Math.abs(v) < 0.5) {
        if (x !== 0 || v !== 0) {
          len.current[i] = tgt.current[i];
          vel.current[i] = 0;
          paint(i);
        }
        continue;
      }
      vel.current[i] = v + (-STIFF * x - DAMP * v) * dt;
      len.current[i] += vel.current[i] * dt;
      paint(i);
      live = true;
    }
    raf.current = live ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (let i = 0; i < N; i++) {
        if (i === held.current) continue;
        len.current[i] = tgt.current[i];
        vel.current[i] = 0;
        paint(i);
      }
      return;
    }
    if (!raf.current) {
      clock.current = performance.now();
      raf.current = requestAnimationFrame(tick);
    }
  };

  useEffect(() => {
    for (let i = 0; i < N; i++) tgt.current[i] = rest(mine[i]) + (press === i ? (mine[i] ? 4 : -4) : hover === i && press < 0 ? 2 : 0);
    wake();
  });

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const polar = (e: PointerEvent) => {
    const m = svgRef.current?.getScreenCTM();
    if (!m) return { d: 0, i: 0 };
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const dx = p.x - C;
    const dy = p.y - C;
    const deg = ((((Math.atan2(dx, -dy) * 180) / Math.PI + 180) % 360) + 360) % 360;
    return { d: Math.hypot(dx, dy), i: Math.floor(deg / 30) % N };
  };
  const inRing = (d: number) => d >= BASE - 8 && d <= BASE + FULL + 30;

  const release = () => {
    held.current = -1;
    drag.current = null;
    setPress(-1);
    setAt(-1);
  };

  const onDown = (e: PointerEvent) => {
    const q = polar(e);
    if (!inRing(q.d)) return;
    drag.current = { start: q.i, last: q.i, paint: !mine[q.i], sweep: false, x: e.clientX, y: e.clientY, moved: false, t: e.timeStamp };
    svgRef.current?.setPointerCapture(e.pointerId);
    setPress(q.i);
    setAt(q.i);
  };

  const onMove = (e: PointerEvent) => {
    const q = polar(e);
    const g = drag.current;
    if (!g) {
      const h = e.pointerType === "mouse" && inRing(q.d) ? q.i : -1;
      if (h !== hover) setHover(h);
      return;
    }
    /* a finger must head sideways first, so a page scroll never paints hours */
    const dx = Math.abs(e.clientX - g.x), dy = Math.abs(e.clientY - g.y);
    g.moved = g.moved || (e.pointerType === "mouse" ? Math.hypot(dx, dy) > 6 : dx > 10 && dx > dy);
    if (e.pointerType !== "mouse" && !g.moved) return;
    if (q.i !== g.last && q.d > BASE - 20) {
      const next = [...mine];
      if (!g.sweep) next[g.start] = g.paint;
      const step = ((q.i - g.last + 18) % 12) - 6 >= 0 ? 1 : -1;
      for (let i = g.last; i !== q.i; ) {
        i = (i + step + N) % N;
        next[i] = g.paint;
      }
      g.sweep = true;
      g.last = q.i;
      setAt(q.i);
      held.current = -1;
      setPress(-1);
      setMine(next);
      return;
    }
    if (g.sweep || !g.moved) return;
    const i = g.start;
    const to = band(q.d - BASE);
    const dt = Math.max(0.008, (e.timeStamp - g.t) / 1000);
    vel.current[i] = Math.max(-600, Math.min(600, 0.6 * vel.current[i] + (0.4 * (to - len.current[i])) / dt));
    g.t = e.timeStamp;
    held.current = i;
    len.current[i] = to;
    paint(i);
  };

  const onUp = (e: PointerEvent) => {
    const g = drag.current;
    if (!g) return;
    if (!g.sweep) {
      const on = g.moved ? len.current[g.start] > (REST + FULL) / 2 : !mine[g.start];
      if (on !== mine[g.start]) setMine(mine.map((v, j) => (j === g.start ? on : v)));
    }
    if (e.pointerType !== "mouse") setHover(-1);
    release();
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      vel.current[i] += mine[i] ? 220 : -220;
      setMine(mine.map((v, j) => (j === i ? !v : v)));
      return;
    }
    let n = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % N;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + N) % N;
    if (e.key === "Home") n = 0;
    if (e.key === "End") n = N - 1;
    if (n < 0) return;
    e.preventDefault();
    if (e.shiftKey && mine[n] !== mine[i]) setMine(mine.map((v, j) => (j === n ? mine[i] : v)));
    setFocus(n);
    rayRefs.current[n]?.focus();
  };

  return (
    <section className="maito-sunray-availability" aria-label="Availability">
      <svg
        ref={svgRef}
        className="maito-sunray-availability-dial"
        viewBox="40 40 320 320"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={release}
        onPointerLeave={() => !drag.current && hover >= 0 && setHover(-1)}
      >
        <defs>
          <linearGradient id={`${uid}g`} x1="0" y1="1" x2="0" y2="0">
            <stop className="maito-sunray-availability-s0" offset="0" />
            <stop className="maito-sunray-availability-s1" offset=".28" />
            <stop className="maito-sunray-availability-s2" offset=".64" />
            <stop className="maito-sunray-availability-s3" offset="1" />
          </linearGradient>
          <clipPath id={`${uid}c`}>
            <rect x={C - 50} y={C - 28} width={100} height={ROW - 4} />
          </clipPath>
        </defs>
        <g role="group" aria-label="Free hours">
          {mine.map((on, i) => (
            <g
              key={i}
              ref={(el) => {
                rayRefs.current[i] = el;
              }}
              className="maito-sunray-availability-ray"
              data-on={on ? "" : undefined}
              transform={`rotate(${ang(i)} ${C} ${C}) translate(${C} ${C - BASE})`}
              role="checkbox"
              tabIndex={i === focus ? 0 : -1}
              aria-checked={on}
              aria-label={slotTxt(i)}
              onKeyDown={(e) => onKey(e, i)}
              onFocus={() => setFocus(i)}
            >
              <g
                ref={(el) => {
                  bladeRefs.current[i] = el;
                }}
                style={{ transform: `scale(1, ${rest(INIT[i]) / 100})` }}
              >
                <path className="maito-sunray-availability-off" d={PETAL} />
                <path className="maito-sunray-availability-on" d={PETAL} fill={`url(#${uid}g)`} />
              </g>
              <path className="maito-sunray-availability-ring" d={PETAL} transform={`scale(1.5 ${(FULL + 10) / 100}) translate(0 3)`} />
            </g>
          ))}
        </g>
        <g aria-hidden="true">
          {LABELS.map(([b, txt]) => {
            const a = ((b * 30 - 180) * Math.PI) / 180;
            const r = BASE + FULL + 20;
            return (
              <text key={txt} className="maito-sunray-availability-hour" x={(C + r * Math.sin(a)).toFixed(1)} y={(C - r * Math.cos(a)).toFixed(1)}>
                {txt}
              </text>
            );
          })}
          <circle className="maito-sunray-availability-disc" cx={C} cy={C} r={50} />
          <g clipPath={`url(#${uid}c)`}>
            <g className="maito-sunray-availability-roll" style={{ transform: `translateY(${-count * ROW}px)` }}>
              {Array.from({ length: N + 1 }, (_, k) => (
                <text key={k} className="maito-sunray-availability-num" x={C} y={C + 12 + k * ROW}>
                  {k}
                </text>
              ))}
            </g>
          </g>
          <text className="maito-sunray-availability-unit" x={C} y={C + 34}>
            {at < 0 ? "hrs" : slotTxt(at)}
          </text>
        </g>
      </svg>
      <p className="maito-sunray-availability-sr" aria-live="polite">
        {`${count} ${count === 1 ? "hour" : "hours"} free`}
      </p>
    </section>
  );
}
