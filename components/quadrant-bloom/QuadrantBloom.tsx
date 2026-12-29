// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import "./QuadrantBloom.css";
import "../../tokens.css";

export type QuadrantBloomShape = "petals" | "squares";
type Item = { id: number; name: string; q: number; th: number; t: number };
type Pos = { x: number; y: number };
type Free = { id: number; x: number; y: number; held: boolean };

/* geometry: 400 × 400 space, center at 200,200 */
const C = 200, R = 112, S = 186, RINGS = 5, GAP = 4;
const EDGE = 15, T_MIN = 0.24, T_MAX = 0.94, MIN_D = 24;
const SIGN: [number, number][] = [[1, -1], [-1, -1], [-1, 1], [1, 1]]; /* top right, top left, bottom left, bottom right */
/** Quadrant names: top right, top left, bottom left, bottom right. */
export const DEFAULT_QUADRANTS = ["Do now", "Schedule", "Drop", "Delegate"];
const NEXT: Record<string, Record<number, number>> = {
  ArrowRight: { 1: 0, 2: 3 }, ArrowLeft: { 0: 1, 3: 2 },
  ArrowUp: { 2: 1, 3: 0 }, ArrowDown: { 0: 3, 1: 2 },
};
const OPACITY = [0.35, 0.45, 0.6, 0.8, 1];
const LO = 14, HI = 386, BAND = 12;
const NEAR = 24, NEAR_PICKED = 16; /* finger reach around a dot, in px */

/** A task dot: q is its quadrant (0 to 3), th its angle in radians inside the petal, t its distance from 0 to 1. */
export type QuadrantTask = { name: string; q: number; th: number; t: number };

/* simulated tasks: the first `count` are shown */
export const DEFAULT_TASKS: QuadrantTask[] = ([
  ["Quarterly report", 0, 0.85, 0.78], ["Payment bug", 0, 0.45, 0.9], ["Call the client", 0, 1.1, 0.5],
  ["2027 plan", 1, 0.7, 0.85], ["Learn a new tool", 1, 1.0, 0.45], ["Review metrics", 1, 0.5, 0.62], ["Interview candidates", 1, 1.15, 0.82],
  ["Open meeting", 2, 0.8, 0.55], ["Newsletters", 2, 0.5, 0.8], ["Tidy the desk", 2, 1.05, 0.4],
  ["Answer email", 3, 0.7, 0.7], ["Book the trip", 3, 1.1, 0.6], ["Power bill", 3, 0.4, 0.45],
  ["Security audit", 0, 0.65, 0.6], ["Blog idea", 1, 0.9, 0.42], ["Old subscriptions", 2, 1.1, 0.75],
  ["Ask for a quote", 3, 0.9, 0.9], ["Update packages", 1, 0.4, 0.35], ["Press note", 0, 1.2, 0.35],
] as [string, number, number, number][]).map(([name, q, th, t]) => ({ name, q, th, t }));

/* past the edge the dot follows with resistance */
const band = (v: number) => v < LO ? LO - (LO - v) * BAND / (LO - v + BAND) : v > HI ? HI + (v - HI) * BAND / (v - HI + BAND) : v;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const reach = (shape: QuadrantBloomShape, th: number) => shape === "petals" ? 2 * R * Math.cos(th - Math.PI / 4) : S / Math.max(Math.cos(th), Math.sin(th));
const quadOf = (x: number, y: number) => (x >= C ? (y < C ? 0 : 3) : (y < C ? 1 : 2));
const toLocal = (q: number, x: number, y: number): [number, number] => [SIGN[q][0] * (x - C), SIGN[q][1] * (y - C)];
const fromPolar = (shape: QuadrantBloomShape, th: number, t: number) => { const d = t * reach(shape, th); return { u: d * Math.cos(th), v: d * Math.sin(th) }; };
/* keeps a point inside its petal, away from the axes and the center */
const fit = (shape: QuadrantBloomShape, u: number, v: number) => {
  u = Math.max(u, EDGE); v = Math.max(v, EDGE);
  const th = Math.atan2(v, u);
  const t = clamp(Math.hypot(u, v) / reach(shape, th), T_MIN, T_MAX);
  return { th, t, ...fromPolar(shape, th, t) };
};

