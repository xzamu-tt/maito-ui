// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import "./WakeTrack.css";
import "../../tokens.css";

const s = {
  root: "maito-wake-track",
  track: "maito-wake-track-track",
  grid: "maito-wake-track-grid",
  row: "maito-wake-track-row",
  cell: "maito-wake-track-cell",
  bar: "maito-wake-track-bar",
  fill: "maito-wake-track-fill",
  tip: "maito-wake-track-tip",
  tipBody: "maito-wake-track-tip-body",
  axis: "maito-wake-track-axis",
  sr: "maito-wake-track-sr",
  body: "maito-wake-track-body",
  head: "maito-wake-track-head",
  value: "maito-wake-track-value",
  total: "maito-wake-track-total",
  hour: "maito-wake-track-hour",
  foot: "maito-wake-track-foot",
  undo: "maito-wake-track-undo",
};

export type WakeSlot = "empty" | "planned";

export type WakeTrackProps = {
  /** 96 slots, one every 15 minutes from 00:00. */
  defaultSlots?: WakeSlot[];
  /** Called after a paint stroke or a key press. */
  onSlotsChange?: (slots: WakeSlot[]) => void;
  className?: string;
  style?: CSSProperties;
};

const SLOTS = 96;
const STAGGER = 30;
/** Cells per row: four hours. Wide containers lay the rows end to end as one strip. */
const PER_ROW = 16;
const ROWS = SLOTS / PER_ROW;
const SLOP = 6;
const HISTORY = 20;
export const DEFAULT_SLOTS: WakeSlot[] = Array.from({ length: SLOTS }, (_, i) =>
  (i >= 36 && i < 40) || i === 56 || i === 57 ? "planned" : "empty",
);

const pad = (n: number) => String(n).padStart(2, "0");
const slotTime = (i: number) => `${pad(Math.floor(i / 4))}:${pad((i % 4) * 15)}`;
const clamp = (i: number) => Math.max(0, Math.min(SLOTS - 1, i));

/** hot: cells planned by the gesture in progress, with their stagger delay in ms. */
type State = { slots: WakeSlot[]; shown: WakeSlot[]; past: WakeSlot[][]; hot: Record<number, number>; focus: number };
type Action =
  | { type: "paint"; from: number; to: number; erase: boolean }
  | { type: "commit" }
  | { type: "cool" }
  | { type: "revert" }
  | { type: "undo" }
  | { type: "focus"; index: number };

function reduce(state: State, action: Action): State {
  switch (action.type) {
    case "paint": {
      const slots = state.slots.slice();
      const hot = { ...state.hot };
      const dir = action.to < action.from ? -1 : 1;
      let k = 0;
      for (let i = action.from; dir > 0 ? i <= action.to : i >= action.to; i += dir) {
        if (action.erase && slots[i] === "planned") {
          slots[i] = "empty";
          delete hot[i];
        } else if (!action.erase && slots[i] === "empty") {
          slots[i] = "planned";
          hot[i] = Math.min(k++, 8) * STAGGER;
        }
      }
      return { ...state, slots, hot };
    }
    case "commit":
      if (state.slots.every((v, i) => v === state.shown[i])) return state;
      return { ...state, shown: state.slots, past: [...state.past, state.shown].slice(-HISTORY) };
    case "undo": {
      const prev = state.past[state.past.length - 1];
      return prev ? { ...state, slots: prev, shown: prev, past: state.past.slice(0, -1), hot: {} } : state;
    }
    case "cool":
      return { ...state, hot: {} };
    case "revert":
      return { ...state, slots: state.shown, hot: {} };
    case "focus":
      return { ...state, focus: clamp(action.index) };
  }
}

