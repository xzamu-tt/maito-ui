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
export const DEFAULT_SLOTS: WakeSlot[] = Array.from({ length: SLOTS }, (_, i) =>
  (i >= 36 && i < 40) || i === 56 || i === 57 ? "planned" : "empty",
);

const pad = (n: number) => String(n).padStart(2, "0");
const slotTime = (i: number) => `${pad(Math.floor(i / 4))}:${pad((i % 4) * 15)}`;
const clamp = (i: number) => Math.max(0, Math.min(SLOTS - 1, i));

/** hot: cells planned by the gesture in progress, with their stagger delay in ms. */
type State = { slots: WakeSlot[]; shown: WakeSlot[]; hot: Record<number, number>; focus: number };
type Action =
  | { type: "paint"; from: number; to: number; erase: boolean }
  | { type: "commit" }
  | { type: "cool" }
  | { type: "revert" }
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
      return state.shown === state.slots ? state : { ...state, shown: state.slots };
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
    return { slots, shown: slots, hot: {}, focus: 36 };
  });

  const gridRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stroke = useRef<{ last: number; erase: boolean } | null>(null);
  const [tip, setTip] = useState({ index: 36, on: false });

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

  const indexAt = (clientX: number) => {
    const r = gridRef.current!.getBoundingClientRect();
    return clamp(Math.floor(((clientX - r.left) / r.width) * SLOTS));
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const i = indexAt(e.clientX);
    // Starting on a planned slot erases; Alt forces erase anywhere.
    const erase = e.altKey || state.slots[i] === "planned";
    stroke.current = { last: i, erase };
    e.currentTarget.setPointerCapture(e.pointerId);
    dispatch({ type: "paint", from: i, to: i, erase });
    dispatch({ type: "focus", index: i });
    setTip({ index: i, on: true });
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const i = indexAt(e.clientX);
    const st = stroke.current;
    if (st || e.pointerType === "mouse") setTip((t) => (t.index === i && t.on ? t : { index: i, on: true }));
    if (!st || st.last === i) return;
    dispatch({ type: "paint", from: st.last, to: i, erase: st.erase });
    st.last = i;
  };
  const endStroke = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!stroke.current) return;
    stroke.current = null;
    dispatch({ type: "commit" });
    dispatch({ type: "cool" });
    if (e.pointerType !== "mouse") setTip((t) => ({ ...t, on: false }));
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && stroke.current) {
      stroke.current = null;
      dispatch({ type: "revert" });
      return;
    }
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, PageUp: -4, PageDown: 4, Home: -SLOTS, End: SLOTS };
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

  return (
    <div className={[s.root, className].filter(Boolean).join(" ")} style={style} role="group" aria-label="Wake schedule">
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
          onPointerUp={endStroke}
          onPointerCancel={endStroke}
          onPointerLeave={() => !stroke.current && setTip((t) => ({ ...t, on: false }))}
          onKeyDown={onKeyDown}
        >
          <div role="row" className={s.row}>
            {state.slots.map((slot, i) => (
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
            ))}
          </div>
        </div>
      </div>
      <div className={s.axis} aria-hidden="true">
        <span>00</span>
        <span>06</span>
        <span>12</span>
        <span>18</span>
        <span>24</span>
      </div>
      <p className={s.sr} aria-live="polite">
        {spoken}
      </p>
    </div>
  );
}

export default WakeTrack;