/* each point at its saved place, pushed apart from its neighbours */
function layout(items: Item[], shape: QuadrantBloomShape) {
  const out = new Map<number, Pos>();
  for (let q = 0; q < 4; q++) {
    let pts = items.filter(i => i.q === q).map(i => ({ id: i.id, ...fromPolar(shape, i.th, i.t) }));
    for (let n = 0; n < 16; n++) {
      for (let a = 0; a < pts.length; a++) {
        for (let b = a + 1; b < pts.length; b++) {
          let dx = pts[a].u - pts[b].u, dy = pts[a].v - pts[b].v;
          let dist = Math.hypot(dx, dy);
          if (dist >= MIN_D) continue;
          if (dist < 0.01) { dx = 1; dy = -1; dist = Math.SQRT2; }
          const push = (MIN_D - dist) / 2 / dist;
          pts[a].u += dx * push; pts[a].v += dy * push;
          pts[b].u -= dx * push; pts[b].v -= dy * push;
        }
      }
      pts = pts.map(p => ({ id: p.id, ...fit(shape, p.u, p.v) }));
    }
    pts.forEach(p => out.set(p.id, { x: C + SIGN[q][0] * p.u, y: C + SIGN[q][1] * p.v }));
  }
  return out;
}

type Vars = CSSProperties & Record<`--${string}`, string | number>;

