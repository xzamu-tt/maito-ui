// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./IsoMeter.css";
import "../../tokens.css";

const COLS = 5, ROWS = 2, LEVELS = 3, EDGE = 34, PAD = 4, STEP = 35;
const CAP = COLS * ROWS, MAX = CAP * LEVELS;
const C30 = Math.cos(Math.PI / 6), S30 = 0.5;
const W = (COLS + ROWS) * C30 * EDGE + PAD * 2;
const H = (COLS + ROWS) * S30 * EDGE + LEVELS * EDGE + PAD * 2 + 18;
const OX = ROWS * C30 * EDGE + PAD, OY = LEVELS * EDGE + PAD + 18;

/* iso projection: x runs down-right, y runs down-left, z up */
const pt = (x: number, y: number, z: number) =>
  `${((x - y) * C30 * EDGE).toFixed(2)},${((x + y) * S30 * EDGE - z * EDGE).toFixed(2)}`;
const quad = (...p: [number, number, number][]) => p.map(q => pt(...q)).join(" ");
const clamp = (v: number) => Math.max(0, Math.min(MAX, Math.round(v)));
const place = (n: number) => ({ i: (n % CAP) % COLS, j: Math.floor((n % CAP) / COLS), k: Math.floor(n / CAP) });

/* painter's order: lower layers first, then back to front */
const UNITS = Array.from({ length: MAX }, (_, n) => n).sort((a, b) => {
  const p = place(a), q = place(b);
  return p.k - q.k || p.i + p.j - (q.i + q.j) || p.i - q.i;
});
const CELLS = Array.from({ length: CAP }, (_, n) => n);
const INSET = 0.1;

export type IsoMeterProps = {
  /** Accessible name of the meter. */
  label?: string;
  /** Number of filled units. */
  value?: number;
  onValueChange?: (value: number) => void;
};

export function IsoMeter({ label = "Seats", value = 7, onValueChange }: IsoMeterProps) {
  const aurora = useId();
  const [prop, setProp] = useState(value);
  const [st, setSt] = useState(() => ({ v: clamp(value), from: clamp(value) }));
  if (prop !== value) {
    setProp(value);
    setSt(s => ({ v: clamp(value), from: s.v }));
  }
  const { v, from } = st;
  const live = useRef(v);
  live.current = v;
  const dragging = useRef(false);

  const set = (next: number) => {
    const nv = clamp(next);
    if (nv === live.current) return;
    live.current = nv;
    setSt(s => ({ v: nv, from: s.v }));
    onValueChange?.(nv);
  };

  /* unit under the pointer, as the value it stands for */
  const hit = (e: PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-unit]");
    return el ? Number(el.getAttribute("data-unit")) : 0;
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const u = hit(e);
    if (!u) return;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    /* pressing the top unit takes it off */
    set(u === live.current ? u - 1 : u);
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging.current) return;
    const u = hit(e);
    if (u) set(u);
  };
  const onUp = () => { dragging.current = false; };

  const onKey = (e: KeyboardEvent) => {
    const d = ({ ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 } as Record<string, number>)[e.key];
    if (d) { e.preventDefault(); set(live.current + d); }
    if (e.key === "Home") { e.preventDefault(); set(0); }
    if (e.key === "End") { e.preventDefault(); set(CAP); }
  };

  /* stagger: units land in order, and leave from the top down */
  const delay = (n: number) => {
    const d = v > from ? n - from : from - 1 - n;
    return n >= Math.min(v, from) && n < Math.max(v, from) ? Math.min(d, 9) * STEP : 0;
  };

  return (
    <div
      className="maito-iso-meter"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={MAX}
      aria-valuenow={v}
      aria-valuetext={`${v} of ${CAP}`}
      onKeyDown={onKey}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <svg className="maito-iso-meter-svg" width={W} height={H} viewBox={`0 0 ${W.toFixed(2)} ${H.toFixed(2)}`} aria-hidden="true">
        <defs>
          <linearGradient id={aurora} x1="0" y1="0" x2="1" y2="1">
            <stop className="maito-iso-meter-a0" offset="0" />
            <stop className="maito-iso-meter-a1" offset="0.34" />
            <stop className="maito-iso-meter-a2" offset="0.7" />
            <stop className="maito-iso-meter-a3" offset="1" />
          </linearGradient>
        </defs>
        <g transform={`translate(${OX.toFixed(2)} ${OY.toFixed(2)})`}>
          {CELLS.map(n => {
            const { i, j } = place(n);
            return (
              <polygon
                key={n}
                className="maito-iso-meter-cell"
                data-unit={n + 1}
                points={quad([i + INSET, j + INSET, 0], [i + 1 - INSET, j + INSET, 0], [i + 1 - INSET, j + 1 - INSET, 0], [i + INSET, j + 1 - INSET, 0])}
              />
            );
          })}
          {UNITS.map(n => {
            const { i, j, k } = place(n);
            const top = quad([i, j, k + 1], [i + 1, j, k + 1], [i + 1, j + 1, k + 1], [i, j + 1, k + 1]);
            return (
              <g
                key={n}
                className={
                  "maito-iso-meter-cube" +
                  (n < v ? " maito-iso-meter-on" : "") +
                  (n === v - 1 ? " maito-iso-meter-top" : "") +
                  (n >= CAP ? " maito-iso-meter-over" : "")
                }
                data-unit={n + 1}
                style={{ "--im-d": `${delay(n)}ms` } as CSSProperties}
              >
                <g className="maito-iso-meter-lift">
                  <polygon className="maito-iso-meter-left" points={quad([i, j + 1, k + 1], [i + 1, j + 1, k + 1], [i + 1, j + 1, k], [i, j + 1, k])} />
                  <polygon className="maito-iso-meter-right" points={quad([i + 1, j, k + 1], [i + 1, j + 1, k + 1], [i + 1, j + 1, k], [i + 1, j, k])} />
                  <polygon className="maito-iso-meter-cap" points={top} />
                  <polygon className="maito-iso-meter-glow" points={top} fill={`url(#${aurora})`} />
                </g>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

export default IsoMeter;
