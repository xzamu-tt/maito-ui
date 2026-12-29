// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import "./TrainTrackChart.css";
import "../../tokens.css";

const P = "maito-train-track-chart-";

/* simulated data */
export type TrainTrackValues = { month: number[]; year: number[] };
export const DEFAULT_CATEGORIES = ["Food", "Home", "Travel", "Fun"];
export const DEFAULT_VALUES: TrainTrackValues = {
  month: [420, 860, 310, 190],
  year: [5240, 10320, 4180, 2930],
};

/* track geometry: an oval sampled by arc length */
const CX = 180, CY = 120, RX = 156, RY = 96, M = 960;
const TABLE = (() => {
  const raw: [number, number][] = [];
  const N = 4000;
  for (let i = 0; i <= N; i++) {
    const th = -Math.PI / 2 + (i / N) * Math.PI * 2;
    raw.push([CX + RX * Math.cos(th), CY + RY * Math.sin(th)]);
  }
  const acc = [0];
  for (let i = 1; i <= N; i++) acc.push(acc[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const L = acc[N];
  const pts: [number, number][] = [];
  let j = 0;
  for (let k = 0; k <= M; k++) {
    const s = (k / M) * L;
    while (j < N - 1 && acc[j + 1] < s) j++;
    const t = (s - acc[j]) / (acc[j + 1] - acc[j] || 1);
    pts.push([raw[j][0] + (raw[j + 1][0] - raw[j][0]) * t, raw[j][1] + (raw[j + 1][1] - raw[j][1]) * t]);
  }
  return { pts, L };
})();
const wrap = (f: number) => ((f % 1) + 1) % 1;
const at = (f: number): [number, number] => {
  const x = wrap(f) * M, i = Math.floor(x), t = x - i;
  const a = TABLE.pts[i], b = TABLE.pts[Math.min(i + 1, M)];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
};
const segment = (a: number, b: number) => {
  const steps = Math.max(2, Math.ceil((b - a) * M));
  let d = "";
  for (let k = 0; k <= steps; k++) {
    const p = at(a + (b - a) * (k / steps));
    d += (k ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1);
  }
  return d;
};
const GAP = 28 / TABLE.L;
const WIND = 12 / TABLE.L;
const STIFF = 110, DAMP = 15;

const bounds = (vals: number[]) => {
  const t = vals.reduce((a, b) => a + b, 0);
  let acc = 0;
  return vals.map((v) => { const a = acc; acc += v / t; return [a, acc] as [number, number]; });
};
const center = (vals: number[], i: number) => { const [a, b] = bounds(vals)[i]; return (a + b) / 2; };
const easeSoft = (t: number) => 1 - Math.pow(1 - t, 4);
const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

export interface TrainTrackChartProps {
  /** Which period of data to show. */
  period?: "month" | "year";
  /** Index of the selected category, starting at 0. */
  selected?: number;
  /** Category names, one per segment. */
  categories?: string[];
  /** Amounts per category for each period, in the same order as categories. */
  values?: TrainTrackValues;
}

type Frame = { values: number[]; pos: number; shown: number };

export function TrainTrackChart({ period = "month", selected = 0, categories: CATS = DEFAULT_CATEGORIES, values = DEFAULT_VALUES }: TrainTrackChartProps) {
  const gid = P + useId().replace(/[^a-zA-Z0-9_-]/g, "") + "-aurora";
  const n = CATS.length;
  const clampSel = (i: number) => ((Math.round(i) % n) + n) % n;
  const [sel, setSel] = useState(clampSel(selected));
  const [frame, setFrame] = useState<Frame>(() => {
    const v = values[period], s = clampSel(selected);
    return { values: v, pos: center(v, s), shown: v[s] };
  });

  const hitRefs = useRef<(SVGPathElement | null)[]>([]);
  const anim = useRef({
    values: frame.values, data: null as null | { from: number[]; to: number[]; t0: number },
    pos: frame.pos, v: 0, lap: 0, windTo: 0, windUntil: 0,
    shownFrom: frame.shown, shown: frame.shown, shownT0: -1e9,
    sel, period, selected, raf: 0, last: 0, reduced: false,
  });

  const kick = () => { const a = anim.current; if (!a.raf) a.raf = requestAnimationFrame(tick); };
  const tick = (now: number) => {
    const a = anim.current;
    a.raf = 0;
    const dt = a.last ? Math.min(0.032, (now - a.last) / 1000) : 0.016;
    a.last = now;
    let more = false;
    if (a.data) {
      const t = Math.min(1, (now - a.data.t0) / 700), e = easeSoft(t), d = a.data;
      a.values = d.from.map((v, i) => v + (d.to[i] - v) * e);
      if (t < 1) more = true; else a.data = null;
    }
    const tc = Math.min(1, (now - a.shownT0) / 700);
    a.shown = a.shownFrom + (a.values[a.sel] - a.shownFrom) * easeSoft(tc);
    if (tc < 1) more = true;
    /* the bead is a spring: it winds back, rides, overshoots and rests */
    const goal = a.lap + center(a.values, a.sel);
    const winding = now < a.windUntil;
    if (a.reduced) { a.pos = goal; a.v = 0; }
    else {
      const lead = winding ? a.windTo : goal, h = dt / 2;
      for (let k = 0; k < 2; k++) { a.v += (STIFF * (lead - a.pos) - DAMP * a.v) * h; a.pos += a.v * h; }
      if (winding || Math.abs(a.v) > 0.0004 || Math.abs(goal - a.pos) > 0.0002) more = true;
      else { a.pos = goal; a.v = 0; }
    }
    setFrame({ values: a.values, pos: a.pos, shown: a.shown });
    if (more) kick(); else a.last = 0;
  };

  const choose = (i: number, dir = 0) => {
    const next = clampSel(i);
    const a = anim.current;
    if (next === a.sel) return;
    a.sel = next;
    setSel(next);
    const c = center(a.values, next);
    let d = wrap(c - a.pos);
    if (dir < 0 || (dir === 0 && d > 0.5)) d -= 1;
    a.lap = Math.round(a.pos + d - c);
    const now = performance.now();
    a.windTo = a.pos - Math.sign(d) * WIND;
    a.windUntil = a.reduced ? 0 : now + 110;
    a.shownFrom = a.shown;
    a.shownT0 = a.reduced ? -1e9 : now;
    kick();
  };

  useEffect(() => {
    const a = anim.current;
    a.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => { cancelAnimationFrame(a.raf); a.raf = 0; a.last = 0; };
  }, []);

  /* props drive the same actions */
  useEffect(() => {
    const a = anim.current;
    if (a.period !== period) {
      a.period = period;
      const to = values[period].slice();
      if (a.reduced) { a.values = to; a.data = null; }
      else a.data = { from: a.values.slice(), to, t0: performance.now() };
      a.shownFrom = a.shown;
      a.shownT0 = a.reduced ? -1e9 : performance.now();
      kick();
    }
    if (a.selected !== selected) {
      a.selected = selected;
      const nx = clampSel(selected);
      choose(nx, nx < a.sel ? -1 : 1);
    }
  }, [period, selected]);

  /* one tap target: the nearest piece of the track wins, and the open middle steps forward */
  const onTap = (e: MouseEvent<SVGSVGElement>) => {
    const own = hitRefs.current.indexOf(e.target as SVGPathElement);
    if (e.detail === 0 && own >= 0) return choose(own); // assistive tech activates a piece without a point
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 360, y = ((e.clientY - r.top) / r.height) * 240;
    let best = 0, near = Infinity;
    TABLE.pts.forEach(([px, py], k) => { const d = Math.hypot(px - x, py - y); if (d < near) { near = d; best = k; } });
    if (near <= 34) {
      const i = bounds(anim.current.values).findIndex(([, b]) => best / M <= b);
      choose(i < 0 ? n - 1 : i);
    } else if (((x - CX) / RX) ** 2 + ((y - CY) / RY) ** 2 < 1) choose(anim.current.sel + 1, 1);
  };

  const onKey = (e: KeyboardEvent) => {
    const s = anim.current.sel;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") choose(s + 1, 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") choose(s - 1, -1);
    else if (e.key === "Home") choose(0, -1);
    else if (e.key === "End") choose(n - 1, 1);
    else return;
    e.preventDefault();
    hitRefs.current[anim.current.sel]?.focus();
  };

  const vals = frame.values;
  const total = vals.reduce((a, b) => a + b, 0);
  const lim = bounds(vals);
  const bead = at(frame.pos);

  return (
    <div className={P + "root"}>
      <svg className={P + "track"} viewBox="0 0 360 240" role="radiogroup" aria-label="Spending by category" onKeyDown={onKey} onClick={onTap}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" className={P + "stop-a"} />
            <stop offset=".3" className={P + "stop-b"} />
            <stop offset=".68" className={P + "stop-c"} />
            <stop offset="1" className={P + "stop-d"} />
          </linearGradient>
        </defs>
        {CATS.map((name, i) => {
          const [a, b] = lim[i];
          const d = segment(a + GAP / 2, b - GAP / 2);
          return (
            <g key={name} className={P + "piece" + (i === sel ? " " + P + "sel" : "")}>
              <path
                ref={(el) => { hitRefs.current[i] = el; }}
                d={d}
                className={P + "hit"}
                role="radio"
                tabIndex={i === sel ? 0 : -1}
                aria-checked={i === sel}
                aria-label={`${name}: ${money(vals[i])}, ${Math.round((vals[i] / total) * 100)}%`}
              />
              <g className={P + "body"} aria-hidden="true">
                <path d={d} className={P + "ring"} />
                <path d={d} className={P + "gapfill"} />
                <path d={d} className={P + "rail"} />
                <path d={d} className={P + "aurora"} stroke={`url(#${gid})`} />
              </g>
            </g>
          );
        })}
        <circle className={P + "bead"} r="9" transform={`translate(${bead[0].toFixed(2)} ${bead[1].toFixed(2)})`} aria-hidden="true" />
      </svg>
      <div className={P + "readout"} aria-hidden="true">
        <span className={P + "name"}>{CATS[sel]}</span>
        <span className={P + "number"}>{money(frame.shown)}</span>
      </div>
    </div>
  );
}