export function WakeTrack({ defaultSlots = DEFAULT_SLOTS, onSlotsChange, className, style }: WakeTrackProps) {
  const [state, dispatch] = useReducer(reduce, null, (): State => {
    const slots = Array.from({ length: SLOTS }, (_, i) => defaultSlots[i] ?? "empty");
    return { slots, shown: slots, past: [], hot: {}, focus: 36 };
  });

  const rootRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stroke = useRef<{ last: number; erase: boolean; lo: number; hi: number } | null>(null);
  /** A finger that has not yet shown whether it is painting or scrolling the page. */
  const pending = useRef<{ x: number; y: number; index: number } | null>(null);
  const [tip, setTip] = useState({ index: 36, on: false });
  const [span, setSpan] = useState<{ lo: number; hi: number; erase: boolean } | null>(null);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    onSlotsChange?.(state.shown);
  }, [state.shown]); // eslint-disable-line react-hooks/exhaustive-deps

  // A key press has no release: let its aurora settle after the bar has risen.
  useEffect(() => {
    if (stroke.current || Object.keys(state.hot).length === 0) return;
    const id = window.setTimeout(() => dispatch({ type: "cool" }), 460);
    return () => window.clearTimeout(id);
  }, [state.hot]);

  useEffect(() => {
    const grid = gridRef.current;
    if (grid && grid.contains(document.activeElement)) cellRefs.current[state.focus]?.focus();
  }, [state.focus]);

  /** Nearest cell to a point, so a finger never has to hit a thin bar. */
  const indexAt = (clientX: number, clientY: number) => {
    let best = 0;
    let bestDistance = Infinity;
    for (let row = 0; row < ROWS; row++) {
      const a = cellRefs.current[row * PER_ROW]!.getBoundingClientRect();
      const b = cellRefs.current[row * PER_ROW + PER_ROW - 1]!.getBoundingClientRect();
      const dx = Math.max(a.left - clientX, 0, clientX - b.right);
      const dy = Math.max(a.top - clientY, 0, clientY - a.bottom);
      const distance = dx * dx + dy * dy;
      if (distance >= bestDistance) continue;
      bestDistance = distance;
      const col = Math.floor(((clientX - a.left) / (b.right - a.left)) * PER_ROW);
      best = row * PER_ROW + Math.max(0, Math.min(PER_ROW - 1, col));
    }
    return best;
  };

  const begin = (i: number, alt: boolean) => {
    // Starting on a planned slot erases; Alt forces erase anywhere.
    const erase = alt || state.slots[i] === "planned";
    stroke.current = { last: i, erase, lo: i, hi: i };
    dispatch({ type: "paint", from: i, to: i, erase });
    dispatch({ type: "focus", index: i });
    setTip({ index: i, on: true });
    setSpan({ lo: i, hi: i, erase });
  };
  const extend = (i: number) => {
    const st = stroke.current;
    if (!st || st.last === i) return;
    dispatch({ type: "paint", from: st.last, to: i, erase: st.erase });
    st.last = i;
    st.lo = Math.min(st.lo, i);
    st.hi = Math.max(st.hi, i);
    setSpan({ lo: st.lo, hi: st.hi, erase: st.erase });
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || stroke.current) return;
    const i = indexAt(e.clientX, e.clientY);
    if (e.pointerType !== "mouse") {
      pending.current = { x: e.clientX, y: e.clientY, index: i };
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    begin(i, e.altKey);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = pending.current;
    if (p) {
      const dx = Math.abs(e.clientX - p.x);
      const dy = Math.abs(e.clientY - p.y);
      if (dx <= SLOP || dx <= dy) return;
      pending.current = null;
      e.currentTarget.setPointerCapture(e.pointerId);
      begin(p.index, false);
    }
    const i = indexAt(e.clientX, e.clientY);
    if (stroke.current || e.pointerType === "mouse") setTip((t) => (t.index === i && t.on ? t : { index: i, on: true }));
    extend(i);
  };
  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = pending.current;
    pending.current = null;
    // A tap: the finger lifted without travelling.
    if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) <= SLOP * 2) begin(p.index, false);
    if (!stroke.current) return;
    stroke.current = null;
    dispatch({ type: "commit" });
    dispatch({ type: "cool" });
    if (e.pointerType !== "mouse") setTip((t) => ({ ...t, on: false }));
  };
  const abortStroke = () => {
    pending.current = null;
    if (!stroke.current) return;
    stroke.current = null;
    dispatch({ type: "revert" });
    setTip((t) => ({ ...t, on: false }));
    setSpan(null);
  };

  // The last painted range stays readable until a tap lands outside.
  useEffect(() => {
    if (!span) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setSpan(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [span]);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && stroke.current) {
      abortStroke();
      return;
    }
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -PER_ROW, ArrowDown: PER_ROW, PageUp: -4, PageDown: 4, Home: -SLOTS, End: SLOTS };
    if (e.key in step) {
      e.preventDefault();
      const to = clamp(state.focus + step[e.key]);
      if (e.shiftKey) {
        dispatch({ type: "paint", from: state.focus, to, erase: e.altKey });
        dispatch({ type: "commit" });
      }
      dispatch({ type: "focus", index: to });
      return;
    }
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      dispatch({ type: "paint", from: state.focus, to: state.focus, erase: state.slots[state.focus] === "planned" });
      dispatch({ type: "commit" });
    }
  };

  const planned = state.shown.reduce((n, v) => n + (v === "planned" ? 15 : 0), 0);
  const spoken = planned ? `${Math.floor(planned / 60)} h ${planned % 60} min planned` : "Nothing planned";

  const total = planned
    ? [planned >= 60 && `${Math.floor(planned / 60)} h`, planned % 60 && `${planned % 60} min`].filter(Boolean).join(" ")
    : "0 min";

  return (
    <div ref={rootRef} className={[s.root, className].filter(Boolean).join(" ")} style={style} role="group" aria-label="Wake schedule">
      <div className={s.body}>
        <div className={s.head} aria-hidden="true">
          <span className={s.value} data-erase={span?.erase || undefined}>
            {span ? `${slotTime(span.lo)} – ${slotTime((span.hi + 1) % SLOTS)}` : total}
          </span>
          <span className={s.total}>{span ? total : "planned"}</span>
        </div>
        <div className={s.track}>
          <span className={s.tip} data-on={tip.on || undefined} style={{ transform: `translateX(${((tip.index + 0.5) / SLOTS) * 100}%)` }} aria-hidden="true">
            <span className={s.tipBody}>{slotTime(tip.index)}</span>
          </span>
          <div
            ref={gridRef}
            className={s.grid}
            role="grid"
            aria-label="Wake times, 24 hours"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={abortStroke}
            onPointerLeave={() => !stroke.current && setTip((t) => ({ ...t, on: false }))}
            onKeyDown={onKeyDown}
          >
            {Array.from({ length: ROWS }, (_, row) => (
              <div key={row} role="row" className={s.row}>
                <span className={s.hour} aria-hidden="true">
                  {pad(row * (PER_ROW / 4))}
                </span>
                {state.slots.slice(row * PER_ROW, (row + 1) * PER_ROW).map((slot, col) => {
                  const i = row * PER_ROW + col;
                  return (
                    <div
                      key={i}
                      ref={(el) => {
                        cellRefs.current[i] = el;
                      }}
                      role="gridcell"
                      className={s.cell}
                      tabIndex={i === state.focus ? 0 : -1}
                      aria-selected={slot === "planned"}
                      aria-label={`${slotTime(i)}, ${slot === "planned" ? "planned" : "free"}`}
                      data-hot={i in state.hot || undefined}
                      data-hour={i % 4 === 0 || undefined}
                      style={state.hot[i] ? ({ "--wt-d": `${state.hot[i]}ms` } as CSSProperties) : undefined}
                      onFocus={() => i !== state.focus && dispatch({ type: "focus", index: i })}
                    >
                      <span className={s.bar}>
                        <span className={s.fill} />
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div className={s.axis} aria-hidden="true">
          <span>00</span>
          <span>06</span>
          <span>12</span>
          <span>18</span>
          <span>24</span>
        </div>
        <div className={s.foot}>
          <button
            type="button"
            className={s.undo}
            disabled={!state.past.length}
            onClick={() => {
              dispatch({ type: "undo" });
              setSpan(null);
            }}
          >
            Undo
          </button>
        </div>
      </div>
      <p className={s.sr} aria-live="polite">
        {spoken}
      </p>
    </div>
  );
}

export default WakeTrack;