export function QuadrantBloom({
  shape = "petals",
  count = 13,
  tasks = DEFAULT_TASKS,
  quadrants = DEFAULT_QUADRANTS,
}: {
  shape?: QuadrantBloomShape;
  count?: number;
  /** The task dots. */
  tasks?: QuadrantTask[];
  /** The four quadrant names: top right, top left, bottom left, bottom right. */
  quadrants?: string[];
}) {
  const QUAD = quadrants;
  const ALL: Item[] = useMemo(() => tasks.map((t, i) => ({ id: i + 1, ...t })), [tasks]);
  const uid = "maito-qb" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const form: QuadrantBloomShape = shape === "squares" ? "squares" : "petals";
  const n = clamp(Math.round(count), 0, ALL.length);
  const [moves, setMoves] = useState<Record<number, { q: number; th: number; t: number }>>({});
  const [free, setFree] = useState<Free | null>(null); /* the dot in the hand or in flight */
  const [hot, setHot] = useState<number | null>(null); /* the petal about to receive a dot */
  const [live, setLive] = useState("");
  const [picked, setPicked] = useState<number | null>(null); /* the dot chosen by a tap */
  const root = useRef<HTMLDivElement>(null);
  const finger = useRef(false);
  const board = useRef<HTMLDivElement>(null);
  const grab = useRef<{ id: number; dx: number; dy: number; sx: number; sy: number; on: boolean; x: number; y: number; t: number; vx: number; vy: number } | null>(null);
  const fly = useRef<{ id: number; x: number; y: number; vx: number; vy: number } | null>(null);
  const raf = useRef(0);
  const pulse = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const items = useMemo(() => ALL.slice(0, n).map(i => ({ ...i, ...moves[i.id] })), [ALL, n, moves]);
  const pos = useMemo(() => layout(items, form), [items, form]);
  const posRef = useRef(pos);
  posRef.current = pos;
  const itemOf = (id: number) => items.find(i => i.id === id);

  useEffect(() => () => { cancelAnimationFrame(raf.current); clearTimeout(pulse.current); }, []);

  useEffect(() => {
    if (picked === null) return;
    const out = (e: globalThis.MouseEvent) => { if (!root.current?.contains(e.target as Node)) setPicked(null); };
    document.addEventListener("click", out);
    return () => document.removeEventListener("click", out);
  }, [picked]);

  const land = () => { cancelAnimationFrame(raf.current); fly.current = null; };

  /* spring from the release point to the resting place, keeping the throw velocity */
  const launch = (id: number, x: number, y: number, vx: number, vy: number) => {
    land();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setFree(null); return; }
    fly.current = { id, x, y, vx: clamp(vx, -2400, 2400), vy: clamp(vy, -2400, 2400) };
    let last = 0;
    const step = (now: number) => {
      const f = fly.current, to = f && posRef.current.get(f.id);
      if (!f || !to) { fly.current = null; setFree(null); return; }
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      f.vx += ((to.x - f.x) * 260 - f.vx * 21) * dt;
      f.vy += ((to.y - f.y) * 260 - f.vy * 21) * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (Math.hypot(to.x - f.x, to.y - f.y) < 0.3 && Math.hypot(f.vx, f.vy) < 4) { fly.current = null; setFree(null); return; }
      setFree({ id: f.id, x: f.x, y: f.y, held: false });
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  const move = (id: number, q: number, th: number, t: number) => {
    const it = itemOf(id);
    if (!it) return;
    setMoves(m => ({ ...m, [id]: { q, th, t } }));
    setLive(it.q !== q ? `${it.name} moved to ${QUAD[q]}` : `${it.name}, intensity ${Math.round(t * 100)}%`);
  };

  const unit = (e: { clientX: number; clientY: number }) => {
    const r = board.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * 400, y: (e.clientY - r.top) / r.height * 400 };
  };

  /* a finger never drags: tap a dot to pick it, then tap the place it goes, so the page keeps scrolling */
  const onTap = (e: MouseEvent<HTMLDivElement>) => {
    if (!finger.current || e.detail === 0) return;
    const p = unit(e);
    const px = board.current!.getBoundingClientRect().width / 400;
    let near: number | null = null, best = picked === null ? NEAR : NEAR_PICKED;
    pos.forEach((at, id) => { const d = Math.hypot(at.x - p.x, at.y - p.y) * px; if (d < best) { best = d; near = id; } });
    if (near !== null) { setPicked(near === picked ? null : near); return; }
    if (picked === null) return;
    const from = pos.get(picked);
    const x = clamp(p.x, LO, HI), y = clamp(p.y, LO, HI);
    const q = quadOf(x, y), [u, v] = toLocal(q, x, y);
    const to = fit(form, u, v);
    setPicked(null);
    if (!from) return;
    move(picked, q, to.th, to.t);
    setFree({ id: picked, x: from.x, y: from.y, held: false });
    launch(picked, from.x, from.y, 0, 0);
  };

  const onDotDown = (id: number) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || e.pointerType === "touch") return;
    const p = unit(e);
    /* a dot caught mid-flight is taken from where it is */
    const at = fly.current?.id === id ? fly.current : pos.get(id)!;
    const caught = fly.current?.id === id;
    grab.current = { id, dx: at.x - p.x, dy: at.y - p.y, sx: e.clientX, sy: e.clientY, on: caught, x: at.x, y: at.y, t: e.timeStamp, vx: 0, vy: 0 };
    if (caught) { land(); setFree({ id, x: at.x, y: at.y, held: true }); setHot(quadOf(at.x, at.y)); }
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onDotMove = (id: number) => (e: PointerEvent<HTMLButtonElement>) => {
    const g = grab.current;
    if (!g || g.id !== id) return;
    if (!g.on) {
      if (Math.hypot(e.clientX - g.sx, e.clientY - g.sy) < 4) return;
      g.on = true;
      land();
    }
    const p = unit(e);
    const x = band(p.x + g.dx), y = band(p.y + g.dy);
    const dt = (e.timeStamp - g.t) / 1000;
    if (dt > 0) {
      g.vx = g.vx * 0.4 + (x - g.x) / dt * 0.6;
      g.vy = g.vy * 0.4 + (y - g.y) / dt * 0.6;
      g.t = e.timeStamp;
    }
    g.x = x; g.y = y;
    setHot(quadOf(x, y));
    setFree({ id, x, y, held: true });
  };
  const release = (id: number, commit: boolean) => (e: PointerEvent<HTMLButtonElement>) => {
    const g = grab.current;
    if (!g || g.id !== id) return;
    grab.current = null;
    setHot(null);
    if (!g.on) return;
    const still = e.timeStamp - g.t > 80;
    if (commit) {
      const x = clamp(g.x, LO, HI), y = clamp(g.y, LO, HI);
      const q = quadOf(x, y), [u, v] = toLocal(q, x, y);
      const f = fit(form, u, v);
      move(id, q, f.th, f.t);
    }
    launch(id, g.x, g.y, still || !commit ? 0 : g.vx, still || !commit ? 0 : g.vy);
  };

  const onDotKey = (id: number) => (e: KeyboardEvent<HTMLButtonElement>) => {
    const it = itemOf(id);
    if (e.key === "Escape" && grab.current?.id === id) {
      const g = grab.current;
      grab.current = null;
      setHot(null);
      if (g.on) launch(id, g.x, g.y, 0, 0);
      return;
    }
    if (!it || !NEXT[e.key]) return;
    e.preventDefault();
    if (e.shiftKey) {
      const q = NEXT[e.key][it.q];
      if (q === undefined) return;
      move(id, q, it.th, it.t);
      /* the petal draws in, then blooms */
      setHot(q);
      clearTimeout(pulse.current);
      pulse.current = setTimeout(() => setHot(null), 160);
      return;
    }
    const up = e.key === "ArrowUp" || e.key === "ArrowRight";
    const t = clamp(it.t + (up ? 0.08 : -0.08), T_MIN, T_MAX);
    if (t !== it.t) move(id, it.q, it.th, t);
  };

  const ring = (q: number, k: number, aurora: boolean) => {
    const [sx, sy] = SIGN[q], f = k / RINGS;
    const common = {
      className: "maito-quadrant-bloom-ring" + (k === RINGS ? " maito-quadrant-bloom-fill" : ""),
      style: (aurora
        ? { "--qb-i": k, stroke: `url(#${uid}a)`, fill: k === RINGS ? `url(#${uid}a)` : undefined }
        : { "--qb-i": k, strokeOpacity: OPACITY[k - 1] }) as Vars,
    };
    if (form === "petals") {
      const r = R * f, c = r / Math.SQRT2;
      return <circle key={k} cx={C + sx * c} cy={C + sy * c} r={r} {...common} />;
    }
    const s = S * f;
    return <rect key={k} x={sx > 0 ? C : C - s} y={sy > 0 ? C : C - s} width={s} height={s} rx={s * 0.26} {...common} />;
  };

  const names = (qs: number[]) => (
    <div className="maito-quadrant-bloom-names" aria-hidden="true">
      {qs.map(q => <span key={q} className={"maito-quadrant-bloom-name" + (hot === q || chosen?.q === q ? " maito-quadrant-bloom-on" : "")}>{QUAD[q]}</span>)}
    </div>
  );

  const chosen = picked === null ? undefined : itemOf(picked);

  return (
    <div ref={root} className="maito-quadrant-bloom">
      {names([1, 0])}
      {chosen && <span className="maito-quadrant-bloom-picked" aria-hidden="true">{chosen.name}</span>}
      <div ref={board} className="maito-quadrant-bloom-board" role="group" aria-label="Priority matrix"
        onPointerDownCapture={e => { finger.current = e.pointerType === "touch"; }} onClick={onTap}>
        <svg className="maito-quadrant-bloom-svg" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
          <defs>
            <radialGradient id={`${uid}a`} gradientUnits="userSpaceOnUse" cx={C} cy={C} r="250">
              <stop offset="0" className="maito-quadrant-bloom-s0" />
              <stop offset=".3" className="maito-quadrant-bloom-s1" />
              <stop offset=".65" className="maito-quadrant-bloom-s2" />
              <stop offset="1" className="maito-quadrant-bloom-s3" />
            </radialGradient>
            {SIGN.map(([sx, sy], q) => (
              <clipPath key={q} id={`${uid}c${q}`}><rect x={sx > 0 ? C + GAP : 0} y={sy > 0 ? C + GAP : 0} width={C - GAP} height={C - GAP} /></clipPath>
            ))}
          </defs>
          {SIGN.map((_, q) => (
            <g key={q} className={"maito-quadrant-bloom-petal" + (hot === q ? " maito-quadrant-bloom-hot" : "")} clipPath={`url(#${uid}c${q})`}>
              <g>{Array.from({ length: RINGS }, (_, k) => ring(q, RINGS - k, false))}</g>
              <g className="maito-quadrant-bloom-aurora">{Array.from({ length: RINGS }, (_, k) => ring(q, RINGS - k, true))}</g>
            </g>
          ))}
        </svg>

        {items.map(it => {
          const mine = free?.id === it.id;
          const p = mine ? free : pos.get(it.id)!;
          return (
            <button
              key={it.id}
              type="button"
              className={"maito-quadrant-bloom-dot" + (mine ? " maito-quadrant-bloom-free" : "") + ((mine && free.held) || picked === it.id ? " maito-quadrant-bloom-held" : "")}
              style={{ "--qb-x": p.x.toFixed(2), "--qb-y": p.y.toFixed(2) } as Vars}
              aria-label={`${it.name}, ${QUAD[it.q]}`}
              onPointerDown={onDotDown(it.id)}
              onPointerMove={onDotMove(it.id)}
              onPointerUp={release(it.id, true)}
              onPointerCancel={release(it.id, false)}
              onKeyDown={onDotKey(it.id)}
            >
              <span className="maito-quadrant-bloom-face" />
            </button>
          );
        })}
      </div>
      {names([2, 3])}
      <p className="maito-quadrant-bloom-sr" aria-live="polite">{live}</p>
    </div>
  );
}
