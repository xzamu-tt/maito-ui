// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import "./PeekPeriodSwitcher.css";
import "../../tokens.css";

export type PeekPeriod = "1D" | "1W" | "1M" | "3M" | "1Y";

export type PeekPeriodSwitcherProps = {
  /** Selected period. */
  period?: PeekPeriod;
  /** Called when a period is picked. */
  onPeriodChange?: (period: PeekPeriod) => void;
  className?: string;
};

type PeriodDef = { id: PeekPeriod; hours: number; name: string };

const PERIODS: PeriodDef[] = [
  { id: "1D", hours: 24, name: "One day" },
  { id: "1W", hours: 168, name: "One week" },
  { id: "1M", hours: 720, name: "One month" },
  { id: "3M", hours: 2160, name: "Three months" },
  { id: "1Y", hours: 8760, name: "One year" },
];
const HOURS = 8760;
const END = 24860;
const POINTS = 22;

/* ---------- Sample data: a fixed seeded walk, so every render is the same ---------- */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BASE: number[] = (() => {
  const rand = rng(23);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
  const anchors: [number, number][] = [
    [8760, END / 1.19], [2160, END / 1.048], [720, END / 1.11],
    [168, END / 0.982], [24, END / 1.011], [0, END],
  ];
  const out = new Array<number>(HOURS + 1);
  for (let a = 0; a < anchors.length - 1; a++) {
    const [hFrom, vFrom] = anchors[a];
    const [hTo, vTo] = anchors[a + 1];
    const from = HOURS - hFrom, m = hFrom - hTo;
    const walk = [0];
    for (let k = 1; k <= m; k++) walk.push(walk[k - 1] + 0.0012 * gauss());
    for (let k = 0; k <= m; k++) {
      const line = vFrom + (vTo - vFrom) * (k / m);
      out[from + k] = line * (1 + walk[k] - (k / m) * walk[m]);
    }
  }
  return out;
})();

/* One sparkline per period, in a 44 x 14 box. */
const SPARKS = PERIODS.map((p) => {
  const s = Array.from({ length: POINTS }, (_, k) => BASE[HOURS - p.hours + Math.round((k * p.hours) / (POINTS - 1))]);
  const min = Math.min(...s), max = Math.max(...s), span = max - min || 1;
  const pts = s.map((v, k) => [3 + (k / (POINTS - 1)) * 36, 3 + (1 - (v - min) / span) * 8]);
  const pct = Math.abs((s[POINTS - 1] / s[0] - 1) * 100).toFixed(1);
  return {
    d: pts.map((q, k) => (k ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1)).join(""),
    end: pts[POINTS - 1],
    spoken: `${p.name}, ${pct === "0.0" ? "no change" : (s[POINTS - 1] > s[0] ? "up " : "down ") + pct + " percent"}`,
  };
});

const indexOf = (period: PeekPeriod) => Math.max(0, PERIODS.findIndex((p) => p.id === period));
const STIFFNESS = 220, DAMPING = 20;

