// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import "./RailLoop.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const s = {
  root: "maito-rail-loop-root",
  svg: "maito-rail-loop-svg",
  stage: "maito-rail-loop-stage",
  piece: "maito-rail-loop-piece",
  sel: "maito-rail-loop-sel",
  hit: "maito-rail-loop-hit",
  focus: "maito-rail-loop-focus",
  body: "maito-rail-loop-body",
  aurora: "maito-rail-loop-aurora",
  bead: "maito-rail-loop-bead",
  dot: "maito-rail-loop-dot",
  stopA: "maito-rail-loop-stop-a",
  stopB: "maito-rail-loop-stop-b",
  stopC: "maito-rail-loop-stop-c",
  readout: "maito-rail-loop-readout",
  number: "maito-rail-loop-number",
  label: "maito-rail-loop-label",
  sr: "maito-rail-loop-sr",
};

export type RailCategory = {
  name: string;
  /** One value per period, in the order of `periods`. */
  values: number[];
};
export type RailPeriod = { id: string; label: string };

export type RailLoopProps = {
  categories?: RailCategory[];
  periods?: RailPeriod[];
  /** Id of the active period. */
  period?: string;
  /** Index of the selected category, where the bead rests. */
  selected?: number;
  /** Text shown before the figure. */
  currency?: string;
  className?: string;
};

export const DEFAULT_CATEGORIES: RailCategory[] = [
  { name: "Food", values: [420, 5240] },
  { name: "Home", values: [860, 10320] },
  { name: "Travel", values: [310, 4180] },
  { name: "Leisure", values: [190, 2930] },
];
export const DEFAULT_PERIODS: RailPeriod[] = [
  { id: "month", label: "Month" },
  { id: "year", label: "Year" },
];

/* ── geometry: a ring, fractions of a lap start at the top and run clockwise ── */
const C = 120, R = 92, GAP = 0.04;
const point = (f: number): [number, number] => {
  const a = f * Math.PI * 2 - Math.PI / 2;
  return [C + R * Math.cos(a), C + R * Math.sin(a)];
};
const arc = (a: number, b: number) => {
  let from = a + GAP / 2, to = b - GAP / 2;
  if (to - from < 0.002) { const m = (a + b) / 2; from = m - 0.001; to = m + 0.001; }
  const p = point(from), q = point(to);
  return `M${p[0].toFixed(2)} ${p[1].toFixed(2)}A${R} ${R} 0 ${to - from > 0.5 ? 1 : 0} 1 ${q[0].toFixed(2)} ${q[1].toFixed(2)}`;
};
const beadAt = (f: number) => { const p = point(f); return `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)})`; };

const totalOf = (vals: number[]) => vals.reduce((a, b) => a + b, 0) || 1;
const limitsOf = (vals: number[]) => {
  const t = totalOf(vals);
  let acc = 0;
  return vals.map(v => { const a = acc; acc += v / t; return [a, acc] as [number, number]; });
};
const centerOf = (vals: number[], i: number) => { const l = limitsOf(vals)[i] ?? [0, 0]; return (l[0] + l[1]) / 2; };
const shortest = (d: number) => ((((d + 0.5) % 1) + 1) % 1) - 0.5;
const clampIndex = (i: number, n: number) => Math.max(0, Math.min(n - 1, Math.round(i) || 0));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

/* finger travel that moves the selection one segment */
const SWIPE = 44;

/* bead spring: slightly underdamped, so it overshoots once and rests */
const STIFF = 130, DAMP = 16, KICK = 0.3;

type Motion = {
  pos: number; vel: number; target: number; dest: number;
  data: { from: number[]; to: number[]; t0: number } | null;
  figFrom: number; figT0: number; figNow: number;
  raf: number; last: number; quiet: boolean;
};

