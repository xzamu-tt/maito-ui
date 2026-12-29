// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./BasketChart.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const s = {
  root: "maito-basket-chart-root",
  chart: "maito-basket-chart-chart",
  base: "maito-basket-chart-base",
  col: "maito-basket-chart-col",
  bar: "maito-basket-chart-bar",
  lift: "maito-basket-chart-lift",
  slab: "maito-basket-chart-slab",
  top: "maito-basket-chart-top",
  mid: "maito-basket-chart-mid",
  low: "maito-basket-chart-low",
  aurora: "maito-basket-chart-aurora",
  inner: "maito-basket-chart-inner",
  stop: "maito-basket-chart-stop-",
  tip: "maito-basket-chart-tip",
  on: "maito-basket-chart-on",
  num: "maito-basket-chart-num",
  sr: "maito-basket-chart-sr",
};

export type BasketPeriod = "week" | "month";
export type BasketSeries = { id: string; name: string };
export type BasketBar = { label: string; values: number[] };
export type BasketData = Record<BasketPeriod, BasketBar[]>;

export type BasketChartProps = {
  /** Daily bars for a week or weekly bars for a month. */
  period?: BasketPeriod;
  /** Orders added to the latest bar, one at a time to its smallest segment. */
  extra?: number;
  series?: BasketSeries[];
  data?: BasketData;
  ariaLabel?: string;
  className?: string;
};

export const DEFAULT_SERIES: BasketSeries[] = [
  { id: "store", name: "Store" },
  { id: "web", name: "Web" },
  { id: "app", name: "App" },
];

/* deterministic sample values, no randomness */
const sample = (n: number, lo: number, hi: number, seed: number) =>
  Array.from({ length: n }, (_, i) => lo + Math.round((Math.sin(i * 2.3 + seed) * 0.5 + 0.5) * (hi - lo)));
const build = (labels: string[], k: number): BasketBar[] => {
  const cols = [sample(labels.length, 3, 8, 1), sample(labels.length, 2, 7, 4), sample(labels.length, 1, 5, 2)];
  return labels.map((label, i) => ({ label, values: cols.map(c => c[i] * k) }));
};
export const DEFAULT_DATA: BasketData = {
  week: build(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], 1),
  month: build(["Week 1", "Week 2", "Week 3", "Week 4"], 6),
};

/* chart geometry, in the 360 x 220 viewBox */
const VB_W = 360, VB_H = 220;
const TOP = 64, BOT = 204, X0 = 16, X1 = 344, W = 30, TALL = 260, LIFT = 4;

const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
const addExtra = (bars: BasketBar[], extra: number): BasketBar[] => {
  if (extra <= 0 || bars.length === 0) return bars;
  const out = bars.map(b => ({ ...b, values: [...b.values] }));
  const v = out[out.length - 1].values;
  for (let n = 0; n < extra; n++) v[v.indexOf(Math.min(...v))] += 1;
  return out;
};

