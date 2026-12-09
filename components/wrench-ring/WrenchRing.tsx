// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import "./WrenchRing.css";
import "../../tokens.css";

const s = {
  root: "maito-wrench-ring-root",
  ring: "maito-wrench-ring-ring",
  done: "maito-wrench-ring-done",
  seg: "maito-wrench-ring-seg",
  empty: "maito-wrench-ring-empty",
  full: "maito-wrench-ring-full",
  hit: "maito-wrench-ring-hit",
  on: "maito-wrench-ring-on",
  pct: "maito-wrench-ring-pct",
};

export type WrenchRingProps = {
  /** Number of steps (segments), 2 to 12. */
  total?: number;
  /** Finished steps, 0 to `total`. Changing it from outside plays the same motion as a click. */
  value?: number;
  /** Called when a click or key press changes the finished steps. */
  onChange?: (value: number) => void;
  ariaLabel?: string;
};

const C = 130, R0 = 86, R1 = 110;
const pt = (r: number, a: number) => [C + r * Math.cos(a), C + r * Math.sin(a)].map(n => n.toFixed(2)).join(" ");
function sector(r0: number, r1: number, a0: number, a1: number) {
  return `M${pt(r1, a0)}A${r1} ${r1} 0 0 1 ${pt(r1, a1)}L${pt(r0, a1)}A${r0} ${r0} 0 0 0 ${pt(r0, a0)}Z`;
}
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function WrenchRing({ total: totalProp = 8, value: valueProp = 3, onChange, ariaLabel = "Progress" }: WrenchRingProps) {
  const total = clamp(Math.round(totalProp), 2, 12);
  const uid = useId().replace(/:/g, "");
  const [state, setState] = useState<{ value: number; from: number | null }>({ value: clamp(Math.round(valueProp), 0, total), from: null });
  const value = Math.min(state.value, total);
  const pct = Math.round(value / total * 100);
  const [shown, setShown] = useState(pct);
  const shownRef = useRef(pct);
  const lastProp = useRef(valueProp);

  const set = useCallback((next: number) => {
    const to = clamp(next, 0, total);
    if (to === value) return;
    setState({ value: to, from: value });
    onChange?.(to);
  }, [total, value, onChange]);

  /* the value prop drives the same motion when it changes from outside */
  useEffect(() => {
    if (lastProp.current === valueProp) return;
    lastProp.current = valueProp;
    const to = clamp(Math.round(valueProp), 0, total);
    setState(cur => (cur.value === to ? cur : { value: to, from: Math.min(cur.value, total) }));
  }, [valueProp, total]);

  /* the number rolls from wherever it is to the new percentage, then the loop stops */
  useEffect(() => {
    const from = shownRef.current;
    if (from === pct) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { shownRef.current = pct; setShown(pct); return; }
    let id = 0, t0 = 0;
    const tick = (t: number) => {
      t0 ||= t;
      const p = Math.min(1, (t - t0) / 520);
      shownRef.current = from + (pct - from) * (1 - Math.pow(1 - p, 3));
      setShown(Math.round(shownRef.current));
      if (p < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [pct]);

  const onClick = (e: MouseEvent) => {
    const g = (e.target as Element).closest<SVGGElement>("[data-i]");
    if (!g) return;
    const i = Number(g.dataset.i);
    set(i === value - 1 ? i : i + 1);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowRight: value + 1, ArrowUp: value + 1, ArrowLeft: value - 1, ArrowDown: value - 1, Home: 0, End: total };
    if (!(e.key in map)) return;
    e.preventDefault();
    set(map[e.key]);
  };

  const step = 2 * Math.PI / total, gap = total > 8 ? 0.05 : 0.04;
  const paint = `url(#${uid}-aurora)`;

  return (
    <div className={s.root}>
      <div
        className={`${s.ring}${value === total ? " " + s.done : ""}`}
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={value}
        aria-valuetext={`${value} of ${total} steps`}
        onClick={onClick}
        onKeyDown={onKeyDown}
      >
        <svg viewBox="0 0 260 260" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-aurora`} gradientUnits="userSpaceOnUse" x1="40" y1="20" x2="220" y2="240">
              <stop offset="0" style={{ stopColor: "var(--wr-haze)" }} />
              <stop offset=".55" style={{ stopColor: "var(--wr-orchid)" }} />
              <stop offset="1" style={{ stopColor: "var(--wr-indigo)" }} />
            </linearGradient>
          </defs>
          {Array.from({ length: total }, (_, i) => {
            const a0 = -Math.PI / 2 + i * step + gap, a1 = a0 + step - 2 * gap;
            const on = i < value;
            const from = state.from;
            const k = from === null ? 0 : on ? i - from : from - 1 - i;
            const d = sector(R0, R1, a0, a1);
            return (
              <g key={i} data-i={i} className={`${s.seg}${on ? " " + s.on : ""}`} style={{ ["--wr-k" as string]: Math.max(0, k) }}>
                <path className={s.empty} d={d} />
                <path className={s.full} d={d} fill={paint} stroke={paint} />
                <path className={s.hit} d={sector(R0 - 16, R1 + 14, a0 - gap, a1 + gap)} />
              </g>
            );
          })}
        </svg>
        <div className={s.pct} role="status" aria-live="polite" aria-label={`${pct} percent`}>
          <span aria-hidden="true">{shown}</span>
          <small aria-hidden="true">%</small>
        </div>
      </div>
    </div>
  );
}

export default WrenchRing;
