// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./DepthSkyline.css";
import "../../tokens.css";

const s = {
  root: "maito-depth-skyline",
  stage: "maito-depth-skyline-stage",
  drag: "maito-depth-skyline-dragging",
  head: "maito-depth-skyline-head",
  period: "maito-depth-skyline-period",
  num: "maito-depth-skyline-num",
  bar: "maito-depth-skyline-bar",
  body: "maito-depth-skyline-body",
  tint: "maito-depth-skyline-tint",
  active: "maito-depth-skyline-active",
  sr: "maito-depth-skyline-sr",
};

export type DepthPoint = { label: string; value: number };
export type DepthSkylineMetric = "visits" | "sales" | "commits";

export interface DepthSkylineProps {
  /** Which simulated series to show. */
  metric?: DepthSkylineMetric;
  /** How many periods the simulated series has. */
  periods?: number;
  /** How many recent periods stay at full tint. */
  front?: number;
  /** How many periods fit before the past fades out. */
  depth?: number;
  /** Your own series, oldest first. Replaces the simulated one. */
  data?: DepthPoint[];
}

const METRICS: Record<DepthSkylineMetric, { money: boolean; base: number; amp: number; seed: number }> = {
  visits: { money: false, base: 820, amp: 640, seed: 7 },
  sales: { money: true, base: 4100, amp: 5200, seed: 19 },
  commits: { money: false, base: 24, amp: 66, seed: 3 },
};

/* deterministic noise so server and browser render the same bars */
function simulate(metric: DepthSkylineMetric, n: number): DepthPoint[] {
  const { base, amp, seed } = METRICS[metric];
  let t = seed * 2654435761;
  const rnd = () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
  return Array.from({ length: n }, (_, i) => {
    const trend = (i / Math.max(1, n - 1)) * 0.55;
    const wave = Math.sin(i * 0.85 + seed) * 0.16;
    const v = base + amp * (trend + wave + rnd() * 0.3);
    return { label: `Week ${i + 1}`, value: Math.max(1, Math.round(v)) };
  });
}

