// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef } from "react";
import "./PeakCalloutChart.css";
import "../../tokens.css";

/* class names are prefixed so the stylesheet can be global */
const P = "maito-peak-callout-chart-";
const c = (names: string) => names.split(" ").map((n) => P + n).join(" ");

export type PeakCalloutPeriod = "week" | "month";

export interface PeakCalloutChartProps {
  /** Last 7 days or last 30 days. */
  period?: PeakCalloutPeriod;
  /** Moves today's value up or down by this many steps of 140. */
  bump?: number;
  /** Number that, each time it increases, plays the entry animation again. */
  replay?: number;
  className?: string;
}

interface Api { setMode(m: PeakCalloutPeriod): void; setBump(n: number): void; replay(): void; destroy(): void }

const NF = new Intl.NumberFormat("en-US");
const DF = new Intl.DateTimeFormat("en-US", { weekday: "short" });
const DAY = 864e5;
const TOP = 58; // headroom above the peak, reserved for the callout
const LIFT = 14; // gap between the marker and the callout
const STEP = 140, MIN = 200, MAX = 4500;
const STIFF = 220, DAMP = 22; // return spring: slightly underdamped, one small overshoot
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function mulberry(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function makeSeries(mode: PeakCalloutPeriod): number[] {
  if (mode === "week") return [1180, 760, 1320, 2340, 1650, 1286, 1510];
  const rnd = mulberry(7);
  return Array.from({ length: 30 }, (_, i) => {
    const wave = 170 * Math.sin((i * 2 * Math.PI) / 7);
    const spike = 1250 * Math.exp(-((i - 19) ** 2) / (2 * 1.8 ** 2));
    const dip = -480 * Math.exp(-((i - 8) ** 2) / (2 * 1.5 ** 2));
    return Math.round(1150 + wave + spike + dip + (rnd() - 0.5) * 260);
  });
}
const peakOf = (vals: number[]) => vals.reduce((best, x, i) => (x > vals[best] ? i : best), 0);
const dayLabel = (i: number, n: number) => {
  const d = new Date(Date.now() - (n - 1 - i) * DAY);
  return `${DF.format(d)} ${d.getDate()}`;
};

/* ---------- Monotone curve (no overshoot, passes through every point) ---------- */
function curve(xs: number[], ys: number[]) {
  const n = xs.length, m: number[] = [], t: number[] = [];
  for (let i = 0; i < n - 1; i++) m[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = t[i + 1] = 0; continue; }
    const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
  }
  let d = `M${xs[0].toFixed(2)} ${ys[0].toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = xs[i + 1] - xs[i];
    d += `C${(xs[i] + h / 3).toFixed(2)} ${(ys[i] + (t[i] * h) / 3).toFixed(2)} ` +
         `${(xs[i + 1] - h / 3).toFixed(2)} ${(ys[i + 1] - (t[i + 1] * h) / 3).toFixed(2)} ` +
         `${xs[i + 1].toFixed(2)} ${ys[i + 1].toFixed(2)}`;
  }
  const at = (x: number) => {
    const h = xs[1] - xs[0];
    const i = Math.min(n - 2, Math.max(0, Math.floor((x - xs[0]) / h)));
    const u = (x - xs[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h * t[i] +
           (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * h * t[i + 1];
  };
  return { d, at };
}

function createChart(root: HTMLElement, init: { mode: PeakCalloutPeriod; bump: number }): Api {
  const $ = <T extends Element = HTMLElement>(n: string) => root.querySelector("." + P + n) as T;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const el = {
    plot: $("plot"), svg: $<SVGSVGElement>("svg"), grow: $<SVGGElement>("grow"), line: $<SVGPathElement>("line"),
    scrub: $("scrub"), mark: $("mark"), callout: $("callout"), num: $("num"), label: $("label"), live: $("live"),
  };

  const base = { week: makeSeries("week"), month: makeSeries("month") };
  let mode = init.mode, bump = init.bump;
  const values = () => {
    const arr = base[mode];
    return arr.slice(0, -1).concat(clamp(arr[arr.length - 1] + bump * STEP, MIN, MAX));
  };

  /* one state object; the rAF loop eases everything toward it */
  const v = {
    W: 0, H: 0, vals: [] as number[], xs: [] as number[], shown: [] as number[], hi: 1, hiShown: 1, peak: 0,
    x: 0, vx: 0, tilt: 0, // callout position along the line, its velocity, its lean
    follow: false, px: 0, lag: 0, // pointer scrub: 1:1 after the catch-up offset decays
    key: null as number | null, // keyboard scrub: index the spring travels to
    idx: -1, w: 0, h: 0, numText: "", dirty: true,
  };

  /* ---------- Callout text: digits roll ---------- */
  function renderNum(text: string) {
    if (text === v.numText) return;
    const fresh = text.length !== v.numText.length;
    if (fresh) {
      el.num.innerHTML = [...text].map((ch) => /\d/.test(ch)
        ? `<span class="${c("d")}"><span class="${c("col")}">${"0123456789".replace(/\d/g, "<i>$&</i>")}</span></span>`
        : `<span>${ch}</span>`).join("");
    }
    const cols = el.num.querySelectorAll<HTMLElement>("." + P + "col");
    if (fresh) cols.forEach((col) => { col.style.transition = "none"; });
    let ci = 0;
    for (const ch of text) if (/\d/.test(ch)) cols[ci++].style.transform = `translateY(${-Number(ch) * 10}%)`;
    if (fresh) { void el.num.offsetWidth; cols.forEach((col) => { col.style.transition = ""; }); }
    v.numText = text;
  }
  function describe(idx: number) {
    const n = v.vals.length, val = NF.format(v.vals[idx]), day = dayLabel(idx, n);
    renderNum(val);
    const label = idx === v.peak ? "Peak" : day;
    if (el.label.textContent !== label) el.label.textContent = label;
    el.scrub.setAttribute("aria-valuenow", String(idx));
    el.scrub.setAttribute("aria-valuetext", `${day}: ${val}${idx === v.peak ? ", peak" : ""}`);
    v.w = el.callout.offsetWidth; v.h = el.callout.offsetHeight;
  }

  function draw() {
    const { W, H, xs, shown } = v;
    const ys = shown.map((val) => H - (val / v.hiShown) * (H - TOP));
    const cv = curve(xs, ys);
    if (v.dirty) el.line.setAttribute("d", cv.d);
    const n = xs.length, cx = clamp(v.x, 0, W);
    const idx = Math.round((cx / W) * (n - 1));
    if (idx !== v.idx || v.dirty) { v.idx = idx; describe(idx); }
    v.dirty = false;
    const y = cv.at(cx);
    const settled = v.follow || v.key !== null || Math.abs(v.x - xs[v.peak]) < 2;
    el.mark.classList.toggle(P + "on", idx === v.peak && settled);
    el.mark.style.transform = `translate3d(${v.x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
    const bx = clamp(v.x - v.w / 2, Math.min(0, v.x), Math.max(W, v.x) - v.w);
    el.callout.style.transform = `translate3d(${bx.toFixed(2)}px,${(y - v.h - LIFT).toFixed(2)}px,0) rotate(${v.tilt.toFixed(2)}deg)`;
  }

  /* ---------- One rAF loop: values, scale, callout spring and lean. Stops when settled. ---------- */
  let raf = 0, last = 0;
  function step(dt: number) {
    const still = reduce.matches;
    const a = still ? 1 : 1 - Math.exp(-dt / 0.085);
    let moving = false;
    for (let i = 0; i < v.vals.length; i++) {
      const d = v.vals[i] - v.shown[i];
      if (Math.abs(d) < 0.05) { if (d) { v.shown[i] = v.vals[i]; v.dirty = true; } }
      else { v.shown[i] += d * a; moving = v.dirty = true; }
    }
    const dh = v.hi - v.hiShown;
    if (Math.abs(dh) < 0.05) { if (dh) { v.hiShown = v.hi; v.dirty = true; } }
    else { v.hiShown += dh * a; moving = v.dirty = true; }

    const target = v.xs[v.key ?? v.peak];
    if (still) {
      v.x = v.follow ? v.px : target;
      v.vx = v.tilt = v.lag = 0;
      return moving;
    }
    if (v.follow) {
      v.lag *= Math.exp(-dt / 0.06);
      if (Math.abs(v.lag) < 0.3) v.lag = 0;
      const nx = v.px + v.lag;
      v.vx = clamp(v.vx * 0.5 + ((nx - v.x) / dt) * 0.5, -3000, 3000);
      v.x = nx;
      if (v.lag || Math.abs(v.vx) > 1) moving = true; else v.vx = 0;
    } else {
      for (let i = 0; i < 2; i++) {
        v.vx += (-STIFF * (v.x - target) - DAMP * v.vx) * (dt / 2);
        v.x += v.vx * (dt / 2);
      }
      if (Math.abs(v.x - target) < 0.1 && Math.abs(v.vx) < 2) { v.x = target; v.vx = 0; } else moving = true;
    }
    /* follow-through: the callout leans back against its speed, then stands up */
    const lean = clamp(-v.vx * 0.006, -7, 7);
    v.tilt += (lean - v.tilt) * Math.min(1, dt * 14);
    if (Math.abs(v.tilt) < 0.02 && lean === 0) v.tilt = 0; else moving = true;
    return moving;
  }
  function tick(t: number) {
    raf = 0;
    const dt = clamp((t - last) / 1000, 0.001, 0.048);
    last = t;
    const moving = step(dt);
    draw();
    if (moving) raf = requestAnimationFrame(tick);
  }
  function kick() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  /* ---------- Pointer and keyboard ---------- */
  const band = (d: number) => 18 * (1 - Math.exp(-d / 40)); // rubber-band past the ends
  function pointerX(e: PointerEvent) {
    const px = e.clientX - el.scrub.getBoundingClientRect().left;
    return px < 0 ? -band(-px) : px > v.W ? v.W + band(px - v.W) : px;
  }
  function follow(e: PointerEvent) {
    const px = pointerX(e);
    if (!v.follow) { v.follow = true; v.key = null; v.lag = v.x - px; }
    v.px = px;
    kick();
  }
  function rest() {
    if (v.follow && Math.abs(v.vx) < 200) v.vx -= Math.sign(v.xs[v.peak] - v.x) * 140; // anticipation: a short step away first
    v.follow = false;
    v.key = null;
    kick();
  }
  const press = (on: boolean) => root.classList.toggle(P + "press", on);
  /* a finger that may still be scrolling the page: nothing moves until it taps or slides sideways */
  let wait: { id: number; x: number; y: number } | null = null;
  /* a finger cannot hover, so the callout stays on its day until a touch outside */
  function hold(e: PointerEvent) {
    const n = v.xs.length;
    v.follow = false;
    v.key = clamp(Math.round((pointerX(e) / v.W) * (n - 1)), 0, n - 1);
    kick();
  }
  el.scrub.addEventListener("pointermove", (e) => {
    if (wait && wait.id === e.pointerId) {
      const dx = Math.abs(e.clientX - wait.x);
      if (dx <= 6 || dx <= Math.abs(e.clientY - wait.y)) return;
      wait = null;
      press(true);
    } else if (e.pointerType !== "mouse" && !root.classList.contains(P + "press")) return;
    follow(e);
  });
  el.scrub.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") { wait = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; }
    el.scrub.setPointerCapture(e.pointerId); press(true); follow(e);
  });
  el.scrub.addEventListener("pointerup", (e) => {
    wait = null;
    press(false);
    if (e.pointerType !== "mouse") hold(e);
  });
  el.scrub.addEventListener("pointercancel", () => {
    const scrolled = wait !== null; /* a page scroll leaves the callout where it was */
    wait = null;
    press(false);
    if (!scrolled) rest();
  });
  el.scrub.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && !el.scrub.hasPointerCapture(e.pointerId)) rest(); });
  const outside = (e: PointerEvent) => { if (v.key !== null && !el.scrub.contains(e.target as Node)) rest(); };
  document.addEventListener("pointerdown", outside);
  el.scrub.addEventListener("blur", () => { if (v.key !== null) rest(); });
  el.scrub.addEventListener("keydown", (e) => {
    const n = v.xs.length, cur = v.key ?? v.idx;
    const move = ({ ArrowRight: cur + 1, ArrowUp: cur + 1, ArrowLeft: cur - 1, ArrowDown: cur - 1, Home: 0, End: n - 1 } as Record<string, number>)[e.key];
    if (move !== undefined) { e.preventDefault(); v.follow = false; v.key = clamp(move, 0, n - 1); kick(); }
    else if (e.key === "Escape") rest();
  });

  /* ---------- Layout ---------- */
  function replay() {
    root.classList.remove(P + "enter");
    void root.offsetWidth;
    root.classList.add(P + "enter");
  }
  function layout(fresh: boolean) {
    const W = el.plot.clientWidth, H = el.plot.clientHeight;
    if (!W) return;
    const vals = values(), n = vals.length;
    Object.assign(v, { W, H, vals, xs: vals.map((_, i) => (i * W) / (n - 1)), shown: vals.slice(), peak: peakOf(vals), dirty: true, idx: -1 });
    v.hi = v.hiShown = Math.max(...vals);
    Object.assign(v, { x: v.xs[v.peak], vx: 0, tilt: 0, lag: 0, follow: false, key: null });
    el.svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    el.grow.style.transformOrigin = `0 ${H}px`;
    el.scrub.setAttribute("aria-valuemin", "0");
    el.scrub.setAttribute("aria-valuemax", String(n - 1));
    draw();
    if (fresh) replay();
  }
  const ro = new ResizeObserver(() => layout(!root.classList.contains(P + "enter")));
  ro.observe(el.plot);

  return {
    setMode(m) { if (m !== mode) { mode = m; layout(true); } },
    setBump(b) {
      if (b === bump) return;
      bump = b;
      if (!v.W) return;
      const vals = values();
      if (vals[vals.length - 1] === v.vals[vals.length - 1]) return;
      Object.assign(v, { vals, peak: peakOf(vals), hi: Math.max(...vals), dirty: true });
      el.live.textContent = `Today: ${NF.format(vals[vals.length - 1])}`;
      kick();
    },
    replay,
    destroy() { document.removeEventListener("pointerdown", outside); ro.disconnect(); cancelAnimationFrame(raf); },
  };
}

