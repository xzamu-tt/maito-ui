// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./SpotlightBars.css";
import "../../tokens.css";

export type SpotlightBarsRange = "week" | "month";

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const RHYTHM = [1, 0.94, 0.9, 0.86, 0.7, 0.48, 0.62];
const TODAY = 3; /* the last day is a Thursday */
const HEIGHT = 150;

const weekdayOf = (i: number) => (TODAY - (29 - i) % 7 + 7) % 7;

/* simulated data: 30 days with a weekly rhythm, oldest first, the last one is today */
export const DEFAULT_VALUES: number[] = (() => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 30 }, (_, i) => Math.round(900 * RHYTHM[weekdayOf(i)] + rnd() * 380));
})();

export type SpotlightBarsProps = {
  range?: SpotlightBarsRange;
  /** 30 daily totals, oldest first; the last one is today (a Thursday). */
  values?: number[];
  /** Weekday names, Monday first. */
  weekdays?: string[];
  /** Name for the last day. */
  todayLabel?: string;
};

const fmt = new Intl.NumberFormat("en-US");
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
type Vars = CSSProperties & Record<`--${string}`, string>;

export function SpotlightBars({
  range = "week",
  values = DEFAULT_VALUES,
  weekdays = WEEKDAYS,
  todayLabel = "Today",
}: SpotlightBarsProps) {
  const DAYS = Array.from({ length: 30 }, (_, i) => ({ wd: weekdayOf(i), value: values[i] ?? 0 }));
  const span = range === "month" ? 30 : 7;
  const first = 30 - span;
  const [sel, setSel] = useState(29);
  const [pressed, setPressed] = useState(false);
  const [shown, setShown] = useState(DAYS[29].value);
  const shownRef = useRef(shown);

  const k = Math.max(sel, first) - first;
  const day = DAYS[first + k];
  const visible = DAYS.slice(first);
  const max = Math.max(...visible.map(d => d.value)) * 1.08;

  useEffect(() => { setSel(s => Math.max(s, first)); }, [first]);

  /* the number rolls to the chosen day, from wherever it is now */
  useEffect(() => {
    const to = day.value;
    if (reduced()) { shownRef.current = to; setShown(to); return; }
    const from = shownRef.current, t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 500), e = 1 - Math.pow(1 - p, 4);
      shownRef.current = Math.round(from + (to - from) * e);
      setShown(shownRef.current);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [day.value]);

  const before = useRef(sel);
  const select = (i: number) => setSel(Math.min(29, Math.max(first, i)));
  const at = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    select(first + Math.min(span - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * span))));
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 };
    if (e.key in map) select(first + k + map[e.key]);
    else if (e.key === "Home") select(first);
    else if (e.key === "End" || e.key === "Escape") select(29);
    else return;
    e.preventDefault();
  };

  const text = `${first + k === 29 ? todayLabel : weekdays[day.wd]}: ${fmt.format(day.value)}`;
  const vars: Vars = {
    "--sb-n": String(span),
    "--sb-k": String(k),
    "--sb-gap": span === 7 ? "10px" : "3px",
    "--sb-y": `${Math.round(HEIGHT * (1 - day.value / max))}px`,
  };

  return (
    <div className="maito-spotlight-bars" style={vars}>
      <div
        className={"maito-spotlight-bars-chart" + (pressed ? " maito-spotlight-bars-pressed" : "")}
        role="slider"
        tabIndex={0}
        aria-label="Day"
        aria-valuemin={1}
        aria-valuemax={span}
        aria-valuenow={k + 1}
        aria-valuetext={text}
        onPointerMove={at}
        onPointerDown={e => { before.current = sel; at(e); setPressed(true); }}
        onPointerUp={() => setPressed(false)}
        onPointerLeave={() => setPressed(false)}
        onPointerCancel={() => { setSel(before.current); setPressed(false); }}
        onKeyDown={onKey}
      >
        {visible.map((d, i) => (
          <div key={`${span}-${i}`} className={"maito-spotlight-bars-col" + (i === k ? " maito-spotlight-bars-on" : "")}>
            <div
              className="maito-spotlight-bars-bar"
              style={{ height: `${d.value / max * 100}%`, animationDelay: `${i * (span === 7 ? 40 : 12)}ms` }}
            />
          </div>
        ))}
        <div className="maito-spotlight-bars-rail">
          <div className="maito-spotlight-bars-rise">
            <div className="maito-spotlight-bars-pill" aria-live="polite">
              <span aria-hidden="true">{fmt.format(shown)}</span>
              <span className="maito-spotlight-bars-sr">{text}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