const K = 0.3; /* perspective: how fast the past shrinks */
const PAD = 16;
const STIFF = 170;
const DAMP = 19; /* a little under critical: one small overshoot, then rest */
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const band = (o: number) => (0.5 * o) / (1 + o); /* rubber band past the ends */
const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function DepthSkyline({
  metric = "visits",
  periods = 24,
  front = 4,
  depth = 14,
  data,
}: DepthSkylineProps) {
  const series = useMemo(() => (data && data.length ? data : simulate(metric, clamp(Math.round(periods), 2, 60))), [data, metric, periods]);
  const n = series.length;
  const last = n - 1;
  const F = clamp(Math.round(front), 1, 8);
  const D = clamp(Math.round(depth), 4, 30);
  const money = !data && METRICS[metric].money;
  const fmt = (v: number) => (money ? "$" : "") + v.toLocaleString("en-US");
  const unit = data ? "value" : metric;
  const max = Math.max(...series.map(p => p.value));

  const [pos, setPos] = useState(last); /* float: where the front is right now */
  const [goal, setGoal] = useState(last); /* integer: where it is heading */
  const [dragging, setDragging] = useState(false);
  const [size, setSize] = useState({ w: 640, h: 320 });
  const [said, setSaid] = useState("");

  /* a new series starts at the newest period */
  const [seen, setSeen] = useState(series);
  if (seen !== series) {
    setSeen(series);
    setPos(last);
    setGoal(last);
  }

  const stageRef = useRef<HTMLDivElement>(null);
  const tableId = useId();
  const sim = useRef({ x: last, v: 0, to: last, raf: 0, t: 0 });

  useEffect(() => {
    const m = sim.current;
    cancelAnimationFrame(m.raf);
    m.raf = 0;
    m.x = m.to = last;
    m.v = 0;
    return () => {
      cancelAnimationFrame(m.raf);
      m.raf = 0;
    };
  }, [series, last]);

  /* one spring owns the position: it keeps its velocity when the goal changes, and stops when settled */
  const run = () => {
    const m = sim.current;
    if (m.raf) return;
    m.t = performance.now();
    const frame = (now: number) => {
      const h = Math.min(0.034, (now - m.t) / 1000) / 2;
      m.t = now;
      for (let k = 0; k < 2; k++) {
        m.v += (-STIFF * (m.x - m.to) - DAMP * m.v) * h;
        m.x += m.v * h;
      }
      if (Math.abs(m.x - m.to) < 0.002 && Math.abs(m.v) < 0.02) {
        m.x = m.to;
        m.v = 0;
        m.raf = 0;
        setPos(m.x);
        return;
      }
      setPos(m.x);
      m.raf = requestAnimationFrame(frame);
    };
    m.raf = requestAnimationFrame(frame);
  };

  const go = (i: number) => {
    const m = sim.current;
    const to = clamp(Math.round(i), 0, last);
    setGoal(to);
    if (still()) {
      cancelAnimationFrame(m.raf);
      m.raf = 0;
      m.x = m.to = to;
      m.v = 0;
      setPos(to);
      return;
    }
    /* anticipation: from rest, lean a few pixels the other way before leaving */
    if (!m.raf && to !== m.x) m.v = -Math.sign(to - m.x) * 5 * Math.sqrt(Math.min(6, Math.abs(to - m.x)));
    m.to = to;
    run();
  };

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const cur = series[clamp(goal, 0, last)];

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setSaid(`${cur.label}, ${fmt(cur.value)} ${unit}`);
  }, [goal, series]);

  /* the number rolls from whatever it shows now to the new value */
  const [shown, setShown] = useState(cur.value);
  const roll = useRef({ raf: 0, val: cur.value });
  useEffect(() => {
    const r = roll.current;
    const from = r.val;
    const to = cur.value;
    if (from === to) return;
    if (still()) {
      r.val = to;
      setShown(to);
      return;
    }
    const t0 = performance.now();
    const frame = (now: number) => {
      const p = Math.min(1, (now - t0) / 420);
      r.val = from + (to - from) * (1 - Math.pow(1 - p, 3));
      setShown(Math.round(r.val));
      r.raf = p < 1 ? requestAnimationFrame(frame) : 0;
    };
    r.raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(r.raf);
  }, [cur.value]);

  /* horizontal wheel or trackpad swipe steps through time */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let acc = 0;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      acc += e.deltaX;
      if (Math.abs(acc) < 40) return;
      const dir = Math.sign(acc);
      acc = 0;
      go(sim.current.to + dir);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [last]);

  /* geometry: depth d = pos − i; d = 0 is the front bar, d < 0 has walked past the viewer */
  const { w, h } = size;
  const R = w - PAD;
  const W0 = ((R - PAD) * K) / Math.log(1 + K * D);
  const H0 = Math.max(40, h - PAD - 92);
  const barH = (v: number) => Math.max(4, (v / max) * H0);

  const drag = useRef<{ x: number; from: number; target: number | null; moved: boolean; id: number; px: number; pt: number; v: number } | null>(null);
  const step = Math.max(24, W0 * 0.6);
  /* far bars are thin: a tap between or above them takes the closest one */
  const nearest = (el: HTMLElement, x: number) => {
    let best: Element | null = null, min = 44;
    el.querySelectorAll<HTMLElement>("[data-i]").forEach((bar) => {
      if (bar.style.pointerEvents === "none") return;
      const r = bar.getBoundingClientRect(), d = Math.max(r.left - x, 0, x - r.right);
      if (d < min) { min = d; best = bar; }
    });
    return best as Element | null;
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const hit = (e.target as Element).closest("[data-i]") ?? nearest(e.currentTarget, e.clientX);
    drag.current = { x: e.clientX, from: sim.current.x, target: hit ? Number(hit.getAttribute("data-i")) : null, moved: false, id: e.pointerId, px: sim.current.x, pt: e.timeStamp, v: 0 };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const g = drag.current;
    if (!g) return;
    const dx = e.clientX - g.x;
    if (!g.moved && Math.abs(dx) < 6) return;
    const m = sim.current;
    if (!g.moved) {
      g.moved = true;
      e.currentTarget.setPointerCapture(g.id);
      cancelAnimationFrame(m.raf);
      m.raf = 0;
      g.from = m.x + dx / step; /* grab the spring where it is */
      setDragging(true);
    }
    let x = g.from - dx / step;
    if (x < 0) x = -band(-x);
    else if (x > last) x = last + band(x - last);
    const dt = (e.timeStamp - g.pt) / 1000;
    if (dt > 0) g.v = 0.6 * ((x - g.px) / dt) + 0.4 * g.v;
    g.px = x;
    g.pt = e.timeStamp;
    m.x = m.to = x;
    setPos(x);
    setGoal(clamp(Math.round(x), 0, last));
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const g = drag.current;
    drag.current = null;
    if (!g) return;
    if (!g.moved) {
      /* a cancelled touch is the page scrolling, not a tap */
      if (g.target !== null && e.type === "pointerup") go(g.target);
      return;
    }
    setDragging(false);
    const m = sim.current;
    const v = e.timeStamp - g.pt > 80 ? 0 : clamp(g.v, -40, 40);
    const to = clamp(Math.round(m.x + v * 0.18), 0, last);
    setGoal(to);
    if (still()) {
      m.x = m.to = to;
      setPos(to);
      return;
    }
    m.v = v; /* the throw carries on into the spring */
    m.to = to;
    run();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const to: Record<string, number> = {
      ArrowLeft: goal - 1, ArrowDown: goal - 1, ArrowRight: goal + 1, ArrowUp: goal + 1,
      PageDown: goal - F, PageUp: goal + F, Home: last, End: 0,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    go(to[e.key]);
  };

  return (
    <div className={s.root}>
      <div
        ref={stageRef}
        className={dragging ? `${s.stage} ${s.drag}` : s.stage}
        role="slider"
        tabIndex={0}
        aria-label={`Weekly ${unit}`}
        aria-valuemin={1}
        aria-valuemax={n}
        aria-valuenow={goal + 1}
        aria-valuetext={`${cur.label}, ${fmt(cur.value)} ${unit}`}
        aria-describedby={tableId}
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {series.map((p, i) => {
          const d = pos - i;
          if (d > D + 2 || d < -1.2) return null;
          const sc = 1 / (1 + K * d);
          const x = R - (W0 * Math.log(1 + K * d)) / K - W0 * sc;
          const hgt = barH(p.value);
          /* past the front layer the tint thins, then the far end fades out; bars that pass the viewer fade too */
          const thin = 1 - 0.7 * clamp((d - F + 1) / Math.max(1, D - F), 0, 1);
          const op = d < 0 ? clamp(1 + d * 1.4, 0, 1) : clamp((D + 0.5 - d) / 1.5, 0, 1);
          const style: CSSProperties = {
            width: W0,
            height: hgt,
            zIndex: 100 - Math.round(d * 2),
            opacity: op,
            transform: `translateX(${x.toFixed(2)}px) scaleX(${sc.toFixed(4)})`,
            pointerEvents: op > 0.2 && d > -0.5 ? undefined : "none",
          };
          return (
            <div key={i} className={s.bar} style={style} data-i={i} aria-hidden="true">
              <div className={s.body}>
                <span className={s.tint} style={{ opacity: thin }} />
                <span className={s.active} style={{ opacity: clamp(1 - Math.abs(d), 0, 1) }} />
              </div>
            </div>
          );
        })}

        <div className={s.head}>
          <span className={s.period}>{cur.label}</span>
          <span className={s.num}>{fmt(shown)}</span>
        </div>
      </div>

      <table id={tableId} className={s.sr}>
        <caption>{`${unit} per period`}</caption>
        <thead><tr><th scope="col">Period</th><th scope="col">{unit}</th></tr></thead>
        <tbody>
          {series.map((p, i) => <tr key={i}><th scope="row">{p.label}</th><td>{fmt(p.value)}</td></tr>)}
        </tbody>
      </table>
      <span className={s.sr} aria-live="polite">{said}</span>
    </div>
  );
}
