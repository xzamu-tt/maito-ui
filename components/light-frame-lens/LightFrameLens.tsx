// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./LightFrameLens.css";
import "../../tokens.css";

const P = "maito-light-frame-lens";
const c = (name: string) => `${P}-${name}`;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const LAST_DAY = 333; // Nov 30, zero-based day of the year
const OVER = 8; // the frame stands this far above and below the field
const BAND = 14; // px of rubber-band travel past a limit
const STIFF = 260, DAMP = 21; // release spring: a little under critical, one soft overshoot

type Range = { s: number; e: number };
type Edges = { l: number; r: number }; // frame sides in day units, fractional while moving
type Drag = { mode: "move" | "start" | "end"; id: number; x0: number; l0: number; r0: number; px: number; pt: number; v: number; orig: Range };

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const f = (v: number) => v.toFixed(1);
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* four daily series with a weekly swell and a slow drift; close bases so the threads cross */
function makeData(n: number) {
  const r = rng(7);
  return [0, 1, 2, 3].map((s) => {
    const base = 170 - s * 24, ph = r() * 6.28;
    let drift = 0;
    return Array.from({ length: n }, (_, i) => {
      drift = drift * 0.82 + (r() - 0.5) * 0.28;
      return Math.max(8, Math.round(base * (1 + 0.24 * Math.sin((i * 2 * Math.PI) / 7 + ph) + drift)));
    });
  });
}

function dateLabel(offset: number) {
  let d = LAST_DAY + offset, m = 0;
  while (d >= DAYS[m]) d -= DAYS[m++];
  return `${MONTHS[m]} ${d + 1}`;
}

function rangeLabel(n: number, r: Range) {
  const a = dateLabel(r.s - (n - 1)), b = dateLabel(r.e - (n - 1));
  return a.slice(0, 3) === b.slice(0, 3) ? `${a} – ${b.slice(4)}` : `${a} – ${b}`;
}

/* Catmull-Rom through the points, as cubic Béziers */
function smooth(pts: [number, number][]) {
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d;
}

function defaultRange(n: number, lens: number, min: number): Range {
  const w = clamp(Math.round((n * lens) / 100), min, n);
  return { s: n - w, e: n - 1 };
}

/* past a limit the frame still follows, with less and less travel */
const band = (over: number, lim: number) => (over <= 0 ? 0 : lim * (1 - 1 / ((over * 0.55) / lim + 1)));

export type LightFrameLensProps = {
  series?: number;
  period?: "14" | "30" | "90";
  lens?: number;
  dots?: boolean;
};