export function RailLoop({
  categories = DEFAULT_CATEGORIES,
  periods = DEFAULT_PERIODS,
  period = "month",
  selected = 0,
  currency = "$",
  className,
}: RailLoopProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const n = categories.length;
  const pi = Math.max(0, periods.findIndex(p => p.id === period));
  const targets = categories.map(c => c.values[pi] ?? 0);
  const targetKey = targets.join("|");

  const [sel, setSel] = useState(() => clampIndex(selected, n));
  const [vals, setVals] = useState<number[]>(targets);
  const [fig, setFig] = useState(() => targets[clampIndex(selected, n)] ?? 0);
  const [beadStart] = useState(() => beadAt(centerOf(targets, clampIndex(selected, n))));

  const svgRef = useRef<SVGSVGElement>(null);
  const beadRef = useRef<SVGGElement>(null);
  const valsRef = useRef(vals);
  const selRef = useRef(sel);
  selRef.current = sel;
  const motion = useRef<Motion | null>(null);
  if (!motion.current) {
    const d = centerOf(vals, sel);
    motion.current = { pos: d, vel: 0, target: d, dest: d, data: null, figFrom: fig, figT0: -1e9, figNow: fig, raf: 0, last: 0, quiet: false };
  }
  const change = useRef<((c: { sel: boolean; data?: number[] }) => void) | null>(null);

  /* one loop for the bead, the pieces and the figure; it stops when all three rest */
  useEffect(() => {
    const A = motion.current!;
    A.quiet = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

    const frame = (now: number) => {
      A.raf = 0;
      const dt = A.last ? Math.min(0.034, (now - A.last) / 1000) : 1 / 60;
      let again = false;

      if (A.data) {
        const t = Math.min(1, (now - A.data.t0) / 700), e = easeInOut(t);
        const { from, to } = A.data;
        const next = to.map((v, i) => (from[i] ?? v) + (v - (from[i] ?? v)) * e);
        valsRef.current = next;
        setVals(next);
        if (t < 1) again = true; else A.data = null;
      }

      const vs = valsRef.current, i = selRef.current;
      const dest = centerOf(vs, i);
      A.target += dest - A.dest; /* the rest point drifts while the pieces resize */
      A.dest = dest;
      if (A.quiet) { A.pos = A.target; A.vel = 0; }
      else {
        for (let k = 0; k < 2; k++) {
          const h = dt / 2;
          A.vel += (-STIFF * (A.pos - A.target) - DAMP * A.vel) * h;
          A.pos += A.vel * h;
        }
        if (Math.abs(A.vel) < 0.002 && Math.abs(A.pos - A.target) < 0.0004) { A.pos = A.target; A.vel = 0; }
        else again = true;
      }
      beadRef.current?.setAttribute("transform", beadAt(A.pos));

      const tc = Math.min(1, (now - A.figT0) / 700);
      A.figNow = A.figFrom + ((vs[i] ?? 0) - A.figFrom) * easeOut(tc);
      setFig(A.figNow);
      if (tc < 1) again = true;

      A.last = again ? now : 0;
      if (again) kick();
    };
    const kick = () => { if (!A.raf) A.raf = requestAnimationFrame(frame); };

    change.current = ({ sel: selChanged, data }) => {
      const now = performance.now();
      if (data) {
        if (A.quiet) { valsRef.current = data; setVals(data); }
        else A.data = { from: valsRef.current.slice(), to: data, t0: now };
      }
      if (selChanged) {
        const dest = centerOf(valsRef.current, selRef.current);
        const delta = shortest(dest - A.pos);
        A.target = A.pos + delta;
        A.dest = dest;
        /* anticipation: a short push the wrong way before the run */
        if (!A.quiet) A.vel -= Math.sign(delta) * KICK * Math.min(1, Math.abs(delta) * 5);
      }
      A.figFrom = A.figNow;
      A.figT0 = A.quiet ? -1e9 : now;
      kick();
    };

    return () => {
      cancelAnimationFrame(A.raf);
      A.raf = 0;
      A.last = 0;
      change.current = null;
    };
  }, []);

  /* props are the source of truth for the selection */
  useEffect(() => { setSel(clampIndex(selected, n)); }, [selected, n]);

  /* a change of data or selection moves the pieces, the bead and the figure */
  const seen = useRef<{ sel: number; key: string } | null>(null);
  useEffect(() => {
    const prev = seen.current;
    seen.current = { sel, key: targetKey };
    if (!prev || !change.current) return;
    const dataChanged = prev.key !== targetKey, selChanged = prev.sel !== sel;
    if (dataChanged || selChanged) change.current({ sel: selChanged, data: dataChanged ? targets : undefined });
  }, [sel, targetKey]);

  const choose = (i: number) => {
    const next = ((i % n) + n) % n;
    if (next !== selRef.current) setSel(next);
    return next;
  };

  /* the whole square is the target: a tap picks by angle, the middle steps on, a sideways swipe runs the ring */
  const drag = useRef<{ x: number; y: number; from: number; on: boolean } | null>(null);
  const swiped = useRef(false);

  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    swiped.current = false;
    if (e.isPrimary && e.button === 0) drag.current = { x: e.clientX, y: e.clientY, from: selRef.current, on: false };
  };
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.on) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - d.y)) return;
      d.on = swiped.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    choose(d.from + Math.trunc(dx / SWIPE));
  };
  const onUp = () => { drag.current = null; };

  const onClick = (e: MouseEvent<SVGSVGElement>) => {
    if (swiped.current) { swiped.current = false; return; }
    /* assistive tech clicks a segment without a position */
    if (e.detail === 0) {
      const i = (e.target as Element).getAttribute("data-i");
      if (i !== null) choose(Number(i));
      return;
    }
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2, y = e.clientY - box.top - box.height / 2;
    if (Math.hypot(x, y) < box.width * 0.25) { choose(selRef.current + 1); return; }
    const f = (Math.atan2(y, x) / (Math.PI * 2) + 1.25) % 1;
    const hit = limitsOf(valsRef.current).findIndex(([a, b]) => f >= a && f < b);
    if (hit >= 0) choose(hit);
  };

  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    const i = selRef.current;
    let next: number;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = i + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = i - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else return;
    e.preventDefault();
    svgRef.current?.querySelectorAll<SVGElement>('[role="radio"]')[choose(next)]?.focus();
  };

  const fmt = (v: number) => currency + String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const pct = (i: number) => Math.round(((vals[i] ?? 0) / totalOf(vals)) * 100);
  const limits = limitsOf(vals);
  const cat = categories[sel] ?? categories[0];
  const gradId = `maito-rail-loop-${uid}-aurora`;

  return (
    <div className={[s.root, className].filter(Boolean).join(" ")}>
      <svg ref={svgRef} className={s.svg} viewBox="0 0 240 240" role="radiogroup" aria-label="Share by category" onKeyDown={onKey}
        onClick={onClick} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" className={s.stopA} />
            <stop offset=".55" className={s.stopB} />
            <stop offset="1" className={s.stopC} />
          </linearGradient>
        </defs>
        <g className={s.stage}>
          {categories.map((c, i) => {
            const d = arc(limits[i][0], limits[i][1]);
            const on = i === sel;
            return (
              <g key={c.name} className={[s.piece, on && s.sel].filter(Boolean).join(" ")}>
                <path
                  d={d}
                  className={s.hit}
                  role="radio"
                  aria-checked={on}
                  aria-label={`${c.name}: ${fmt(vals[i] ?? 0)}, ${pct(i)}%`}
                  tabIndex={on ? 0 : -1}
                  data-i={i}
                />
                <path d={d} className={s.focus} />
                <g className={s.body}>
                  <path d={d} />
                  <path d={d} className={s.aurora} stroke={`url(#${gradId})`} />
                </g>
              </g>
            );
          })}
          <g ref={beadRef} transform={beadStart} aria-hidden="true">
            <circle r={6} className={s.bead} />
            <circle r={2.25} className={s.dot} />
          </g>
        </g>
      </svg>
      <div className={s.readout} role="status">
        <span className={s.sr}>{cat ? `${cat.name}: ${fmt(vals[sel] ?? 0)}, ${pct(sel)}%` : ""}</span>
        <span className={s.number} aria-hidden="true">{fmt(fig)}</span>
        <span className={s.label} aria-hidden="true">{cat?.name} · {pct(sel)}%</span>
      </div>
    </div>
  );
}

export default RailLoop;
