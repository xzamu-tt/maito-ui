// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./IsoHeatmap.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const s = {
  root: "maito-iso-heatmap-root",
  stage: "maito-iso-heatmap-stage",
  svg: "maito-iso-heatmap-svg",
  col: "maito-iso-heatmap-col",
  lift: "maito-iso-heatmap-lift",
  cube: "maito-iso-heatmap-cube",
  base: "maito-iso-heatmap-base",
  act: "maito-iso-heatmap-act",
  fTop: "maito-iso-heatmap-f-top",
  fLeft: "maito-iso-heatmap-f-left",
  fRight: "maito-iso-heatmap-f-right",
  tip: "maito-iso-heatmap-tip",
  pill: "maito-iso-heatmap-pill",
  dot: "maito-iso-heatmap-dot",
  count: "maito-iso-heatmap-count",
  digits: "maito-iso-heatmap-digits",
  date: "maito-iso-heatmap-date",
  on: "maito-iso-heatmap-on",
  sr: "maito-iso-heatmap-sr",
};

export type IsoHeatmapProps = {
  /** How many weeks the field covers. */
  weeks?: number;
  /** Last day shown, as YYYY-MM-DD. Fixed by default so render is deterministic. */
  endDate?: string;
  /** Seed for the sample data. */
  seed?: number;
  /** Accessible name of the field. */
  ariaLabel?: string;
};

const DAYS = 7, MAX = 6, S = 12, C = (S * Math.sqrt(3)) / 2, H = S / 2, PAD = 14;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DIGITS = Array.from({ length: MAX + 1 }, (_, n) => n);

type Day = { x: number; y: number; time: number; level: number };

/* sample data from a seeded generator and a fixed end date: no Date.now, so server and client agree */
function makeDays(weeks: number, endDate: string, seed: number): Day[] {
  let r = (seed % 2147483646) + 1;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(endDate);
  const end = m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : Date.UTC(2026, 11, 7);
  const todayRow = (new Date(end).getUTCDay() + 6) % 7;
  const start = end - (todayRow + (weeks - 1) * 7) * 864e5;
  const days: Day[] = [];
  for (let x = 0; x < weeks; x++) for (let y = 0; y < DAYS; y++) {
    const time = start + (x * 7 + y) * 864e5;
    if (time > end) continue;
    const base = (y > 4 ? 0.2 : 0.55) + (x / weeks) * 0.2, q = rnd();
    const level = q > base ? 0 : 1 + Math.floor(rnd() * rnd() * 4 + (q < 0.12 ? 1 : 0));
    days.push({ x, y, time, level });
  }
  return days;
}

