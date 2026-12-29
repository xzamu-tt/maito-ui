// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./AnnotatedLineChart.css";
import "../../tokens.css";

export type AnnotatedLineChartRange = "week" | "month";
type Pt = [number, number];

/* simulated data with a fixed seed */
function series(n: number, seed: number) {
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: n }, (_, i) => 820 + 260 * Math.sin(i / 2.3) + 180 * rnd() + i * 6);
}
export const DEFAULT_DATA: Record<AnnotatedLineChartRange, number[]> = { week: series(7, 11), month: series(30, 29) };

const PAD = { t: 56, b: 28, x: 22 };
const fmt = (n: number) => new Intl.NumberFormat("en-US").format(Math.round(n));
const ago = (i: number, n: number) => (n - 1 - i === 0 ? "today" : `${n - 1 - i}d ago`);
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/* monotone cubic: the path and a sampler that share the same slopes */
function build(vals: number[], W: number, H: number) {
  const n = vals.length, lo = Math.min(...vals), span = Math.max(...vals) - lo || 1;
  const step = (W - PAD.x * 2) / (n - 1);
  const p: Pt[] = vals.map((v, i) => [PAD.x + i * step, PAD.t + (1 - (v - lo) / span) * (H - PAD.t - PAD.b)]);
  const d: number[] = [], m: number[] = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / step);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] > 0 ? 2 / (1 / d[i - 1] + 1 / d[i]) : 0;
  let path = `M${p[0][0]},${p[0][1]}`;
  const h = step / 3;
  for (let i = 0; i < n - 1; i++) {
    path += `C${p[i][0] + h},${p[i][1] + m[i] * h} ${p[i + 1][0] - h},${p[i + 1][1] - m[i + 1] * h} ${p[i + 1][0]},${p[i + 1][1]}`;
  }
  /* height of the curve at a fractional day */
  const yAt = (f: number) => {
    const g = clamp(f, 0, n - 1), i = Math.min(n - 2, Math.floor(g)), t = g - i, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * p[i][1] + (t3 - 2 * t2 + t) * step * m[i] + (-2 * t3 + 3 * t2) * p[i + 1][1] + (t3 - t2) * step * m[i + 1];
  };
  const vAt = (f: number) => {
    const g = clamp(f, 0, n - 1), i = Math.min(n - 2, Math.floor(g));
    return vals[i] + (vals[i + 1] - vals[i]) * (g - i);
  };
  return { n, W, step, p, path, yAt, vAt };
}

