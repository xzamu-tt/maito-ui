// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import "./NigiriTray.css";
import "../../tokens.css";

const s = {
  root: "maito-nigiri-tray-root",
  slots: "maito-nigiri-tray-slots",
  slot: "maito-nigiri-tray-slot",
  piece: "maito-nigiri-tray-piece",
  full: "maito-nigiri-tray-full",
  last: "maito-nigiri-tray-last",
  pressed: "maito-nigiri-tray-pressed",
  count: "maito-nigiri-tray-count",
  window: "maito-nigiri-tray-window",
  strip: "maito-nigiri-tray-strip",
  total: "maito-nigiri-tray-total",
};

const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" ");
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export type NigiriTrayProps = {
  /** Number of seats taken. Later changes to the prop replace the internal count. */
  value?: number;
  onValueChange?: (value: number) => void;
  /** Total seats. */
  capacity?: number;
  /** Accessible name of the meter. */
  ariaLabel?: string;
  className?: string;
};

export function NigiriTray({
  value = 3,
  onValueChange,
  capacity = 5,
  ariaLabel = "Seats taken",
  className,
}: NigiriTrayProps) {
  /* `from` is the count before the last change: it orders the stagger */
  const [state, setState] = useState({ v: value, from: value });
  useEffect(() => setState(p => (p.v === value ? p : { v: value, from: p.v })), [value]);
  const cap = Math.max(1, Math.round(capacity));
  const val = clamp(Math.round(state.v), 0, cap);
  const from = clamp(Math.round(state.from), 0, cap);

  const [pressed, setPressed] = useState(-1);
  const slotsRef = useRef<HTMLDivElement>(null);
  const drag = useRef(-2);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useLayoutEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const setVal = (v: number) => {
    const next = clamp(v, 0, cap);
    if (next === val) return;
    setState({ v: next, from: val });
    onValueChange?.(next);
  };

  /* slot under the pointer; -1 left of the first one */
  const hit = (x: number) => {
    const r = slotsRef.current?.getBoundingClientRect();
    if (!r || r.width === 0) return 0;
    return clamp(Math.floor(((x - r.left) / r.width) * cap), -1, cap - 1);
  };
  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const i = Math.max(0, hit(e.clientX));
    drag.current = i;
    setPressed(i);
    setVal(i === val - 1 ? i : i + 1);
  };
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current === -2) return;
    const i = hit(e.clientX);
    if (i === drag.current) return;
    drag.current = i;
    setPressed(i);
    setVal(i + 1);
  };
  const up = () => {
    drag.current = -2;
    setPressed(-1);
  };
  const keyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = {
      ArrowRight: val + 1, ArrowUp: val + 1, ArrowLeft: val - 1, ArrowDown: val - 1, Home: 0, End: cap,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    const next = clamp(map[e.key], 0, cap);
    if (next === val) return;
    setVal(next);
    setPressed(Math.max(0, next - 1));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setPressed(-1), 140);
  };

  return (
    <div className={cx(s.root, className)}>
      <div
        ref={slotsRef}
        className={s.slots}
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={cap}
        aria-valuenow={val}
        aria-valuetext={`${val} of ${cap}`}
        onKeyDown={keyDown}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {Array.from({ length: cap }, (_, i) => {
          const full = i < val;
          const order = full ? Math.max(0, i - from) : Math.max(0, from - 1 - i);
          return (
            <div
              key={i}
              className={cx(s.slot, full && s.full, full && i === val - 1 && s.last, pressed === i && s.pressed)}
              style={{ "--nt-d": `${Math.min(order, 8) * 40}ms` } as CSSProperties}
            >
              <div className={s.piece} />
            </div>
          );
        })}
      </div>
      <div className={s.count} role="status" aria-live="polite" aria-label={`${val} of ${cap}`}>
        <span className={s.window} aria-hidden="true">
          <span className={s.strip} style={{ "--nt-v": val } as CSSProperties}>
            {Array.from({ length: cap + 1 }, (_, n) => <span key={n}>{n}</span>)}
          </span>
        </span>
        <span className={s.total} aria-hidden="true">/{cap}</span>
      </div>
    </div>
  );
}
