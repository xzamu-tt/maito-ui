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
const PX_PER_SEAT = 12;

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
  const drag = useRef<{ x: number; y: number; from: number; moved: boolean; touch: boolean } | null>(null);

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

  /* the seat nearest to the pointer, counted from the bottom row, left to right */
  const seatAt = (x: number, y: number) => {
    const r = grid.current!.getBoundingClientRect();
    const col = clamp(Math.floor(((x - r.left) / r.width) * COLS), 0, COLS - 1);
    const row = clamp(Math.floor(((r.bottom - y) / r.height) * rows), 0, rows - 1);
    return row * COLS + col + 1;
  };
  const nudge = (px: number) => {
    if (grid.current) grid.current.style.transform = px ? `translateX(${px}px)` : "";
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, from: fill.now, moved: false, touch: e.pointerType === "touch" };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      const dy = e.clientY - d.y;
      /* a thumb scrubs sideways and leaves up and down to the page */
      if (d.touch ? Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) : Math.hypot(dx, dy) < 4) return;
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
    }
    if (!d.touch) return set(seatAt(e.clientX, e.clientY));
    const raw = d.from + Math.round(dx / PX_PER_SEAT);
    const over = raw > capacity ? raw - capacity : raw < 0 ? raw : 0;
    nudge(Math.sign(over) * Math.min(12, Math.abs(over) * 3));
    set(raw);
  };
  const end = (e: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    setDragging(false);
    nudge(0);
    if (d.moved || cancelled) return;
    const n = seatAt(e.clientX, e.clientY);
    /* tapping the newest seat empties it */
    set(n === fill.now ? n - 1 : n);
  };

  return (
    <div className={c("root")}>
      <div className={`${c("pillar")} ${dragging ? c("dragging") : ""}`} style={{ "--t": rows > 7 ? "22px" : "32px" } as Vars}>
        <div className={c("figure")} aria-hidden="true">
          <span className={c("num")}><Digits value={fill.now} /></span>
          <span className={c("total")}>/{capacity}</span>
        </div>
        <div
          className={c("seats")}
          role="slider"
          tabIndex={0}
          aria-label={ariaLabel}
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={capacity}
          aria-valuenow={fill.now}
          aria-valuetext={`${fill.now} of ${capacity}`}
          onKeyDown={onKey}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={(e) => end(e, false)}
          onPointerCancel={(e) => end(e, true)}
        >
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
        <div className={c("steps")}>
          {([-1, 1] as const).map((by) => (
            <button
              key={by}
              type="button"
              className={c("step")}
              aria-label={by < 0 ? "Remove one" : "Add one"}
              aria-disabled={by < 0 ? fill.now === 0 : fill.now === capacity}
              onClick={() => set(fill.now + by)}
            >
              {by < 0 ? "−" : "+"}
            </button>
          ))}
        </div>
      </div>
      <p className={c("sr")} aria-live="polite">{`${fill.now} of ${capacity}`}</p>
    </div>
  );
}

export default CapacityPillars;