export function PeekPeriodSwitcher({ period = "1M", onPeriodChange, className }: PeekPeriodSwitcherProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [active, setActive] = useState(() => indexOf(period));
  const [first] = useState(active);

  const thumbRef = useRef<HTMLElement>(null);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);

  /* ---------- Thumb spring: position in pill widths, so no measuring ---------- */
  const sim = useRef({ x: first, v: 0, to: first, goal: first, wait: 0, raf: 0, last: 0 });
  function paint() {
    const s = sim.current, el = thumbRef.current;
    if (!el) return;
    const stretch = Math.min(Math.abs(s.v) * 0.02, 0.16);
    el.style.transform = `translateX(${(s.x * 100).toFixed(2)}%) scale(${(1 + stretch).toFixed(3)}, ${(1 - stretch * 0.35).toFixed(3)})`;
  }
  function tick(t: number) {
    const s = sim.current;
    const dt = s.last ? Math.min((t - s.last) / 1000, 1 / 30) : 1 / 60;
    s.last = t;
    if (s.wait > 0) {
      s.wait -= dt;
      if (s.wait <= 0) s.to = s.goal;
    }
    s.v += (-STIFFNESS * (s.x - s.to) - DAMPING * s.v) * dt;
    s.x += s.v * dt;
    if (s.wait <= 0 && Math.abs(s.v) < 0.005 && Math.abs(s.x - s.to) < 0.0005) {
      s.x = s.to;
      s.v = 0;
      s.raf = 0;
      paint();
      return;
    }
    paint();
    s.raf = requestAnimationFrame(tick);
  }
  function go(i: number) {
    const s = sim.current;
    s.goal = i;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(s.raf);
      Object.assign(s, { x: i, v: 0, to: i, wait: 0, raf: 0 });
      paint();
      return;
    }
    if (s.raf) {
      /* Mid-flight: keep position and velocity, only the target changes. */
      s.to = i;
      s.wait = 0;
      return;
    }
    /* From rest: a short counter-move first, then the spring to the target. */
    s.to = s.x - Math.sign(i - s.x) * 0.1;
    s.wait = 0.09;
    s.last = 0;
    s.raf = requestAnimationFrame(tick);
  }

  const shown = useRef(active);
  useEffect(() => {
    if (shown.current === active) return;
    shown.current = active;
    go(active);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  /* ---------- Period prop -> state ---------- */
  const lastPeriod = useRef(period);
  useEffect(() => {
    if (lastPeriod.current === period) return;
    lastPeriod.current = period;
    setActive(indexOf(period));
  }, [period]);

  function pick(i: number) {
    if (i === active) return;
    setActive(i);
    onPeriodChange?.(PERIODS[i].id);
  }
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const last = PERIODS.length - 1;
    const n = ({ ArrowRight: active + 1, ArrowDown: active + 1, ArrowLeft: active - 1, ArrowUp: active - 1, Home: 0, End: last } as Record<string, number>)[e.key];
    if (n === undefined) return;
    e.preventDefault();
    const to = Math.min(last, Math.max(0, n));
    pillRefs.current[to]?.focus();
    pick(to);
  }

  return (
    <div className={["maito-peek-period-switcher-root", className ?? ""].filter(Boolean).join(" ")}>
      <div className="maito-peek-period-switcher-track" role="radiogroup" aria-label="Period" onKeyDown={onKey}>
        <i className="maito-peek-period-switcher-thumb" ref={thumbRef} style={{ transform: `translateX(${first * 100}%)` }} aria-hidden="true" />
        {PERIODS.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => {
              pillRefs.current[i] = el;
            }}
            className={"maito-peek-period-switcher-pill" + (i === active ? " maito-peek-period-switcher-on" : "")}
            type="button"
            role="radio"
            aria-checked={i === active}
            aria-label={SPARKS[i].spoken}
            tabIndex={i === active ? 0 : -1}
            onClick={() => pick(i)}
          >
            <span className="maito-peek-period-switcher-face">
              <svg className="maito-peek-period-switcher-spark" viewBox="0 0 44 14" aria-hidden="true">
                <linearGradient id={`${uid}a${i}`} gradientUnits="userSpaceOnUse" x1="3" y1="0" x2="41" y2="0">
                  <stop className="maito-peek-period-switcher-stop-a" offset="0" />
                  <stop className="maito-peek-period-switcher-stop-b" offset=".5" />
                  <stop className="maito-peek-period-switcher-stop-c" offset="1" />
                </linearGradient>
                <clipPath id={`${uid}c${i}`}>
                  <rect className="maito-peek-period-switcher-reveal" x={0} y={0} width={44} height={14} />
                </clipPath>
                <path className="maito-peek-period-switcher-rest" d={SPARKS[i].d} />
                <g className="maito-peek-period-switcher-lit">
                  <path clipPath={`url(#${uid}c${i})`} stroke={`url(#${uid}a${i})`} d={SPARKS[i].d} />
                  <circle className="maito-peek-period-switcher-dot" cx={SPARKS[i].end[0].toFixed(1)} cy={SPARKS[i].end[1].toFixed(1)} r={2} />
                </g>
              </svg>
              <span className="maito-peek-period-switcher-lbl">{p.id}</span>
            </span>
          </button>
        ))}
      </div>
      <span className="maito-peek-period-switcher-status" role="status" aria-live="polite">
        {SPARKS[active].spoken}
      </span>
    </div>
  );
}
