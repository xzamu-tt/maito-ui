// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./CapacityPillars.css";
import "../../tokens.css";

const c = (name: string) => `maito-capacity-pillars-${name}`;

export type CapacityPillarsProps = {
  /** Seats in the pillar, rounded to rows of four. The count scales when it changes. */
  capacity?: number;
  /** Sets the number of filled seats when it changes. */
  count?: number;
  /** Called after every change with the new count. */
  onChange?: (count: number) => void;
  ariaLabel?: string;
};

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const COLS = 4;
const STAGGER = 30;
const MAX_STEPS = 8;

type Vars = CSSProperties & Record<`--${string}`, string | number>;

function Digits({ value }: { value: number }) {
  const v = String(value);
  return (
    <>
      {[...v].map((d, k) => (
        /* keyed from the right so a digit keeps rolling when a digit is added in front */
        <span key={v.length - k} className={c("dig")}>
          <span style={{ transform: `translateY(${-Number(d) * 10}%)` }}>
            {Array.from({ length: 10 }, (_, n) => <b key={n}>{n}</b>)}
          </span>
        </span>
      ))}
    </>
  );
}

export function CapacityPillars({
  capacity: capIn = 24,
  count = 18,
  onChange,
  ariaLabel = "Room occupancy",
}: CapacityPillarsProps) {
  const capacity = Math.max(COLS, Math.round(capIn / COLS) * COLS);
  const rows = capacity / COLS;
  /* `from` is the count before the last change: tiles stagger outward from it */
  const [fill, setFill] = useState(() => ({ now: clamp(Math.round(count), 0, capacity), from: clamp(Math.round(count), 0, capacity) }));
  const [cap, setCap] = useState(capacity);
  const [prop, setProp] = useState(count);
  const [dragging, setDragging] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const box = useRef<{ top: number; height: number } | null>(null);

  /* props that change after mount are folded into state during render */
  if (cap !== capacity) {
    setCap(capacity);
    setFill(f => ({ now: clamp(Math.round((f.now / cap) * capacity), 0, capacity), from: f.now }));
  }
  if (prop !== count) {
    setProp(count);
    setFill(f => ({ now: clamp(Math.round(count), 0, capacity), from: f.now }));
  }

  const set = (next: number) => {
    const n = clamp(next, 0, capacity);
    if (n === fill.now) return;
    setFill({ now: n, from: fill.now });
    onChange?.(n);
  };

  const onKey = (e: KeyboardEvent) => {
    const step: Record<string, number> = {
      ArrowUp: fill.now + 1, ArrowRight: fill.now + 1, "+": fill.now + 1, "=": fill.now + 1,
      ArrowDown: fill.now - 1, ArrowLeft: fill.now - 1, "-": fill.now - 1,
      PageUp: fill.now + COLS, PageDown: fill.now - COLS, Home: 0, End: capacity,
    };
    if (!(e.key in step)) return;
    e.preventDefault();
    set(step[e.key]);
  };

  /* the pointer sets the level 1:1; past either end the tiles follow with resistance */
  const track = (y: number) => {
    const b = box.current;
    if (!b) return;
    const level = (b.top + b.height - y) / b.height;
    const over = level > 1 ? (level - 1) * b.height : level < 0 ? level * b.height : 0;
    if (grid.current) grid.current.style.transform = over ? `translateY(${-Math.sign(over) * Math.min(12, Math.abs(over) * 0.22)}px)` : "";
    set(Math.round(clamp(level, 0, 1) * capacity));
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !grid.current) return;
    const r = grid.current.getBoundingClientRect();
    box.current = { top: r.top, height: r.height };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    track(e.clientY);
  };
  const onMove = (e: PointerEvent) => { if (dragging) track(e.clientY); };
  const onUp = () => {
    if (!dragging) return;
    setDragging(false);
    box.current = null;
    if (grid.current) grid.current.style.transform = "";
  };

  return (
    <div className={c("root")}>
      <div
        className={`${c("pillar")} ${dragging ? c("dragging") : ""}`}
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={capacity}
        aria-valuenow={fill.now}
        aria-valuetext={`${fill.now} of ${capacity}`}
        style={{ "--t": rows > 7 ? "17px" : "24px" } as Vars}
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div className={c("figure")} aria-hidden="true">
          <span className={c("num")}><Digits value={fill.now} /></span>
          <span className={c("total")}>/{capacity}</span>
        </div>
        <div ref={grid} className={c("grid")} aria-hidden="true">
          {Array.from({ length: capacity }, (_, j) => {
            const on = j < fill.now;
            const steps = on ? j - fill.from : fill.from - 1 - j;
            return (
              <span key={j} className={c("tile")} style={{ gridRow: rows - Math.floor(j / COLS) }}>
                <span
                  className={`${c("seat")} ${on ? c("on") : ""} ${j === fill.now - 1 ? c("lead") : ""}`}
                  style={{ transitionDelay: `${clamp(steps, 0, MAX_STEPS) * STAGGER}ms` }}
                />
              </span>
            );
          })}
        </div>
      </div>
      <p className={c("sr")} aria-live="polite">{`${fill.now} of ${capacity}`}</p>
    </div>
  );
}

export default CapacityPillars;