export function AnnotatedLineChart({
  range = "week",
  label = "Visits",
  data = DEFAULT_DATA,
}: {
  range?: AnnotatedLineChartRange;
  label?: string;
  /** Daily values per range, oldest first; the last one is today. */
  data?: Record<AnnotatedLineChartRange, number[]>;
}) {
  const vals = data[range === "month" ? "month" : "week"];
  const n = vals.length;
  const [size, setSize] = useState({ W: 0, H: 0 });
  const [cursor, setCursor] = useState<number | null>(null);
  const [live, setLive] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const drop = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLElement>(null);
  const when = useRef<HTMLSpanElement>(null);
  const sim = useRef({ x: 0, v: 0, raf: 0, on: false, tipW: 0, touch: false });

  const geo = size.W ? build(vals, size.W, size.H) : null;
  const geoRef = useRef(geo);
  geoRef.current = geo;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const read = () => setSize(s => (el.clientWidth === s.W && el.clientHeight === s.H ? s : { W: el.clientWidth, H: el.clientHeight }));
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* place the marker on the curve at pixel x; the value rolls with it */
  const place = (x: number, v: number) => {
    const g = geoRef.current, s = sim.current;
    if (!g || !dot.current || !drop.current || !tip.current || !num.current || !when.current) return;
    const f = (x - PAD.x) / g.step, y = g.yAt(f);
    const day = ago(clamp(Math.round(f), 0, g.n - 1), g.n);
    num.current.textContent = fmt(g.vAt(f));
    if (when.current.textContent !== day || !s.tipW) {
      when.current.textContent = day;
      s.tipW = tip.current.offsetWidth;
    }
    const half = s.tipW / 2 + 8;
    dot.current.style.transform = drop.current.style.transform = `translate3d(${x}px,${y}px,0)`;
    tip.current.style.transform = `translate3d(${clamp(x, half, g.W - half)}px,${s.touch ? PAD.t - 16 : y - 16}px,0) rotate(${clamp(-v * 0.012, -7, 7)}deg)`;
  };

  /* spring toward the hovered day; continues from the current position and speed */
  useLayoutEffect(() => {
    const s = sim.current, g = geoRef.current;
    cancelAnimationFrame(s.raf);
    if (cursor === null || !g) { s.on = false; return; }
    const to = g.p[Math.min(cursor, g.n - 1)][0];
    const still = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!s.on || still) { s.on = true; s.x = to; s.v = 0; place(to, 0); return; }
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      s.v += (260 * (to - s.x) - 21 * s.v) * dt;
      s.x += s.v * dt;
      if (Math.abs(to - s.x) < 0.2 && Math.abs(s.v) < 4) { s.x = to; s.v = 0; place(to, 0); return; }
      place(s.x, s.v);
      s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(s.raf);
  }, [cursor, size.W, size.H]);

  useEffect(() => { setCursor(null); }, [range]);

  /* a finger's marker stays after lifting, until a tap elsewhere */
  useEffect(() => {
    if (cursor === null) return;
    const out = (e: globalThis.PointerEvent) => { if (!root.current?.contains(e.target as Node)) setCursor(null); };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, [cursor]);

  const at = (e: PointerEvent<HTMLDivElement>) => {
    sim.current.touch = e.pointerType !== "mouse"; /* the pill rides the top edge, clear of the thumb */
    const r = e.currentTarget.getBoundingClientRect();
    const i = clamp(Math.round(((e.clientX - r.left - PAD.x) / (r.width - PAD.x * 2)) * (n - 1)), 0, n - 1);
    if (i !== cursor) setCursor(i);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    let i: number;
    if (e.key === "ArrowRight") i = cursor === null ? 0 : Math.min(n - 1, cursor + 1);
    else if (e.key === "ArrowLeft") i = cursor === null ? n - 1 : Math.max(0, cursor - 1);
    else if (e.key === "Home") i = 0;
    else if (e.key === "End") i = n - 1;
    else if (e.key === "Escape") { setCursor(null); return; }
    else return;
    e.preventDefault();
    setCursor(i);
    setLive(`${ago(i, n)}: ${fmt(vals[i])} ${label}`);
  };

  return (
    <div
      ref={root}
      className={"maito-annotated-line-chart" + (cursor !== null && geo ? " maito-annotated-line-chart-active" : "")}
      tabIndex={0}
      role="group"
      aria-roledescription="chart"
      aria-label={`${label} per day`}
      onPointerDown={at}
      onPointerMove={at}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setCursor(null); }}
      onPointerCancel={() => setCursor(null)}
      onBlur={() => setCursor(null)}
      onKeyDown={onKey}
    >
      <svg className="maito-annotated-line-chart-svg" viewBox={`0 0 ${size.W || 1} ${size.H || 1}`} aria-hidden="true">
        {geo && <path key={range} className="maito-annotated-line-chart-line" d={geo.path} />}
      </svg>
      <div ref={drop} className="maito-annotated-line-chart-mark" aria-hidden="true"><i className="maito-annotated-line-chart-drop" /></div>
      <div ref={dot} className="maito-annotated-line-chart-mark" aria-hidden="true"><i className="maito-annotated-line-chart-dot" /></div>
      <div ref={tip} className="maito-annotated-line-chart-mark" aria-hidden="true">
        <div className="maito-annotated-line-chart-tip">
          <b ref={num} className="maito-annotated-line-chart-num" />
          <span>{label}</span>
          <span ref={when} className="maito-annotated-line-chart-when" />
        </div>
      </div>
      <p className="maito-annotated-line-chart-sr" aria-live="polite">{live}</p>
    </div>
  );
}
