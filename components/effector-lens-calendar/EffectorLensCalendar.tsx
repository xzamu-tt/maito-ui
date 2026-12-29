// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef } from "react";
import "./EffectorLensCalendar.css";
import "../../tokens.css";

const p = "maito-effector-lens-calendar-";
const C = Math.sqrt(3) / 2;

type RGB = number[];
type Pal = { top: string; left: string; right: string; plate: string; plateSide: string };
type Field = { lo: number; hi: number; x: number; y: number; t: number };
type Cell = { i: number; c: number; r: number; x: number; y: number; lift: number; v: number; lv: number };
type Engine = { setR: (r: number) => void; clear: () => void; destroy: () => void };

const level = (n: number) => (n === 0 ? 0 : n < 6 ? 1 : n < 11 ? 2 : n < 17 ? 3 : 4);
const mix = (a: RGB, b: RGB, t: number): RGB => a.map((v, k) => v * (1 - t) + b[k] * t);
const css = (c: RGB) => `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`;
const AUR = 16;

function createLens(root: HTMLElement, seed0: number, R0: number): Engine {
  const q = <T extends Element>(r: string) => root.querySelector(`[data-r="${r}"]`) as T;
  const reduce = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cv = q<HTMLCanvasElement>("cv"), ctx = cv.getContext("2d")!, stage = q<HTMLDivElement>("stage");
  const tip = q<HTMLDivElement>("tip"), tipV = q<HTMLElement>("tipV"), tipD = q<HTMLElement>("tipD"), live = q<HTMLElement>("live");
  const rail = q<HTMLDivElement>("rail"), knob = q<HTMLElement>("knob");
  const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const nf = new Intl.NumberFormat("en-US");

  /* palette: every colour is a mix of the piece tokens */
  /* tokens can be color-mix() or oklch(): the browser computes each one, one painted pixel gives the channels */
  const px = document.createElement("canvas");
  px.width = px.height = 1;
  const pctx = px.getContext("2d", { willReadFrequently: true })!;
  const tok = (name: string): RGB => {
    const probe = document.createElement("i");
    probe.style.cssText = "position:absolute;width:0;height:0;visibility:hidden";
    probe.style.color = `var(--elc-${name})`;
    root.appendChild(probe);
    const computed = getComputedStyle(probe).color;
    probe.remove();
    pctx.clearRect(0, 0, 1, 1);
    pctx.fillStyle = computed;
    pctx.fillRect(0, 0, 1, 1);
    const d = pctx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2]];
  };
  const bg = tok("bg"), ink = tok("ink"), ink2 = tok("ink-2"), haze = tok("haze"), accent = tok("accent"), indigo = tok("indigo"), orchid = tok("orchid");
  const grey = (a: number, b: number, c: number, d: number, e: number): Pal => ({ top: css(mix(bg, ink2, a)), left: css(mix(bg, ink2, b)), right: css(mix(bg, ink2, c)), plate: css(mix(bg, ink2, d)), plateSide: css(mix(bg, ink2, e)) });
  const tint = (top: RGB): Pal => ({ top: css(top), left: css(mix(top, accent, 0.32)), right: css(mix(mix(top, indigo, 0.6), ink, 0.12)), plate: css(mix(bg, top, 0.75)), plateSide: css(mix(top, accent, 0.32)) });
  const REST = grey(0.14, 0.26, 0.4, 0.1, 0.22), DIM = grey(0.06, 0.12, 0.19, 0.05, 0.11);
  const HOT = [REST, ...[0, 1, 2, 3].map((k) => tint(mix(haze, orchid, (k / 3) * 0.8)))];
  const stops = [mix(bg, haze, 0.6), haze, orchid, indigo];
  const AURORA = [...Array(AUR)].map((_, j) => {
    const u = (j / (AUR - 1)) * 3, s = Math.min(2, Math.floor(u));
    return tint(mix(stops[s], stops[s + 1], u - s));
  });

  /* simulated data: a year of daily counts ending today */
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const DAYS = 371;
  let seed = seed0;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const counts: { date: Date; n: number }[] = [];
  for (let i = 0; i < DAYS; i++) {
    const d = new Date(today); d.setDate(d.getDate() - (DAYS - 1 - i));
    const wk = d.getDay(), weekend = wk === 0 || wk === 6;
    const season = 0.55 + 0.45 * Math.sin(i / 58) * Math.sin(i / 23 + 1);
    const burst = rnd() < 0.04 ? 14 : 0;
    const v = rnd() < (weekend ? 0.45 : 0.1) ? 0 : Math.round((weekend ? 3 : 9) * season * (0.4 + rnd()) + burst);
    counts.push({ date: d, n: Math.max(0, v) });
  }

  const store: { lens: { x: number; y: number } | null; R: number; field: Field | null; pressed: boolean } = { lens: null, R: R0, field: null, pressed: false };

  let L = { w: 0, h: 0, p: 0, a: 0, cells: [] as Cell[] };
  function measure() {
    const w = stage.clientWidth;
    const weeks = Math.min(53, Math.max(20, Math.floor((w - 8) / 12)));
    const pp = Math.min(14, (w - 8) / weeks);
    const a = (pp - 2.2) / (2 * C);
    const rowP = a * 1.25 + 2.5;
    const top = a * 3.6 + 38;
    const h = Math.ceil(top + 7 * rowP + a + 4);
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cv.style.height = h + "px";
    tip.dataset.h = String(h);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const last = DAYS - 1, lastRow = today.getDay();
    const first = last - ((weeks - 1) * 7 + lastRow);
    const cells: Cell[] = [];
    for (let c = 0; c < weeks; c++) for (let r = 0; r < 7; r++) {
      const i = first + c * 7 + r;
      if (i > last || i < 0) continue;
      cells.push({ i, c, r, x: 4 + c * pp + pp / 2 + (w - 8 - weeks * pp) / 2, y: top + r * rowP, lift: 0, v: 0, lv: level(counts[i].n) });
    }
    L = { w, h, p: pp, a, cells };
  }

  /* where a cell wants to be: lens ring, press sink, then the pick wave (dip, rise) */
  function target(cell: Cell, now: number) {
    let ring = 0;
    if (store.lens) {
      const d = Math.hypot(cell.x - store.lens.x, (cell.y - store.lens.y) * 1.4);
      if (d < store.R) ring = Math.ceil((1 - d / store.R) * 4);
    }
    const f = store.field;
    let lift = store.pressed ? -ring * 0.9 : ring * 2.6, pal = ring ? HOT[ring] : f ? DIM : REST, picked = false;
    if (f && cell.i >= f.lo && cell.i <= f.hi) {
      const dt = reduce ? 0 : now - f.t - Math.min(700, Math.hypot(cell.x - f.x, cell.y - f.y) * 2.2);
      if (dt >= 0) { picked = true; lift = 8 + (store.pressed ? -ring * 0.9 : ring * 2.6); pal = AURORA[Math.round(((cell.i - f.lo) / (f.hi - f.lo || 1)) * (AUR - 1))]; }
      else if (dt > -110) { lift = -2.2; pal = ring ? pal : REST; }
      else if (!ring) pal = REST;
    }
    return { lift, pal, picked };
  }

  let raf = 0, lastT = 0, tipShown = 0, tipTarget = 0;
  function poly(pts: number[], fill: string) {
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (let k = 2; k < pts.length; k += 2) ctx.lineTo(pts[k], pts[k + 1]);
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }
  function frame(now: number) {
    raf = 0;
    const { w, h, a, cells } = L, wv = C * a, hv = a / 2;
    const dt = Math.min(0.032, Math.max(0.008, (now - lastT) / 1000)); lastT = now;
    ctx.clearRect(0, 0, w, h);
    let busy = false;
    for (const cell of cells) {
      const t = target(cell, now);
      if (reduce) { cell.lift = t.lift; cell.v = 0; }
      else {
        /* spring: keeps its velocity, so a new target continues from where it is */
        cell.v += ((t.lift - cell.lift) * 260 - cell.v * (t.picked ? 15 : 26)) * dt;
        cell.lift += cell.v * dt;
        if (Math.abs(t.lift - cell.lift) > 0.03 || Math.abs(cell.v) > 0.4) busy = true; else { cell.lift = t.lift; cell.v = 0; }
      }
      const pal = t.pal, hh = cell.lv * a * 0.62;
      const x = cell.x, yb = cell.y - cell.lift, yt = yb - hh;
      if (cell.lv === 0) {
        const th = cell.lift > 0.3 ? 1.6 : 0;
        if (th) {
          poly([x - wv, yt - th, x, yt + hv - th, x, yb + hv, x - wv, yb], pal.plateSide);
          poly([x, yt + hv - th, x + wv, yt - th, x + wv, yb, x, yb + hv], pal.plateSide);
        }
        poly([x, yt - hv - th, x + wv, yt - th, x, yt + hv - th, x - wv, yt - th], pal.plate);
        continue;
      }
      poly([x - wv, yt, x, yt + hv, x, yb + hv, x - wv, yb], pal.left);
      poly([x, yt + hv, x + wv, yt, x + wv, yb, x, yb + hv], pal.right);
      poly([x, yt - hv, x + wv, yt, x, yt + hv, x - wv, yt], pal.top);
    }
    /* the tip value rolls to its target */
    if (tipShown !== tipTarget) {
      tipShown = reduce || Math.abs(tipTarget - tipShown) < 0.6 ? tipTarget : tipShown + (tipTarget - tipShown) * 0.28;
      if (tipShown !== tipTarget) busy = true;
      tipV.textContent = nf.format(Math.round(tipShown));
    }
    const kx = store.lens?.x ?? (store.field ? store.field.x : w - 28);
    knob.style.transform = `translateX(${Math.round(Math.max(0, Math.min(w - 56, kx - 28)))}px)`;
    if (busy || (store.field && now - store.field.t < 900)) schedule();
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const span = (f: Field) => { let n = 0; for (let i = f.lo; i <= f.hi; i++) n += counts[i].n; return n; };
  const rangeText = (f: Field) => (f.lo === f.hi ? fmt(counts[f.lo].date) : `${fmt(counts[f.lo].date)} – ${fmt(counts[f.hi].date)}`);
  const on = `${p}on`;
  const hideTip = () => tip.classList.remove(on);
  function showTip(value: number, label: string, x: number, y: number) {
    tipTarget = value; tipD.textContent = label;
    if (!tip.classList.contains(on)) { tipShown = value; tipV.textContent = nf.format(value); }
    const tw = tip.offsetWidth;
    const tf = `translate(${Math.round(Math.max(0, Math.min(L.w - tw, x - tw / 2)))}px,${Math.round(rail.offsetHeight ? 0 : Math.max(0, y - L.a * 4 - 36))}px)`;
    if (!tip.classList.contains(on)) { tip.style.transition = "none"; tip.style.transform = tf; void tip.offsetWidth; tip.style.transition = ""; }
    else tip.style.transform = tf;
    tip.classList.add(on);
    schedule();
  }
  /* with no lens, the tip rests on the picked range (or hides) */
  function restTip() {
    const f = store.field;
    if (!f) { hideTip(); return; }
    const mid = L.cells.find((c) => c.i >= (f.lo + f.hi) / 2) ?? L.cells[L.cells.length - 1];
    const first = L.cells.find((c) => c.c === mid.c) ?? mid;
    showTip(span(f), rangeText(f), mid.x, first.y - 8);
  }
  function hoverTip(pt: { x: number; y: number }) {
    let best: Cell | null = null, bd = 1e9;
    for (const c of L.cells) { const d = Math.hypot(c.x - pt.x, c.y - c.lift - pt.y); if (d < bd) { bd = d; best = c; } }
    if (!best || bd > L.p) { restTip(); return; }
    const f = store.field;
    if (f && best.i >= f.lo && best.i <= f.hi) showTip(span(f), rangeText(f), best.x, best.y - 8);
    else showTip(counts[best.i].n, fmt(counts[best.i].date), best.x, best.y);
  }

  function freeze() {
    if (!store.lens) return;
    const lens = store.lens;
    const inside = L.cells.filter((c) => Math.hypot(c.x - lens.x, (c.y - lens.y) * 1.4) < store.R);
    if (!inside.length) return;
    const f: Field = { lo: Math.min(...inside.map((c) => c.i)), hi: Math.max(...inside.map((c) => c.i)), x: lens.x, y: lens.y, t: performance.now() };
    store.field = f;
    hoverTip(lens); schedule();
    live.textContent = `${f.hi - f.lo + 1}-day range, ${nf.format(span(f))} events`;
  }
  function clearAll() {
    if (!store.field) return;
    store.field = null;
    if (store.lens) hoverTip(store.lens); else hideTip();
    schedule(); live.textContent = "Range cleared";
  }
  const setR = (r: number) => { store.R = Math.max(10, Math.min(150, r)); schedule(); };

  /* on the thumb rail the finger only steers sideways: the lens stays on the middle row, in sight */
  let onRail = false, start = { x: 0, y: 0 };
  const pos = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: onRail ? (L.cells.find((c) => c.r === 3) ?? L.cells[0]).y : e.clientY - r.top };
  };
  const onMove = (e: PointerEvent) => { store.lens = pos(e); hoverTip(store.lens); schedule(); };
  const onDown = (e: PointerEvent) => { if (!e.isPrimary) return; onRail = rail.contains(e.target as Node); start = { x: e.clientX, y: e.clientY }; store.lens = pos(e); store.pressed = true; hoverTip(store.lens); schedule(); };
  const onUp = (e: PointerEvent) => {
    const was = store.pressed; store.pressed = false;
    if (e.type === "pointerup" && was) {
      /* a second tap on the picked days lets them go */
      const f = store.field, l = store.lens;
      const again = e.pointerType !== "mouse" && f && l && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 8 && Math.hypot(l.x - f.x, l.y - f.y) < store.R / 2;
      if (again) clearAll(); else freeze();
    }
    if (e.pointerType !== "mouse") { store.lens = null; restTip(); }
    schedule();
  };
  const onLeave = (e: PointerEvent) => { if (e.pointerType === "mouse") { store.lens = null; store.pressed = false; restTip(); schedule(); } };

  let kc: Cell | null = null;
  const onFocus = () => {
    if (!stage.matches(":focus-visible")) return;
    if (!kc) kc = L.cells[L.cells.length - 1];
    if (!store.lens) { store.lens = { x: kc.x, y: kc.y }; hoverTip(store.lens); schedule(); }
  };
  const onBlur = () => { store.lens = null; store.pressed = false; restTip(); schedule(); };
  const onKey = (e: KeyboardEvent) => {
    const mv = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key];
    if (mv) {
      e.preventDefault();
      const from = kc ?? L.cells[L.cells.length - 1];
      kc = L.cells.find((cq) => cq.c === from.c + mv[0] && cq.r === from.r + mv[1]) ?? from;
      store.lens = { x: kc.x, y: kc.y }; hoverTip(store.lens); schedule();
      live.textContent = `${fmt(counts[kc.i].date)}, ${counts[kc.i].n} events`;
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!store.lens) { kc = kc ?? L.cells[L.cells.length - 1]; store.lens = { x: kc.x, y: kc.y }; }
      freeze();
    } else if (e.key === "Escape") { e.preventDefault(); clearAll(); }
  };
  stage.addEventListener("pointermove", onMove);
  stage.addEventListener("pointerdown", onDown);
  stage.addEventListener("pointerup", onUp);
  stage.addEventListener("pointercancel", onUp);
  stage.addEventListener("pointerleave", onLeave);
  stage.addEventListener("focus", onFocus);
  stage.addEventListener("blur", onBlur);
  stage.addEventListener("keydown", onKey);

  let lastW = 0;
  const ro = new ResizeObserver(() => {
    if (stage.clientWidth === lastW) return;
    lastW = stage.clientWidth; kc = null; store.lens = null; measure(); restTip(); schedule();
  });
  ro.observe(stage);
  measure(); schedule();

  return {
    setR,
    clear: clearAll,
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); hideTip();
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onUp);
      stage.removeEventListener("pointerleave", onLeave);
      stage.removeEventListener("focus", onFocus);
      stage.removeEventListener("blur", onBlur);
      stage.removeEventListener("keydown", onKey);
    },
  };
}

