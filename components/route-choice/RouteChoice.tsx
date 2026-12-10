// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import "./RouteChoice.css";
import "../../tokens.css";

const P = "maito-route-choice-";
const MIN = 1, MAX = 20, SLOTS = 8, RADIUS = 10;
const STIFF = 90, DAMP = 19;
const ORDER = [3, 5, 1, 7, 0, 4, 2, 6];
const RANK = Array.from({ length: SLOTS }, (_, s) => ORDER.indexOf(s));
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
type Pt = [number, number];

/** One route: its name, its lane (-1 above, 0 middle, 1 below) and how many days it takes (1 to 20). */
export type RouteOption = { name: string; lane: number; days: number };
export type RouteChoiceRoutes = [RouteOption, RouteOption, RouteOption];

/* simulated data */
export const DEFAULT_ROUTES: RouteChoiceRoutes = [
  { name: "Standard", lane: -1, days: 5 },
  { name: "Express", lane: 0, days: 1 },
  { name: "Economy", lane: 1, days: 14 },
];
const SPOT = [0.3, 0.5, 0.7];

type Geo = { tall: boolean; u0: number; u1: number; vc: number; spacing: number; fan: number; uA: number; uB: number; slot: number; amp: number };
const makeGeo = (W: number, H: number, tall: boolean): Geo => {
  const L = tall ? H : W, C = tall ? W : H;
  const u0 = 20, u1 = L - 20;
  const fan = Math.min(44, L * 0.1);
  const uA = u0 + fan + 8, uB = u1 - fan - 8;
  const slot = (uB - uA) / SLOTS;
  return { tall, u0, u1, vc: C / 2, spacing: Math.min(tall ? 92 : 66, C * 0.3), fan, uA, uB, slot, amp: Math.min(18, slot * 0.6) };
};
const map = (g: Geo, u: number, v: number): Pt => (g.tall ? [v, u] : [u, v]);
/* a route wiggles more the more days it takes */
const points = (g: Geo, lane: number, days: number): Pt[] => {
  const effort = (days - MIN) / (MAX - MIN);
  const base = g.vc + lane * g.spacing;
  const pts: Pt[] = [[g.u0, g.vc], [g.u0 + g.fan, g.vc], [g.u0 + g.fan, base]];
  let prev = base;
  for (let i = 0; i < SLOTS; i++) {
    const act = clamp(effort * SLOTS - RANK[i], 0, 1);
    const level = base + (RANK[i] % 2 ? -1 : 1) * g.amp * act;
    const b = g.uA + g.slot * i;
    pts.push([b, prev], [b, level]);
    prev = level;
  }
  pts.push([g.uB, prev], [g.uB, base], [g.u1 - g.fan, base], [g.u1 - g.fan, g.vc], [g.u1, g.vc]);
  return pts.map(([u, v]) => map(g, u, v));
};
const roundPath = (pts: Pt[]) => {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const l1 = Math.hypot(x1 - x0, y1 - y0), l2 = Math.hypot(x2 - x1, y2 - y1);
    const r = Math.min(RADIUS, l1 / 2, l2 / 2);
    if (r < 0.01) { d += `L${x1} ${y1}`; continue; }
    d += `L${(x1 + ((x0 - x1) * r) / l1).toFixed(2)} ${(y1 + ((y0 - y1) * r) / l1).toFixed(2)}Q${x1} ${y1} ${(x1 + ((x2 - x1) * r) / l2).toFixed(2)} ${(y1 + ((y2 - y1) * r) / l2).toFixed(2)}`;
  }
  const last = pts[pts.length - 1];
  return `${d}L${last[0]} ${last[1]}`;
};
/* point at a fraction of the polyline length */
const pointAt = (pts: Pt[], frac: number): Pt => {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = seg.reduce((a, b) => a + b, 0) * frac;
  for (let i = 0; i < seg.length; i++) {
    if (left <= seg[i]) {
      const t = seg[i] ? left / seg[i] : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t];
    }
    left -= seg[i];
  }
  return pts[pts.length - 1];
};
const say = (ROUTES: RouteOption[], i: number) => `${ROUTES[i].name}, ${ROUTES[i].days} ${ROUTES[i].days === 1 ? "day" : "days"}`;

export interface RouteChoiceProps {
  /** Routes run left to right or top to bottom. */
  orient?: "wide" | "tall";
  /** Index of the chosen route, starting at 0. */
  selected?: number;
  /** The three routes. */
  routes?: RouteChoiceRoutes;
}

