// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./WarpMetric.css";
import "../../tokens.css";

const P = "maito-warp-metric-";
const CELL = 1.15;
const STRIP = ["9", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export type WarpMetricProps = {
  /** Current value; the digits roll to it. */
  value?: number;
  /** Short label above the number. */
  label?: string;
  /** Unit after the number. */
  unit?: string;
  className?: string;
};

export function WarpMetric({ value = 1280, label = "Traffic", unit = "req/s", className }: WarpMetricProps) {
  const v = Math.max(0, Math.round(value));
  const [shown, setShown] = useState(v);
  const [phase, setPhase] = useState<"rest" | "prep" | "roll">("rest");
  const [dir, setDir] = useState(1);
  const [live, setLive] = useState("");
  const shownRef = useRef(v);

  /* a new value: dip the other way, roll, then settle. Timers restart on interruption. */
  useEffect(() => {
    if (v === shownRef.current) { setPhase("rest"); return; }
    setDir(v > shownRef.current ? 1 : -1);
    setPhase("prep");
    let t2: ReturnType<typeof setTimeout> | undefined;
    const t1 = setTimeout(() => {
      shownRef.current = v;
      setShown(v);
      setPhase("roll");
      setLive(`${fmt(v)} ${unit}`);
      t2 = setTimeout(() => setPhase("rest"), 400);
    }, 90);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [v]); // eslint-disable-line react-hooks/exhaustive-deps

  const text = fmt(shown);
  const chars = [...text];

  return (
    <div className={[`${P}root`, className].filter(Boolean).join(" ")} data-phase={phase} data-dir={dir > 0 ? "up" : "down"}
      style={{ "--wm-dir": dir } as CSSProperties}>
      <span className={`${P}label`}>{label}</span>
      <span className={`${P}row`}>
        <span className={`${P}num`} tabIndex={0} role="img" aria-label={`${text} ${unit}`}>
          {chars.map((ch, i) => {
            const fromRight = chars.length - 1 - i;
            return /\d/.test(ch) ? (
              <span key={fromRight} className={`${P}digit`} aria-hidden="true">
                <span className={`${P}strip`}
                  style={{ transform: `translateY(${-(Number(ch) + 1) * CELL}em)`, transitionDelay: `${Math.min(fromRight, 6) * 35}ms` }}>
                  {STRIP.map((d, k) => <span key={k} className={`${P}cell`}>{d}</span>)}
                </span>
              </span>
            ) : (
              <span key={fromRight} className={`${P}sep`} aria-hidden="true">{ch}</span>
            );
          })}
        </span>
        <span className={`${P}unit`} aria-hidden="true">{unit}</span>
      </span>
      <span className={`${P}bar`} aria-hidden="true" />
      <span className={`${P}sr`} aria-live="polite">{live}</span>
    </div>
  );
}