const fmtDate = (t: number) => {
  const d = new Date(t);
  return `${WEEKDAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
};

export function IsoHeatmap({
  weeks = 16,
  endDate = "2026-12-07",
  seed = 7,
  ariaLabel = "Activity by day",
}: IsoHeatmapProps) {
  const gid = "ih" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const days = makeDays(weeks, endDate, seed);
  const [sel, setSel] = useState(-1);
  const [tipOn, setTipOn] = useState(false);
  const [touched, setTouched] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  /* a finger: where it landed, and whether it has become a sideways scrub */
  const finger = useRef<{ x: number; y: number; drag: boolean; was: number } | null>(null);
  const cur = sel >= 0 && sel < days.length ? sel : days.length - 1;
  const day = days[cur];

  /* geometry */
  const OX = PAD + DAYS * C, OY = PAD + 4 * S;
  const WIDTH = (weeks + DAYS) * C + PAD * 2, HEIGHT = OY + (weeks + DAYS) * H + PAD;
  const P = (x: number, y: number, z: number): [number, number] => [OX + (x - y) * C, OY + (x + y) * H - z * S];
  const pts = (arr: [number, number][]) => arr.map(p => p.map(n => n.toFixed(2)).join(",")).join(" ");
  const aurora = (face: string, lit: boolean) => (lit ? { fill: `url(#${gid}${face})` } : undefined);

  const cube = (x: number, y: number, k: number, lit: boolean) => (
    <g key={k} className={`${s.cube} ${k === 0 ? s.base : s.act}`} style={{ "--ih-k": k } as CSSProperties}>
      <polygon className={s.fLeft} style={aurora("l", lit)} points={pts([P(x, y + 1, k + 1), P(x + 1, y + 1, k + 1), P(x + 1, y + 1, k), P(x, y + 1, k)])} />
      <polygon className={s.fRight} style={aurora("r", lit)} points={pts([P(x + 1, y, k + 1), P(x + 1, y + 1, k + 1), P(x + 1, y + 1, k), P(x + 1, y, k)])} />
      <polygon className={s.fTop} style={aurora("t", lit)} points={pts([P(x, y, k + 1), P(x + 1, y, k + 1), P(x + 1, y + 1, k + 1), P(x, y + 1, k + 1)])} />
    </g>
  );

  /* back-to-front paint order */
  const order = days.map((_, i) => i).sort((a, b) => (days[a].x + days[a].y) - (days[b].x + days[b].y) || days[a].x - days[b].x);

  const [tx, ty] = day ? P(day.x + 0.5, day.y + 0.5, day.level + 1) : [0, 0];
  const tipX = Math.min(0.8, Math.max(0.2, tx / WIDTH)) * 100;
  const tipY = ((ty - H - 6 - day?.level * 1.6) / HEIGHT) * 100;

  const onKey = (e: KeyboardEvent) => {
    if (!day) return;
    const mov = ({ ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] } as Record<string, [number, number]>)[e.key];
    if (mov) {
      e.preventDefault();
      setTipOn(true);
      const j = days.findIndex(d => d.x === day.x + mov[0] && d.y === day.y + mov[1]);
      if (j >= 0) setSel(j);
    } else if (e.key === "Escape") setTipOn(false);
  };
  /* cubes are far smaller than a fingertip: the finger picks the closest column top */
  const nearest = (e: PointerEvent) => {
    const svg = e.currentTarget as SVGSVGElement;
    const r = svg.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * WIDTH, py = ((e.clientY - r.top) / r.height) * HEIGHT;
    let best = -1, min = Infinity;
    days.forEach((d, i) => {
      const [x, y] = P(d.x + 0.5, d.y + 0.5, d.level + 1);
      const q = (x - px) ** 2 + (y - py) ** 2;
      if (q < min) { min = q; best = i; }
    });
    return best;
  };
  const pick = (i: number) => {
    if (i < 0) return;
    setTouched(true);
    setTipOn(true);
    setSel(i);
  };
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === "touch") finger.current = { x: e.clientX, y: e.clientY, drag: false, was: tipOn ? cur : -1 };
    else setTouched(false);
  };
  const onMove = (e: PointerEvent) => {
    const f = finger.current;
    if (!f) return;
    if (!f.drag) {
      const dx = Math.abs(e.clientX - f.x);
      if (dx < 8 || dx < Math.abs(e.clientY - f.y)) return;
      f.drag = true;
    }
    pick(nearest(e));
  };
  const onUp = (e: PointerEvent) => {
    const f = finger.current;
    finger.current = null;
    if (!f || f.drag || Math.hypot(e.clientX - f.x, e.clientY - f.y) > 8) return;
    const i = nearest(e);
    if (i === f.was) setTipOn(false);
    else pick(i);
  };

  useEffect(() => {
    if (!tipOn) return;
    const outside = (e: globalThis.PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setTipOn(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [tipOn]);

  const onOver = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    const g = (e.target as Element).closest<SVGGElement>("[data-i]");
    if (!g) return;
    setTipOn(true);
    setSel(+g.dataset.i!);
  };

  return (
    <div
      ref={rootRef}
      className={s.root}
      tabIndex={0}
      role="group"
      aria-roledescription="activity map"
      aria-label={ariaLabel}
      onKeyDown={onKey}
      onFocus={() => setTipOn(true)}
      onBlur={() => setTipOn(false)}
      onPointerLeave={(e) => e.pointerType !== "touch" && setTipOn(false)}
    >
      <div className={s.stage}>
        <svg className={s.svg} viewBox={`0 0 ${WIDTH.toFixed(1)} ${HEIGHT.toFixed(1)}`} aria-hidden="true" onPointerOver={onOver}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => (finger.current = null)}>
          <defs>
            <linearGradient id={`${gid}t`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" style={{ stopColor: "var(--ih-bg)" }} />
              <stop offset="1" style={{ stopColor: "var(--ih-haze)" }} />
            </linearGradient>
            <linearGradient id={`${gid}l`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--ih-haze)" }} />
              <stop offset="1" style={{ stopColor: "var(--ih-orchid)" }} />
            </linearGradient>
            <linearGradient id={`${gid}r`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--ih-orchid)" }} />
              <stop offset="1" style={{ stopColor: "var(--ih-indigo)" }} />
            </linearGradient>
          </defs>
          {order.map(i => {
            const d = days[i];
            const lit = tipOn && i === cur;
            return (
              <g key={i} data-i={i} className={`${s.col}${lit ? " " + s.lift : ""}`} style={{ animationDelay: `${(d.x + d.y) * 25}ms` }}>
                {Array.from({ length: d.level + 1 }, (_, k) => cube(d.x, d.y, k, lit))}
              </g>
            );
          })}
        </svg>
        <div className={`${s.tip}${tipOn && day ? " " + s.on : ""}`} aria-hidden="true" style={{ transform: touched ? "translate(50%, 0)" : `translate(${tipX.toFixed(2)}%, ${tipY.toFixed(2)}%)` }}>
          <div className={s.pill}>
            <span className={s.dot} />
            <span className={s.count}>
              <span className={s.digits} style={{ "--ih-n": day?.level ?? 0 } as CSSProperties}>
                {DIGITS.map(n => <span key={n}>{n}</span>)}
              </span>
            </span>
            <span className={s.date}>{day ? fmtDate(day.time) : ""}</span>
          </div>
        </div>
      </div>
      <p className={s.sr} aria-live="polite">{tipOn && day ? `${fmtDate(day.time)}: ${day.level}` : ""}</p>
    </div>
  );
}