export function RouteChoice({ orient = "wide", selected = 0, routes: ROUTES = DEFAULT_ROUTES }: RouteChoiceProps) {
  const gid = P + "g" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const first = clamp(Math.round(selected), 0, ROUTES.length - 1);
  const tall = orient === "tall";
  const [sel, setSel] = useState(first);
  const [hover, setHover] = useState<number | null>(null);
  const [size, setSize] = useState<[number, number]>(tall ? [300, 340] : [560, 220]);
  const [arrived, setArrived] = useState(1);
  const [launch, setLaunch] = useState(0);
  const [live, setLive] = useState("");

  const rootRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(SVGPathElement | null)[]>([]);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const runnerRef = useRef<SVGCircleElement>(null);
  const anim = useRef({ p: ROUTES.map<number>((_, i) => (i === first ? 1 : 0)), v: ROUTES.map(() => 0), sel: first, done: true, pops: 1, raf: 0, last: 0 });

  /* writes the drawn length of every route and the runner position */
  const paint = () => {
    const a = anim.current;
    a.p.forEach((p, i) => {
      const line = lineRefs.current[i];
      if (!line) return;
      const q = clamp(p, 0, 1);
      line.style.strokeDashoffset = String(1 - q);
      line.style.opacity = q > 0.004 ? "1" : "0";
    });
    const runner = runnerRef.current, line = lineRefs.current[a.sel];
    if (!runner || !line) return;
    const q = clamp(a.p[a.sel], 0, 1);
    const pt = line.getPointAtLength(q * line.getTotalLength());
    runner.style.transform = `translate(${pt.x.toFixed(2)}px,${pt.y.toFixed(2)}px)`;
    runner.style.opacity = !a.done && q > 0.02 ? "1" : "0";
  };
  const tick = (t: number) => {
    const a = anim.current;
    const dt = Math.min(0.032, (t - a.last) / 1000);
    a.last = t;
    let busy = false;
    a.p.forEach((x, i) => {
      const target = i === a.sel ? 1 : 0;
      let v = a.v[i] + (STIFF * (target - x) - DAMP * a.v[i]) * dt;
      let next = x + v * dt;
      if (Math.abs(target - next) < 0.001 && Math.abs(v) < 0.02) { next = target; v = 0; } else busy = true;
      a.p[i] = next;
      a.v[i] = v;
    });
    if (!a.done && a.p[a.sel] >= 0.97) { a.done = true; setArrived(++a.pops); }
    paint();
    a.raf = busy ? requestAnimationFrame(tick) : 0;
  };

  const select = (i: number) => {
    const a = anim.current;
    if (i === a.sel) return;
    a.sel = i;
    setSel(i);
    setLive(say(ROUTES, i));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      a.p = ROUTES.map((_, k) => (k === i ? 1 : 0));
      a.v = ROUTES.map(() => 0);
      a.done = true;
      paint();
      return;
    }
    a.done = false;
    setArrived(0);
    setLaunch((n) => n + 1);
    if (!a.raf) { a.last = performance.now(); a.raf = requestAnimationFrame(tick); }
  };

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => setSize([el.clientWidth, el.clientHeight]);
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    return () => { ro?.disconnect(); cancelAnimationFrame(anim.current.raf); anim.current.raf = 0; };
  }, []);

  /* the prop drives the same action */
  useEffect(() => { select(first); }, [first]);

  const onKey = (i: number) => (e: KeyboardEvent) => {
    const move = ({ ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 } as Record<string, number>)[e.key];
    if (!move) return;
    e.preventDefault();
    const next = (i + move + ROUTES.length) % ROUTES.length;
    select(next);
    pillRefs.current[next]?.focus();
  };

  const [W, H] = size;
  const geo = makeGeo(W, H, tall);
  const drawn = ROUTES.map((r, i) => {
    const pts = points(geo, r.lane, r.days);
    const [mx, my] = pointAt(pts, tall ? SPOT[i] : 0.5);
    return { d: roundPath(pts), hit: roundPath(pts.slice(2, -2)), x: clamp(mx, 52, W - 52), y: my };
  });
  const [ox, oy] = map(geo, geo.u0, geo.vc), [gx, gy] = map(geo, geo.u1, geo.vc);
  const p = anim.current.p;

  return (
    <div className={P + "root" + (tall ? " " + P + "tall" : "")} ref={rootRef} role="radiogroup" aria-label="Shipping speed">
      <svg className={P + "svg"} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
          <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={ox} y1={oy} x2={gx} y2={gy}>
            <stop className={P + "s0"} offset="0" />
            <stop className={P + "s1"} offset=".1" />
            <stop className={P + "s2"} offset=".55" />
            <stop className={P + "s3"} offset="1" />
          </linearGradient>
        </defs>
        {drawn.map((r, i) => (
          <path key={i} className={P + "dots" + (i === hover || i === sel ? " " + P + "hv" : "")} d={r.d} />
        ))}
        {drawn.map((r, i) => (
          <path
            key={i}
            ref={(el) => { lineRefs.current[i] = el; }}
            className={P + "line"}
            d={r.d}
            pathLength={1}
            stroke={`url(#${gid})`}
            style={{ strokeDashoffset: 1 - clamp(p[i], 0, 1), opacity: p[i] > 0.004 ? 1 : 0 }}
          />
        ))}
        {drawn.map((r, i) => (
          <path key={i} className={P + "hit"} d={r.hit} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} onClick={() => select(i)} />
        ))}
        <g transform={`translate(${ox} ${oy})`}>
          <circle key={launch} className={P + "from" + (launch ? " " + P + "go" : "")} r={6} />
        </g>
        <g transform={`translate(${gx} ${gy})`}>
          <g key={arrived} className={P + "goal" + (arrived ? " " + P + "on" : "") + (arrived > 1 ? " " + P + "pop" : "")}>
            <circle className={P + "goal-o"} r={8} />
            <circle className={P + "goal-f"} r={9} />
            <circle className={P + "goal-c"} r={3} />
          </g>
        </g>
        <circle className={P + "runner"} ref={runnerRef} r={5} />
      </svg>
      {ROUTES.map((rt, i) => (
        <span key={rt.name} className={P + "spot"} style={{ transform: `translate(${drawn[i].x.toFixed(2)}px,${drawn[i].y.toFixed(2)}px)` }}>
          <span className={P + "anchor"}>
            <button
              type="button"
              ref={(el) => { pillRefs.current[i] = el; }}
              className={P + "pill" + (i === sel ? " " + P + "sel" : "") + (i === hover ? " " + P + "hv" : "")}
              role="radio"
              aria-checked={i === sel}
              aria-label={say(ROUTES, i)}
              tabIndex={i === sel ? 0 : -1}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
              onClick={() => select(i)}
              onKeyDown={onKey(i)}
            >
              {rt.name}
              <span className={P + "days"}>{rt.days}d</span>
            </button>
          </span>
        </span>
      ))}
      <p className={P + "sr"} aria-live="polite">{live}</p>
    </div>
  );
}