export type EffectorLensCalendarProps = {
  /** Radius of the lens in pixels. */
  radius?: number;
  /** Seed of the simulated year of activity. */
  seed?: number;
  /** Raise by one to clear the picked range. */
  clear?: number;
  className?: string;
};

export function EffectorLensCalendar({ radius = 46, seed = 11, clear = 0, className }: EffectorLensCalendarProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const api = useRef<Engine | null>(null);
  const rRef = useRef(radius);
  rRef.current = radius;
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    api.current = createLens(el, Math.max(1, Math.round(seed)), rRef.current);
    return () => { api.current?.destroy(); api.current = null; };
  }, [seed]);
  useEffect(() => { api.current?.setR(radius); }, [radius]);
  const seen = useRef(clear);
  useEffect(() => {
    if (clear > seen.current) api.current?.clear();
    seen.current = clear;
  }, [clear]);

  return (
    <div ref={rootRef} className={`${p}root${className ? ` ${className}` : ""}`}>
      <div className={`${p}stage`} data-r="stage" tabIndex={0} role="application" aria-roledescription="calendar lens" aria-label="Daily activity grid">
        <canvas className={`${p}canvas`} data-r="cv" />
        <div className={`${p}rail`} data-r="rail" aria-hidden="true"><i className={`${p}knob`} data-r="knob" /></div>
        <div className={`${p}tip`} data-r="tip" aria-hidden="true"><b className={`${p}value`} data-r="tipV" /><span data-r="tipD" /></div>
      </div>
      <p className={`${p}sr`} aria-live="polite" data-r="live" />
    </div>
  );
}
