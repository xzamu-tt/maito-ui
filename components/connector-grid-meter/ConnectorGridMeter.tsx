// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./ConnectorGridMeter.css";
import "../../tokens.css";

export type ConnectorGridMeterProps = {
  /** Pieces switched on. */
  value?: number;
  /** Total pieces: 12 or 24. */
  capacity?: number;
  onChange?: (value: number) => void;
  ariaLabel?: string;
};

const GRID: Record<number, [number, number]> = { 12: [4, 3], 24: [6, 4] };
const CELL = 104;
const STAGGER = 30;
/* four round-ended arms as one outline */
const ARMS =
  "M37 17a13 13 0 0 1 26 0V37H83a13 13 0 0 1 0 26H63V83a13 13 0 0 1-26 0V63H17a13 13 0 0 1 0-26H37Z";

export function ConnectorGridMeter({
  value = 7,
  capacity = 12,
  onChange,
  ariaLabel = "Seats taken",
}: ConnectorGridMeterProps) {
  const uid = "maito-connector-grid-meter-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  capacity = capacity > 12 ? 24 : 12;
  const clamp = (n: number) => Math.max(0, Math.min(capacity, Math.round(n)));
  /* `from` is the count before the last change: it orders the stagger */
  const [{ v, from }, setS] = useState(() => ({ v: clamp(value), from: clamp(value) }));
  const [said, setSaid] = useState("");
  const dragAt = useRef(-1);
  const wait = useRef<{ x: number; y: number } | null>(null);
  const [finger, setFinger] = useState(false);

  useEffect(() => {
    setS((s) => ({ v: clamp(value), from: s.v }));
  }, [value, capacity]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (n: number) => {
    const nv = clamp(n);
    if (nv === v) return;
    setS({ v: nv, from: v });
    setSaid(`${nv} of ${capacity}`);
    onChange?.(nv);
  };

  const [cols, rows] = GRID[capacity] ?? GRID[12];

  const indexAt = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const cell = (p: number, size: number, n: number) =>
      Math.max(0, Math.min(n - 1, Math.floor((-4 + (p / size) * n * CELL) / CELL)));
    return cell(e.clientY - r.top, r.height, rows) * cols + cell(e.clientX - r.left, r.width, cols);
  };

  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    /* a finger may be on its way to scroll the page: wait for a tap or a sideways move */
    if (e.pointerType === "touch") { wait.current = { x: e.clientX, y: e.clientY }; return; }
    e.currentTarget.setPointerCapture(e.pointerId);
    press(e);
  };
  const press = (e: PointerEvent<SVGSVGElement>) => {
    const i = indexAt(e);
    dragAt.current = i;
    set(v === i + 1 ? i : i + 1);
  };
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const w = wait.current;
    if (w) {
      const dx = Math.abs(e.clientX - w.x), dy = Math.abs(e.clientY - w.y);
      if (dx < 8 || dx < dy) return;
      wait.current = null;
      e.currentTarget.setPointerCapture(e.pointerId);
      setFinger(true);
      dragAt.current = indexAt(e);
      set(dragAt.current + 1);
      return;
    }
    if (dragAt.current < 0) return;
    const i = indexAt(e);
    if (i === dragAt.current) return;
    dragAt.current = i;
    set(i + 1);
  };
  const onUp = (e: PointerEvent<SVGSVGElement>) => {
    if (wait.current && e.type === "pointerup") press(e);
    wait.current = null;
    dragAt.current = -1;
    setFinger(false);
  };

  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    const step = ({ ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 } as Record<string, number>)[e.key];
    if (step) { e.preventDefault(); set(v + step); }
    else if (e.key === "Home") { e.preventDefault(); set(0); }
    else if (e.key === "End") { e.preventDefault(); set(capacity); }
    else if (e.key === "Escape") e.currentTarget.blur();
  };

  return (
    <div className="maito-connector-grid-meter">
      <svg
        key={capacity}
        className="maito-connector-grid-meter-grid"
        viewBox={`-4 -4 ${cols * CELL} ${rows * CELL}`}
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={capacity}
        aria-valuenow={v}
        aria-valuetext={`${v} of ${capacity}`}
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <defs>
          <linearGradient id={uid} gradientUnits="userSpaceOnUse" x1="14" y1="8" x2="86" y2="92">
            <stop offset="0" className="maito-connector-grid-meter-stop-1" />
            <stop offset=".24" className="maito-connector-grid-meter-stop-2" />
            <stop offset=".62" className="maito-connector-grid-meter-stop-3" />
            <stop offset="1" className="maito-connector-grid-meter-stop-4" />
          </linearGradient>
        </defs>
        {Array.from({ length: capacity }, (_, i) => {
          const on = i < v;
          const delay = Math.max(0, on ? i - from : from - 1 - i) * STAGGER;
          return (
            <g key={i} transform={`translate(${(i % cols) * CELL} ${Math.floor(i / cols) * CELL})`}>
              <rect className="maito-connector-grid-meter-hit" width="100" height="100" />
              <g className="maito-connector-grid-meter-piece">
                <g
                  className="maito-connector-grid-meter-turn"
                  data-on={on ? "1" : "0"}
                  style={{ "--cgm-wait": `${delay}ms` } as CSSProperties}
                >
                  <path className="maito-connector-grid-meter-off" d={ARMS} />
                  <g className="maito-connector-grid-meter-on">
                    <path d={ARMS} fill={`url(#${uid})`} />
                  </g>
                  <circle className="maito-connector-grid-meter-core" cx="50" cy="50" r="7" />
                </g>
              </g>
            </g>
          );
        })}
      </svg>
      {finger && <span className="maito-connector-grid-meter-count" aria-hidden="true">{v} / {capacity}</span>}
      <span className="maito-connector-grid-meter-sr" aria-live="polite">{said}</span>
    </div>
  );
}
