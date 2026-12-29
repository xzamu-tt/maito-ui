// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./HandleGaugeCalendar.css";
import "../../tokens.css";

const P = "maito-handle-gauge-calendar-";

export type HandleGaugeCalendarProps = {
  /** Small drawers, or large ones. */
  size?: "compact" | "large";
  /** How many things shipped today. */
  today?: number;
  /** Word after the day's count. */
  label?: string;
  className?: string;
};

const WEEKS = 20;
const DAY = 86400000;
/* a fixed day for the first render, so server and browser agree; the real day loads after mount */
const FIRST_DAY = 1796601600000; // 2026-12-07 UTC
const LONG = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
const SHORT = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const weekday = (t: number) => (((Math.floor(t / DAY) + 4) % 7) + 7) % 7;

type Day = { i: number; t: number; future: boolean; v: number };

/* simulated activity for the last 20 weeks, ending on `today` */
const makeDays = (today: number, todayCount: number) => {
  const start = today - ((WEEKS - 1) * 7 + weekday(today)) * DAY;
  let seed = 11, streak = 0;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const days: Day[] = [];
  for (let i = 0; i < WEEKS * 7; i++) {
    const t = start + i * DAY, future = t > today, wd = i % 7;
    if (rnd() < 0.08) streak = 4 + Math.floor(rnd() * 6);
    let v = 0;
    if (!future) {
      const base = wd === 0 || wd === 6 ? 0.25 : 1;
      v = rnd() < 0.2 * (2 - base) ? 0 : Math.round(rnd() * 5 * base + (streak > 0 ? 4 + rnd() * 5 : 0));
      if (streak > 0) streak--;
    }
    days.push({ i, t, future, v: t === today ? Math.max(0, Math.min(99, Math.round(todayCount) || 0)) : v });
  }
  return days;
};

export function HandleGaugeCalendar({ size = "compact", today = 4, label = "Shipped", className }: HandleGaugeCalendarProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [day, setDay] = useState(FIRST_DAY);
  const [picked, setPicked] = useState<number | null>(null);
  const days = useMemo(() => makeDays(day, today), [day, today]);
  const last = (WEEKS - 1) * 7 + weekday(day);
  const sel = Math.min(picked ?? last, last);
  const max = Math.max(1, ...days.map((d) => d.v));
  const cur = days[sel];
  const unit = label.toLowerCase();

  useEffect(() => {
    const now = new Date();
    setDay(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  }, []);

  /* selection follows the keyboard focus */
  const refocus = useRef(false);
  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    gridRef.current?.querySelector<HTMLElement>(`[data-i="${sel}"]`)?.focus();
  }, [sel]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    let t = sel;
    if (e.key === "ArrowUp") t = sel - 1;
    else if (e.key === "ArrowDown") t = sel + 1;
    else if (e.key === "ArrowLeft") t = sel - 7;
    else if (e.key === "ArrowRight") t = sel + 7;
    else if (e.key === "Home") t = 0;
    else if (e.key === "End") t = last;
    else return;
    e.preventDefault();
    if (t < 0 || t > last || t === sel) return;
    refocus.current = true;
    setPicked(t);
  };

  /* one surface picks the nearest day, so a finger never has to hit a tiny drawer */
  const down = useRef<{ x: number; y: number; on: boolean } | null>(null);
  const pick = (x: number, y: number) => {
    const r = gridRef.current!.getBoundingClientRect();
    const at = (p: number, n: number) => Math.max(0, Math.min(n - 1, Math.floor(p * n)));
    setPicked(Math.min(last, at((x - r.left) / r.width, WEEKS) * 7 + at((y - r.top) / r.height, 7)));
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = down.current;
    if (!d) return;
    if (!d.on) {
      const dx = Math.abs(e.clientX - d.x), dy = Math.abs(e.clientY - d.y);
      if (Math.max(dx, dy) < 6 || (e.pointerType !== "mouse" && dx < dy)) return;
      d.on = true;
    }
    pick(e.clientX, e.clientY);
  };
  const release = () => {
    down.current = null;
  };
  const stepDay = (by: number) => setPicked(Math.max(0, Math.min(last, sel + by)));

  return (
    <div className={`${P}root ${P}${size === "large" ? "large" : "compact"}${className ? ` ${className}` : ""}`}>
      <div
        ref={gridRef}
        className={`${P}grid`}
        role="grid"
        aria-label="Daily activity, 20 weeks"
        onKeyDown={onKey}
        onPointerDown={(e) => {
          down.current = { x: e.clientX, y: e.clientY, on: false };
          if (e.pointerType !== "mouse") e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={onMove}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={release}
        onClick={(e) => {
          if (e.detail) pick(e.clientX, e.clientY);
        }}
      >
        {DIGITS.slice(0, 7).map((row) => (
          <div key={row} role="row" className={`${P}row`}>
            {days
              .filter((d) => d.i % 7 === row)
              .map((d) => {
                if (d.future)
                  return (
                    <div key={d.i} role="gridcell" aria-hidden="true" className={`${P}cell ${P}empty`}>
                      <div className={`${P}hole`} />
                    </div>
                  );
                const dc = Math.floor(d.i / 7) - Math.floor(sel / 7), dr = (d.i % 7) - (sel % 7);
                const near = d.i !== sel && Math.abs(dc) <= 1 && Math.abs(dr) <= 1;
                const style = {
                  "--hgc-pull": d.v === 0 ? 0 : Math.min(4, Math.ceil((d.v / max) * 4)) / 4,
                  ...(near ? { "--hgc-nx": Math.sign(dc), "--hgc-ny": Math.sign(dr), "--hgc-nd": `${dc && dr ? 60 : 30}ms` } : null),
                } as CSSProperties;
                return (
                  <div
                    key={d.i}
                    data-i={d.i}
                    role="gridcell"
                    tabIndex={d.i === sel ? 0 : -1}
                    aria-selected={d.i === sel}
                    aria-label={`${LONG.format(d.t)}, ${d.v} ${unit}`}
                    className={`${P}cell${d.i === sel ? ` ${P}selected` : ""}`}
                    style={style}
                  >
                    <div className={`${P}hole`} />
                    <div className={`${P}face`}>
                      <div className={`${P}handle`} />
                    </div>
                  </div>
                );
              })}
          </div>
        ))}
      </div>
      <div className={`${P}bar`}>
        <button type="button" className={`${P}step`} aria-label="Previous day" disabled={sel === 0} onClick={() => stepDay(-1)}>
          ‹
        </button>
        <div className={`${P}readout`} aria-hidden="true">
          <span>{SHORT.format(cur.t)}</span>
          <span className={`${P}value`}>
            <span className={`${P}num`}>
              {[Math.floor(cur.v / 10), cur.v % 10].map((n, k) => (
                <span key={k} className={`${P}digit${k === 0 ? ` ${P}tens` : ""}${k === 0 && n === 0 ? ` ${P}blank` : ""}`}>
                  <span className={`${P}reel`} style={{ transform: `translateY(${-n * 10}%)` }}>
                    {DIGITS.map((x) => (
                      <span key={x} className={`${P}n`}>
                        {x}
                      </span>
                    ))}
                  </span>
                </span>
              ))}
            </span>
            {unit}
          </span>
        </div>
        <button type="button" className={`${P}step`} aria-label="Next day" disabled={sel === last} onClick={() => stepDay(1)}>
          ›
        </button>
      </div>
      <div className={`${P}sr`} aria-live="polite">
        {`${LONG.format(cur.t)}, ${cur.v} ${unit}`}
      </div>
    </div>
  );
}
