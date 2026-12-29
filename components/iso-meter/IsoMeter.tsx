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
/* finger travel that adds or removes one unit */
const SLIDE = 14;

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
  const drag = useRef<{ x: number; y: number; v: number; on: boolean } | null>(null);

  const set = (next: number) => {
    const nv = clamp(next);
    if (nv === live.current) return;
    live.current = nv;
    setSt(s => ({ v: nv, from: s.v }));
    onValueChange?.(nv);
  };

  /* unit under the finger; between shapes, the top of the nearest cell wins */
  const hit = (e: PointerEvent<HTMLDivElement>) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-unit]");
    if (el) return Number(el.getAttribute("data-unit"));
    const box = e.currentTarget.querySelector("svg")!.getBoundingClientRect();
    const scale = box.width / W;
    const px = (e.clientX - box.left) / scale - OX, py = (e.clientY - box.top) / scale - OY;
    let best = 0, reach = EDGE * EDGE;
    for (const n of CELLS) {
      const { i, j } = place(n);
      const height = Math.floor(live.current / CAP) + (n < live.current % CAP ? 1 : 0);
      const d = (px - (i - j) * C30 * EDGE) ** 2 + (py - ((i + j + 1) * S30 - height) * EDGE) ** 2;
      if (d < reach) { reach = d; best = Math.max(0, height - 1) * CAP + n + 1; }
    }
    return best;
  };

  /* slide sideways to scrub, tap to jump; a vertical swipe stays with the page */
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, v: live.current, on: false };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.on && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - d.y)) {
      d.on = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (d.on) set(d.v + dx / SLIDE);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.on || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) return;
    const u = hit(e);
    /* tapping the top unit takes it off */
    if (u) set(u === live.current ? u - 1 : u);
  };
  const onCancel = () => { drag.current = null; };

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
    <div className="maito-iso-meter">
      <div className="maito-iso-meter-readout" aria-hidden="true">
        <b className="maito-iso-meter-count">{v}</b>
        <span className="maito-iso-meter-total">/ {CAP}</span>
      </div>
      <div
        className="maito-iso-meter-pad"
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
        onPointerCancel={onCancel}
      >
        <svg className="maito-iso-meter-svg" viewBox={`0 0 ${W.toFixed(2)} ${H.toFixed(2)}`} aria-hidden="true">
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
      <div className="maito-iso-meter-steps">
        <button type="button" className="maito-iso-meter-step" aria-label="Remove one" disabled={v <= 0} onClick={() => set(live.current - 1)}>
          <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M4 10h12" /></svg>
        </button>
        <button type="button" className="maito-iso-meter-step maito-iso-meter-add" aria-label="Add one" disabled={v >= MAX} onClick={() => set(live.current + 1)}>
          <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M4 10h12M10 4v12" /></svg>
        </button>
      </div>
    </div>
  );
}

export default IsoMeter;