export function LightFrameLens({ series = 3, period = "30", lens = 30, dots = true }: LightFrameLensProps) {
  const field = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const inner = useRef<SVGSVGElement>(null);
  const tag = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState({ w: 600, h: 236 });
  const n = Number(period) || 30;
  const count = clamp(Math.round(series), 1, 4);
  const { w, h } = size;
  const cw = w / n;
  const minPts = Math.max(2, Math.ceil(32 / cw));
  const [range, setRange] = useState<Range>(() => defaultRange(n, lens, minPts));
  const [dragging, setDragging] = useState(false);
  const [live, setLive] = useState("");
  const pos = useRef<Edges>({ l: range.s, r: range.e + 1 });
  const vel = useRef<Edges>({ l: 0, r: 0 });
  const goal = useRef<Edges>({ l: range.s, r: range.e + 1 });
  const raf = useRef(0);
  const drag = useRef<Drag | null>(null);
  const tap = useRef<{ id: number; x: number; y: number } | null>(null);
  const geo = useRef({ cw, w, tagW: 0 });
  geo.current.cw = cw;
  geo.current.w = w;

  /* the one place the frame is drawn: transform for the move, width for the span */
  const paint = () => {
    const el = frame.current;
    if (!el) return;
    const g = geo.current, { l, r } = pos.current;
    el.style.left = "0";
    el.style.transform = `translate3d(${(l * g.cw).toFixed(2)}px,0,0)`;
    el.style.width = `${Math.max(0, (r - l) * g.cw).toFixed(2)}px`;
    if (inner.current) inner.current.style.transform = `translate3d(${(-l * g.cw).toFixed(2)}px,0,0)`;
    if (tag.current) {
      const half = g.tagW / 2;
      tag.current.style.left = "0";
      tag.current.style.transform = `translate3d(${clamp(((l + r) / 2) * g.cw, half, Math.max(half, g.w - half)).toFixed(2)}px,0,0) translateX(-50%)`;
    }
  };

  /* spring to the goal from wherever the frame is, with whatever speed it has; stops when settled */
  const settle = (to: Edges) => {
    goal.current = to;
    cancelAnimationFrame(raf.current);
    if (reduced()) {
      pos.current = { ...to };
      vel.current = { l: 0, r: 0 };
      paint();
      return;
    }
    let last = 0;
    const tick = (t: number) => {
      const dt = Math.min(0.032, last ? (t - last) / 1000 : 0.016);
      last = t;
      const p = pos.current, v = vel.current, g = goal.current;
      let rest = true;
      for (const k of ["l", "r"] as const) {
        v[k] += (STIFF * (g[k] - p[k]) - DAMP * v[k]) * dt;
        p[k] += v[k] * dt;
        if (Math.abs(g[k] - p[k]) * geo.current.cw > 0.2 || Math.abs(v[k]) * geo.current.cw > 4) rest = false;
      }
      if (rest) {
        pos.current = { ...g };
        vel.current = { l: 0, r: 0 };
      } else raf.current = requestAnimationFrame(tick);
      paint();
    };
    raf.current = requestAnimationFrame(tick);
  };

  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  /* a new period or lens width sends the frame to the latest days */
  const seen = useRef({ n, lens });
  useEffect(() => {
    const was = seen.current;
    if (was.n === n && was.lens === lens) return;
    seen.current = { n, lens };
    const next = defaultRange(n, lens, 2);
    setRange(next);
    if (was.n !== n) {
      /* a new day scale: the old position means nothing, so place the frame without travel */
      pos.current = { l: next.s, r: next.e + 1 };
      vel.current = { l: 0, r: 0 };
    }
    settle({ l: next.s, r: next.e + 1 });
  }, [n, lens]);

  const s = clamp(range.s, 0, n - 1), e = clamp(range.e, s, n - 1);
  const label = rangeLabel(n, { s, e });

  useLayoutEffect(() => {
    geo.current.tagW = tag.current?.offsetWidth ?? 0;
    paint();
  });

  const paths = useMemo(() => {
    const data = makeData(n).slice(0, count);
    const top = h * 0.2, bottom = h * 0.8;
    let lo = Infinity, hi = -Infinity;
    for (const row of data) for (const v of row) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    const y = (v: number) => bottom - ((v - lo) / Math.max(1, hi - lo)) * (bottom - top);
    const x = (i: number) => (i + 0.5) * cw;
    const taut = data.map((row) => smooth([[-8, y(row[0])], ...row.map((v, i) => [x(i), y(v)] as [number, number]), [w + 8, y(row[n - 1])]]));
    const loose = data.map((row, si) => {
      const amp = 7 + si * 2, ph = si * 1.7, lambda = 150 + si * 30, step = Math.max(6, cw / 2);
      const pts: [number, number][] = [];
      for (let px = -8; px <= w + 8 + step; px += step) {
        const t = clamp(px / cw - 0.5, 0, n - 1), i0 = Math.floor(t), i1 = Math.min(n - 1, i0 + 1);
        pts.push([px, y(row[i0] + (row[i1] - row[i0]) * (t - i0)) + amp * Math.sin((px / lambda) * 2 * Math.PI + ph)]);
      }
      return smooth(pts);
    });
    const marks = data.map((row) => row.map((v, i) => [f(x(i)), f(y(v))] as const));
    return { taut, loose, marks };
  }, [n, count, w, h, cw]);

  const show = (p: Edges) => {
    const ns = clamp(Math.round(p.l), 0, n - 1), ne = clamp(Math.round(p.r) - 1, ns, n - 1);
    setRange((old) => (old.s === ns && old.e === ne ? old : { s: ns, e: ne }));
  };

  const call = (clientX: number) => {
    const r = field.current!.getBoundingClientRect();
    const span = goal.current.r - goal.current.l;
    const l = clamp(Math.round((clientX - r.left) / cw - span / 2), 0, n - span);
    const next = { s: l, e: l + span - 1 };
    setRange(next);
    setLive(rangeLabel(n, next));
    settle({ l, r: l + span });
  };

  /* pointer: the frame moves, a side resizes, the field calls the frame over */
  const onDown = (ev: PointerEvent<HTMLDivElement>) => {
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    if (drag.current) return;
    const part = (ev.target as Element).closest("[data-part]")?.getAttribute("data-part");
    if (!part) return;
    ev.preventDefault();
    if (part === "field") {
      /* a finger calls the frame on release, so a scroll that starts here moves nothing */
      if (ev.pointerType === "touch") tap.current = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
      else call(ev.clientX);
      return;
    }
    ev.currentTarget.setPointerCapture(ev.pointerId);
    cancelAnimationFrame(raf.current); // caught mid-flight: the drag starts where the frame is
    vel.current = { l: 0, r: 0 };
    const g = goal.current;
    drag.current = {
      mode: part === "start" || part === "end" ? part : "move",
      id: ev.pointerId, x0: ev.clientX, l0: pos.current.l, r0: pos.current.r,
      px: ev.clientX, pt: ev.timeStamp, v: 0, orig: { s: g.l, e: g.r - 1 },
    };
    setDragging(true);
  };

  const onMove = (ev: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || ev.pointerId !== d.id) return;
    const dx = (ev.clientX - d.x0) / cw, lim = BAND / cw;
    const dt = ev.timeStamp - d.pt;
    if (dt > 0) {
      d.v = d.v * 0.4 + (((ev.clientX - d.px) / cw / dt) * 1000) * 0.6;
      d.px = ev.clientX;
      d.pt = ev.timeStamp;
    }
    const free = (v: number, lo: number, hi: number) => (v < lo ? lo - band(lo - v, lim) : v > hi ? hi + band(v - hi, lim) : v);
    if (d.mode === "move") {
      const span = d.r0 - d.l0, l = free(d.l0 + dx, 0, n - span);
      pos.current = { l, r: l + span };
    } else if (d.mode === "start") pos.current = { l: free(d.l0 + dx, 0, d.r0 - minPts), r: d.r0 };
    else pos.current = { l: d.l0, r: free(d.r0 + dx, d.l0 + minPts, n) };
    paint();
    show(pos.current);
  };

  const release = (to: Edges, v: Edges) => {
    drag.current = null;
    setDragging(false);
    vel.current = v;
    const next = { s: to.l, e: to.r - 1 };
    setRange(next);
    setLive(rangeLabel(n, next));
    settle(to);
  };

  const onUp = (ev: PointerEvent<HTMLDivElement>) => {
    const t = tap.current;
    if (t && t.id === ev.pointerId) {
      tap.current = null;
      if (ev.type === "pointerup" && Math.hypot(ev.clientX - t.x, ev.clientY - t.y) < 10) call(t.x);
      return;
    }
    const d = drag.current;
    if (!d || ev.pointerId !== d.id) return;
    /* the browser took the gesture to scroll the page: put the frame back */
    if (ev.type === "pointercancel") return release({ l: d.orig.s, r: d.orig.e + 1 }, { l: 0, r: 0 });
    /* a still pointer has no speed left; a flick carries the frame on to the day it would reach */
    const v = ev.timeStamp - d.pt < 80 ? clamp(d.v, -n * 3, n * 3) : 0;
    const p = pos.current, carry = v * 0.14;
    if (d.mode === "move") {
      const span = Math.round(p.r - p.l), l = clamp(Math.round(p.l + carry), 0, n - span);
      release({ l, r: l + span }, { l: v, r: v });
    } else if (d.mode === "start") {
      const r = Math.round(p.r);
      release({ l: clamp(Math.round(p.l + carry), 0, r - minPts), r }, { l: v, r: 0 });
    } else {
      const l = Math.round(p.l);
      release({ l, r: clamp(Math.round(p.r + carry), l + minPts, n) }, { l: 0, r: v });
    }
  };

  /* keyboard: arrows glide the frame, Shift+arrows move this side, Home/End jump, Esc resets */
  const onKey = (which: "start" | "end") => (ev: KeyboardEvent<HTMLDivElement>) => {
    const k = ev.key;
    if (drag.current) {
      if (k === "Escape") {
        const o = drag.current.orig;
        release({ l: o.s, r: o.e + 1 }, { l: 0, r: 0 });
      }
      return;
    }
    const gs = goal.current.l, ge = goal.current.r - 1, span = ge - gs;
    const dir = k === "ArrowLeft" || k === "ArrowDown" ? -1 : k === "ArrowRight" || k === "ArrowUp" ? 1 : 0;
    let next: Range;
    if (dir && ev.shiftKey) next = which === "start" ? { s: clamp(gs + dir, 0, ge - minPts + 1), e: ge } : { s: gs, e: clamp(ge + dir, gs + minPts - 1, n - 1) };
    else if (dir || k === "PageUp" || k === "PageDown") {
      const ns = clamp(gs + (dir || (k === "PageUp" ? span + 1 : -(span + 1))), 0, n - 1 - span);
      next = { s: ns, e: ns + span };
    } else if (k === "Home") next = { s: 0, e: span };
    else if (k === "End") next = { s: n - 1 - span, e: n - 1 };
    else if (k === "Escape") next = defaultRange(n, lens, minPts);
    else return;
    ev.preventDefault();
    setRange(next);
    setLive(rangeLabel(n, next));
    settle({ l: next.s, r: next.e + 1 });
  };

  const svg = { width: w, height: h, viewBox: `0 0 ${w} ${h}` };

  return (
    <div
      className={[P, dragging && c("dragging")].filter(Boolean).join(" ")}
      role="group"
      aria-label="Date range"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <div ref={field} className={c("field")} data-part="field">
        <svg className={c("loose")} {...svg} aria-hidden="true">
          {paths.loose.map((d, si) => <path key={si} className={c("veil")} d={d} />)}
        </svg>

        <div ref={frame} className={c("frame")} style={{ left: `${(s / n) * 100}%`, width: `${((e + 1 - s) / n) * 100}%` }}>
          <div className={c("glass")} data-part="body">
            <div className={c("pane")}>
              <svg ref={inner} className={c("taut")} {...svg} aria-hidden="true">
                {paths.taut.map((d, si) => <path key={si} className={`${c("thread")} ${c(`tone-${si}`)}`} d={d} />)}
                {dots && paths.marks.map((row, si) => row.map(([cx, cy], i) => (
                  <circle key={`${si}-${i}`} className={`${c("dot")} ${c(`tone-${si}`)}`} cx={cx} cy={cy} r={2.5} />
                )))}
              </svg>
            </div>
            {(["start", "end"] as const).map((which) => (
              <div
                key={which}
                className={`${c("thumb")} ${c(which)}`}
                data-part={which}
                role="slider"
                tabIndex={0}
                aria-label={which === "start" ? "Range start" : "Range end"}
                aria-valuemin={0}
                aria-valuemax={n - 1}
                aria-valuenow={which === "start" ? s : e}
                aria-valuetext={label}
                onKeyDown={onKey(which)}
              />
            ))}
          </div>
        </div>

        <span ref={tag} className={c("tag")} style={{ left: `${((s + e + 1) / 2 / n) * 100}%` }} aria-hidden="true">{label}</span>
      </div>

      <span className={c("sr")} aria-live="polite">{live}</span>
    </div>
  );
}
