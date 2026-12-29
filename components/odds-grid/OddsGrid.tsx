// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./OddsGrid.css";
import "../../tokens.css";

export type OddsGridSize = "10" | "20" | "100";

export interface OddsGridProps {
  /** How many pieces the grid shows: 10, 20 or 100. The share stays the same when it changes. */
  size?: OddsGridSize;
  /** Filled pieces. It sets the share whenever it changes, up to the grid size. */
  count?: number;
  className?: string;
}

const COLS = 10;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/* past the edge the grid follows the pointer with growing resistance, 14px at most */
const band = (over: number) => Math.sign(over) * 14 * (1 - 1 / (Math.abs(over) / 90 + 1));

export function OddsGrid({ size = "20", count = 7, className = "" }: OddsGridProps) {
  const n = Number(size);
  /* the share is kept as a percentage so a new grid size keeps the same proportion */
  const [p, setP] = useState(() => clamp(count, 0, n) * 100 / n);
  /* the last change: cells between from and to switch one after another */
  const [wave, setWave] = useState({ from: 0, to: 0, step: 0 });
  const [pressed, setPressed] = useState(false);
  const filled = Math.round(p * n / 100);
  const live = useRef({ n, filled });
  live.current = { n, filled };

  const setFilled = (next: number, stagger: boolean) => {
    const { n: total, filled: from } = live.current;
    const to = clamp(Math.round(next), 0, total);
    if (to === from) return;
    const span = Math.abs(to - from);
    setWave({ from, to, step: stagger && span > 1 ? Math.min(40, 360 / span) : 0 });
    setP(to * 100 / total);
  };

  const seenCount = useRef(count);
  useEffect(() => {
    if (count === seenCount.current) return;
    seenCount.current = count;
    setFilled(count, true);
  });

  const delayOf = (i: number) => {
    if (!wave.step || wave.to !== filled) return 0;
    if (wave.to > wave.from) return i >= wave.from && i < wave.to ? (i - wave.from) * wave.step : 0;
    return i >= wave.to && i < wave.from ? (wave.from - 1 - i) * wave.step : 0;
  };

  /* drag: the fill edge follows the pointer cell by cell */
  const trackRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; start: number; first: number; moved: boolean } | null>(null);

  const read = (e: PointerEvent<HTMLDivElement>) => {
    const box = trackRef.current!.getBoundingClientRect();
    const rows = live.current.n / COLS;
    const x = e.clientX - box.left, y = e.clientY - box.top;
    const row = clamp(Math.floor(y / box.height * rows), 0, rows - 1);
    const col = clamp(Math.floor(x / box.width * COLS), -1, COLS - 1);
    const ox = x < 0 ? x : x > box.width ? x - box.width : 0;
    const oy = y < 0 ? y : y > box.height ? y - box.height : 0;
    return { value: row * COLS + col + 1, ox, oy };
  };

  /* a finger that may still be scrolling the page: nothing changes until it taps or slides sideways */
  const wait = useRef<{ id: number; x: number; y: number; value: number } | null>(null);

  const start = (id: number, value: number) => {
    drag.current = { id, start: live.current.filled, first: value, moved: false };
    setPressed(true);
    setFilled(value, true);
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const { value } = read(e);
    if (e.pointerType === "touch") {
      wait.current = { id: e.pointerId, x: e.clientX, y: e.clientY, value };
      return;
    }
    e.currentTarget.setPointerCapture?.(e.pointerId);
    start(e.pointerId, value);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const w = wait.current;
    if (w && w.id === e.pointerId) {
      const dx = Math.abs(e.clientX - w.x);
      if (dx <= 6 || dx <= Math.abs(e.clientY - w.y)) return;
      wait.current = null;
      start(w.id, w.value);
    }
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const { value, ox, oy } = read(e);
    if (value !== d.first) d.moved = true;
    if (d.moved) setFilled(value, false);
    const track = trackRef.current;
    if (track && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      track.style.transition = ox || oy ? "none" : "";
      track.style.transform = ox || oy ? `translate(${band(ox).toFixed(2)}px, ${band(oy).toFixed(2)}px)` : "";
    }
  };

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const w = wait.current;
    if (w && w.id === e.pointerId) {
      wait.current = null;
      if (e.type !== "pointerup") return; /* the page scrolled */
      setFilled(w.value === live.current.filled ? w.value - 1 : w.value, true);
      return;
    }
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setPressed(false);
    /* a tap on the last filled piece empties it */
    if (e.type === "pointerup" && !d.moved && d.first === d.start) setFilled(d.first - 1, false);
    const track = trackRef.current;
    if (track) { track.style.transition = ""; track.style.transform = ""; }
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step: Record<string, number> = {
      ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: COLS, PageDown: -COLS, Home: -n, End: n,
    };
    const by = step[e.key];
    if (by === undefined) return;
    e.preventDefault();
    setFilled(filled + by, true);
  };

  const phrase = `${filled} of ${n}, ${Math.round(filled * 100 / n)} percent`;

  return (
    <div className={`maito-odds-grid ${className}`.trim()} data-size={size}>
      <div
        className="maito-odds-grid-grid"
        role="slider"
        tabIndex={0}
        aria-label="Filled pieces"
        aria-valuemin={0}
        aria-valuemax={n}
        aria-valuenow={filled}
        aria-valuetext={phrase}
        data-press={pressed}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
      >
        <div ref={trackRef} className="maito-odds-grid-track" aria-hidden="true">
          {Array.from({ length: n }, (_, i) => {
            const delay = delayOf(i);
            return (
              <span key={i} className="maito-odds-grid-cell" data-on={i < filled}>
                <span className="maito-odds-grid-fill" style={delay ? { transitionDelay: `${Math.round(delay)}ms` } : undefined} />
              </span>
            );
          })}
        </div>
      </div>
      <span className="maito-odds-grid-sr" aria-live="polite">{phrase}</span>
    </div>
  );
}

export default OddsGrid;