export function BasketChart({
  period = "week",
  extra = 0,
  series = DEFAULT_SERIES,
  data = DEFAULT_DATA,
  ariaLabel = "Orders chart",
  className = "",
}: BasketChartProps) {
  const bars = addExtra(data[period], Math.max(0, Math.round(extra)));
  const n = bars.length;
  const totals = bars.map(b => sum(b.values));
  const k = (BOT - TOP) / Math.max(1, ...totals);
  const slot = (X1 - X0) / Math.max(1, n);
  const count = Math.max(data.week.length, data.month.length, n);

  const [active, setActive] = useState(-1);
  const [seen, setSeen] = useState(0);
  const select = (i: number) => { setActive(i); if (i >= 0) setSeen(i); };
  useEffect(() => setActive(-1), [period]);
  const on = active >= 0 && active < n;
  const shown = bars[Math.min(seen, n - 1)];
  const target = shown ? sum(shown.values) : 0;

  /* the value rolls from the number on screen to the new one, then the loop stops */
  const [num, setNum] = useState(target);
  const numRef = useRef(target);
  const wasOn = useRef(false);
  useEffect(() => {
    const from = numRef.current;
    const jump = !wasOn.current || !on || matchMedia("(prefers-reduced-motion: reduce)").matches;
    wasOn.current = on;
    if (jump || from === target) { numRef.current = target; setNum(target); return; }
    let raf = 0, t0 = 0;
    const step = (t: number) => {
      t0 ||= t;
      const p = Math.min(1, (t - t0) / 200);
      numRef.current = from + (target - from) * (1 - (1 - p) ** 3);
      setNum(Math.round(numRef.current));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, on]);

  /* the tooltip glides from bar to bar; it does not glide in from its last place */
  const chartRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const tipOn = useRef(false);
  useLayoutEffect(() => {
    const tip = tipRef.current, chart = chartRef.current;
    if (!tip || !chart || !on) { tipOn.current = false; return; }
    const z = chart.clientWidth / VB_W;
    const half = tip.offsetWidth / 2;
    const x = Math.min(Math.max((X0 + slot * (active + 0.5)) * z, half + 2), chart.clientWidth - half - 2);
    /* under a finger the pill stays above the tallest bar, where the thumb does not cover it */
    const y = (touch.current ? TOP - 20 : BOT - totals[active] * k - LIFT - 8) * z;
    if (!tipOn.current) { tip.style.transition = "none"; }
    tip.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
    if (!tipOn.current) { void tip.offsetWidth; tip.style.transition = ""; }
    tipOn.current = true;
  });

  /* one surface picks the nearest bar, so a finger can slide across them */
  const touch = useRef(false);
  const press = useRef<{ x: number; prev: number } | null>(null);
  const barAt = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.max(0, Math.min(n - 1, Math.floor((((e.clientX - r.left) / r.width) * VB_W - X0) / slot)));
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    touch.current = e.pointerType !== "mouse";
    press.current = { x: e.clientX, prev: on ? active : -1 };
    select(barAt(e));
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    touch.current = e.pointerType !== "mouse";
    select(barAt(e));
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    press.current = null;
    if (p && touch.current && p.prev === barAt(e) && Math.abs(e.clientX - p.x) < 10) select(-1);
  };
  useEffect(() => {
    if (!on) return;
    const out = (e: globalThis.PointerEvent) => { if (!chartRef.current?.contains(e.target as Node)) setActive(-1); };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, [on]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") select(active < 0 ? 0 : Math.min(n - 1, active + 1));
    else if (e.key === "ArrowLeft") select(active < 0 ? n - 1 : Math.max(0, active - 1));
    else if (e.key === "Escape") select(-1);
    else return;
    e.preventDefault();
  };

  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const clipId = "maito-basket-chart-clip-" + uid;
  const gradId = "maito-basket-chart-grad-" + uid;
  const rise = (h: number, i: number) => ({ transform: `translateY(${BOT - h}px)`, transitionDelay: `${i * 30}ms` });

  return (
    <div className={`${s.root}${className ? " " + className : ""}`}>
      <div
        className={s.chart}
        ref={chartRef}
        tabIndex={0}
        role="img"
        aria-label={ariaLabel}
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={() => select(press.current?.prev ?? -1)}
        onPointerLeave={e => { if (e.pointerType === "mouse") select(-1); }}
        onBlur={() => select(-1)}
        onFocus={e => { if (e.currentTarget.matches(":focus-visible")) select(n - 1); }}
      >
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} aria-hidden="true">
          <defs>
            <clipPath id={clipId}><rect x={-W / 2} y={BOT - TALL} width={W} height={TALL} rx={6} /></clipPath>
            <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1={0} y1={BOT - TOP + 8} x2={0} y2={0}>
              <stop offset="0" className={s.stop + "0"} />
              <stop offset=".3" className={s.stop + "1"} />
              <stop offset=".72" className={s.stop + "2"} />
              <stop offset="1" className={s.stop + "3"} />
            </linearGradient>
          </defs>
          <line className={s.base} x1={X0} x2={X1} y1={BOT + 0.5} y2={BOT + 0.5} />
          {Array.from({ length: count }, (_, i) => {
            const v = i < n ? bars[i].values : [];
            const h0 = (v[0] ?? 0) * k, h1 = h0 + (v[1] ?? 0) * k, h2 = i < n ? totals[i] * k : 0;
            const x = X0 + slot * (Math.min(i, n - 1) + 0.5);
            return (
              <g key={i} className={s.col} style={{ transform: `translateX(${x}px)`, transitionDelay: `${i * 30}ms` }}>
                <g className={`${s.bar}${active === i ? " " + s.lift : ""}`}>
                  <g clipPath={`url(#${clipId})`}>
                    <rect className={`${s.slab} ${s.top}`} x={-W / 2} y={0} width={W} height={TALL} rx={W / 2} style={rise(h2, i)} />
                    <rect className={`${s.slab} ${s.aurora}`} x={-W / 2} y={0} width={W} height={TALL} rx={W / 2} fill={`url(#${gradId})`} style={rise(h2, i)} />
                    <g className={s.inner}>
                      <rect className={`${s.slab} ${s.mid}`} x={-W / 2} y={0} width={W} height={TALL} rx={W / 2} style={rise(h1, i)} />
                      <rect className={`${s.slab} ${s.low}`} x={-W / 2} y={0} width={W} height={TALL} rx={W / 2} style={rise(h0, i)} />
                    </g>
                  </g>
                </g>
              </g>
            );
          })}
        </svg>
        <div ref={tipRef} className={`${s.tip}${on ? " " + s.on : ""}`} aria-hidden="true">
          {shown?.label}
          <span className={s.num}>{num}</span>
        </div>
      </div>
      <div className={s.sr} aria-live="polite">
        {on ? `${bars[active].label}: ` + series.map((c, j) => `${c.name} ${bars[active].values[j] ?? 0}`).join(", ") : ""}
      </div>
    </div>
  );
}
