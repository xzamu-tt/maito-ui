// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./StiltChart.css";
import "../../tokens.css";

export type StiltRow = {
  value: number;
  /** Short label under the stilts. */
  label: string;
  /** Longer label for screen readers. */
  long: string;
};

export type StiltChartProps = {
  /** Index of the selected value. */
  selected?: number;
  /** Five rows. */
  data?: StiltRow[];
  /** Value at the tallest stilts. */
  max?: number;
  /** How much the + and - keys change the selected value. */
  step?: number;
  onChange?: (index: number, value: number) => void;
  onSelect?: (index: number) => void;
  className?: string;
};

export const DEFAULT_DATA: StiltRow[] = [
  { value: 6420, label: "M", long: "Mon" },
  { value: 9180, label: "T", long: "Tue" },
  { value: 4870, label: "W", long: "Wed" },
  { value: 11240, label: "T", long: "Thu" },
  { value: 7650, label: "F", long: "Fri" },
];

const LMIN = 12, LMAX = 150;
const fmt = new Intl.NumberFormat("en-US");
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const lenOf = (v: number, max: number) =>
  LMIN + (Math.max(0, Math.min(v, max)) / Math.max(max, 1)) * (LMAX - LMIN);

export function StiltChart({
  selected = 3,
  data = DEFAULT_DATA,
  max = 14000,
  step = 500,
  onChange,
  onSelect,
  className,
}: StiltChartProps) {
  const n = data.length;
  const clampIdx = (i: number) => Math.max(0, Math.min(n - 1, Math.round(i)));
  const [sel, setSel] = useState(clampIdx(selected));
  const [values, setValues] = useState(() => data.map(r => r.value));
  const [grown, setGrown] = useState(false);
  const [settled, setSettled] = useState(false);
  const [live, setLive] = useState("");
  const [shown, setShown] = useState(() => data[clampIdx(selected)]?.value ?? 0);

  const shownRef = useRef(shown);
  const raf = useRef(0);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);

  /* follow prop changes from outside */
  useEffect(() => { setSel(Math.max(0, Math.min(data.length - 1, Math.round(selected)))); }, [selected, data]);
  useEffect(() => { setValues(data.map(r => r.value)); }, [data]);

  /* arrival: the stilts grow one after another */
  useEffect(() => {
    setGrown(true);
    const t = setTimeout(() => setSettled(true), 800);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const curValue = values[sel] ?? 0;
  const lead = values.reduce((m, v, i) => (v > values[m] ? i : m), 0);

  /* the number rolls from wherever it is to its target, then stops */
  useEffect(() => {
    cancelAnimationFrame(raf.current);
    const from = shownRef.current;
    if (from === curValue) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shownRef.current = curValue;
      setShown(curValue);
      return;
    }
    let t0 = 0;
    const tick = (t: number) => {
      if (!t0) t0 = t;
      const k = Math.min(1, (t - t0) / 360), e = 1 - Math.pow(1 - k, 4);
      shownRef.current = Math.round(from + (curValue - from) * e);
      setShown(shownRef.current);
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [curValue]);

  const choose = (i: number) => {
    if (i === sel) return;
    setSel(i);
    setLive(`${data[i].long}: ${fmt.format(values[i])}`);
    onSelect?.(i);
  };
  const adjust = (delta: number) => {
    const v = Math.max(0, Math.min(max, curValue + delta));
    if (v === curValue) return;
    setValues(vs => vs.map((x, i) => (i === sel ? v : x)));
    setLive(`${data[sel].long}: ${fmt.format(v)}`);
    onChange?.(sel, v);
  };
  const onKey = (e: KeyboardEvent) => {
    const d = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
    if (d) {
      e.preventDefault();
      const next = (sel + d + n) % n;
      choose(next);
      btns.current[next]?.focus();
    } else if (e.key === "+" || e.key === "=") adjust(step);
    else if (e.key === "-") adjust(-step);
  };

  return (
    <div className={cx("maito-stilt-chart-root", className)}>
      <div className="maito-stilt-chart-cols" role="radiogroup" aria-label="Values">
        {data.map((r, i) => {
          const on = i === sel;
          const len = grown ? lenOf(values[i] ?? r.value, max) : LMIN;
          const delay = settled ? undefined : `${i * 40}ms`;
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              aria-label={`${r.long}: ${fmt.format(values[i] ?? r.value)}${i === lead ? ", highest" : ""}`}
              className={cx("maito-stilt-chart-col", on && "maito-stilt-chart-on")}
              ref={el => { btns.current[i] = el; }}
              onClick={() => choose(i)}
              onKeyDown={onKey}
            >
              <span className="maito-stilt-chart-plot" aria-hidden="true">
                <span
                  className="maito-stilt-chart-legs"
                  style={{ transform: `scaleY(${len / LMAX})`, transitionDelay: delay }}
                />
                <span
                  className="maito-stilt-chart-rider"
                  style={{ transform: `translateY(${-len}px)`, transitionDelay: delay }}
                >
                  <span className="maito-stilt-chart-lift">
                    <span className="maito-stilt-chart-value">
                      {fmt.format(on ? shown : values[i] ?? r.value)}
                    </span>
                    <span className="maito-stilt-chart-cap" />
                  </span>
                </span>
              </span>
              <span className="maito-stilt-chart-tag" aria-hidden="true">{r.label}</span>
            </button>
          );
        })}
      </div>
      <div className="maito-stilt-chart-sr" aria-live="polite">{live}</div>
    </div>
  );
}

export default StiltChart;