export function PeakCalloutChart({ period = "week", bump = 0, replay = 0, className }: PeakCalloutChartProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const latest = useRef({ period, bump });
  latest.current = { period, bump };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const a = createChart(root, { mode: latest.current.period, bump: latest.current.bump });
    api.current = a;
    return () => { a.destroy(); api.current = null; };
  }, []);

  useEffect(() => { api.current?.setMode(period); }, [period]);
  useEffect(() => { api.current?.setBump(bump); }, [bump]);
  const seen = useRef(replay);
  useEffect(() => {
    if (seen.current === replay) return;
    seen.current = replay;
    api.current?.replay();
  }, [replay]);

  return (
    <div ref={rootRef} className={c("root") + (className ? " " + className : "")}>
      <div className={c("plot")}>
        <svg className={c("svg")} aria-hidden="true">
          <g className={c("grow")}>
            <path className={c("line")} />
          </g>
        </svg>
        <div className={c("mark")} aria-hidden="true">
          <i className={c("ring")} />
          <i className={c("dot")} />
          <i className={c("aura")} />
        </div>
        <div className={c("callout")} aria-hidden="true">
          <div className={c("pill")}>
            <b className={c("num")} />
            <span className={c("label")} />
          </div>
        </div>
        <div className={c("scrub")} role="slider" tabIndex={0} aria-label="Scrub the days" />
      </div>
      <div className={c("live")} aria-live="polite" />
    </div>
  );
}
