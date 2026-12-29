// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import "./EventHorizonBin.css";
import "../../tokens.css";

export interface EventHorizonBinProps {
  /** How many items sit above the well (1 to 8). */
  items?: number;
  /** A quick throw toward the well archives an item that does not reach it. */
  flick?: boolean;
  /** Increase this number to bring every archived item back. */
  restore?: number;
  /** Count shown in the well before anything is dropped. */
  archived?: number;
  className?: string;
  /** Names of the items to archive; `items` shows the first ones. */
  labels?: string[];
}

type RGB = [number, number, number];
type Ring = { r: number; s: number; n: number; off: number; dir: number; lv: number[] };
type Geo = { rings: Ring[]; hole: number; R: number };
type Bit = { id: number; r0: number; a0: number; s0: number; f: number; t0: number; dur: number };
type Drag = { id: number; pid: number; sx: number; sy: number; dx: number; dy: number; base: DOMRect; on: boolean; over: boolean; hist: { t: number; x: number; y: number }[] };
type Box = { left: number; top: number; width: number; height: number };

export const DEFAULT_LABELS = ["Invoice", "Draft", "Receipt", "Old logo", "Notes", "Backup", "Mockup", "Report"];
// Resting tiles: ink at low strength on the background. Active tiles: the accent, from full strength to a faint wash.
type Pal = { rest: RGB[]; hot: RGB[] };
const REST_K = [0.24, 0.19, 0.15, 0.11, 0.08, 0.05];
const HOT_K = [0.45, 0.18, 0.09];
const mixRgb = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/* Any CSS colour (var, color-mix, oklch) as 0-255 RGB: the browser computes it, one painted pixel gives the channels. */
function readRgb(host: Element, color: string): RGB {
  const probe = document.createElement("i");
  probe.style.cssText = "position:absolute;width:0;height:0;visibility:hidden";
  probe.style.color = color;
  host.appendChild(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  const px = document.createElement("canvas");
  px.width = px.height = 1;
  const c = px.getContext("2d", { willReadFrequently: true })!;
  c.fillStyle = computed;
  c.fillRect(0, 0, 1, 1);
  const d = c.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2]];
}

function palette(host: Element): Pal {
  const bg = readRgb(host, "var(--ehb-bg)"), ink = readRgb(host, "var(--ehb-ink)");
  const accent = readRgb(host, "var(--ehb-accent)"), indigo = readRgb(host, "var(--ehb-indigo)");
  return {
    rest: REST_K.map((k) => mixRgb(bg, ink, k)),
    hot: [indigo, accent, mixRgb(accent, indigo, 0.5), ...HOT_K.map((k) => mixRgb(bg, accent, k))],
  };
}
const WEIGHTS = [0.14, 0.17, 0.2, 0.2, 0.17, 0.12];
const TAU = Math.PI * 2;
const D = 232;
const soft = (t: number) => 1 - Math.pow(1 - t, 4);
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

function prng(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rnd: () => number) {
  let x = rnd();
  for (let i = 0; i < WEIGHTS.length; i++) {
    x -= WEIGHTS[i];
    if (x <= 0) return i;
  }
  return WEIGHTS.length - 1;
}

function tint(pal: Pal, lv: number, heat: number) {
  const a = pal.rest[lv], b = pal.hot[lv];
  const k = clamp01(heat);
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * k)},${Math.round(a[1] + (b[1] - a[1]) * k)},${Math.round(a[2] + (b[2] - a[2]) * k)})`;
}

function build(): Geo {
  const R = D / 2 - 1;
  const hole = D * 0.18;
  const sIn = 4, sOut = 15;
  const p = Math.log(sOut / sIn) / Math.log(R / hole);
  const rnd = prng(D * 131 + 7);
  const rings: Ring[] = [];
  let r = hole + sIn / 2 + 3;
  for (;;) {
    const s = sIn * Math.pow(r / hole, p);
    if (r + s / 2 > R) break;
    const n = Math.max(8, Math.floor((TAU * r) / (s * 1.38)));
    const lv: number[] = [];
    for (let i = 0; i < n; i++) {
      let v = pick(rnd);
      while ((i > 0 && v === lv[i - 1]) || (i === n - 1 && v === lv[0])) v = (v + 1 + Math.floor(rnd() * 4)) % 6;
      lv.push(v);
    }
    rings.push({ r, s, n, off: (rnd() * TAU) / n, dir: rings.length % 2 ? -1 : 1, lv });
    r += s * 1.32;
  }
  return { rings, hole, R };
}

function diamond(ctx: CanvasRenderingContext2D, x: number, y: number, ux: number, uy: number, h: number) {
  ctx.beginPath();
  ctx.moveTo(x + ux * h, y + uy * h);
  ctx.lineTo(x - uy * h, y + ux * h);
  ctx.lineTo(x - ux * h, y - uy * h);
  ctx.lineTo(x + uy * h, y - ux * h);
  ctx.fill();
}

export function EventHorizonBin({
  items = 5,
  flick = true,
  restore = 0,
  archived = 128,
  className,
  labels: LABELS = DEFAULT_LABELS,
}: EventHorizonBinProps) {
  const count = Math.max(1, Math.min(LABELS.length, Math.round(items)));

  const [gone, setGone] = useState<number[]>([]);
  const [back, setBack] = useState<number[]>([]);
  const [arrived, setArrived] = useState(0);
  const [dragging, setDragging] = useState<number | null>(null);
  const [say, setSay] = useState("");
  const total = archived + arrived;
  const [shown, setShown] = useState<{ cur: number; prev: number | null }>({ cur: total, prev: null });

  const wellRef = useRef<HTMLCanvasElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);
  const holeRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dragRef = useRef<Drag | null>(null);
  const tapRef = useRef(false);
  const flipRef = useRef<Map<number, DOMRect> | null>(null);
  const focusRef = useRef<number | "hole" | null>(null);
  const restoreSeen = useRef(restore);

  const eng = useRef({
    geo: null as Geo | null,
    pal: { rest: REST_K.map(() => [229, 229, 229] as RGB), hot: REST_K.map(() => [17, 17, 17] as RGB) } as Pal,
    ang: [] as number[],
    vel: [] as number[],
    dpr: 1,
    prox: 0,
    proxT: 0,
    flash: 0,
    dragging: false,
    bits: [] as Bit[],
    cx: 0,
    cy: 0,
    raf: 0,
    lt: 0,
    reduce: false,
    gone: new Set<number>(),
    arrived: new Set<number>(),
    timers: new Set<ReturnType<typeof setTimeout>>(),
  });

  const later = (fn: () => void, ms: number) => {
    const e = eng.current;
    const t = setTimeout(() => {
      e.timers.delete(t);
      fn();
    }, ms);
    e.timers.add(t);
  };

  const drawWell = () => {
    const e = eng.current;
    const cv = wellRef.current;
    const g = e.geo;
    const ctx = cv?.getContext("2d");
    if (!cv || !g || !ctx) return;
    const c = D / 2;
    ctx.setTransform(e.dpr, 0, 0, e.dpr, 0, 0);
    ctx.clearRect(0, 0, D, D);
    const N = g.rings.length;
    g.rings.forEach((ring, k) => {
      // Inhale: rings tighten toward the hole as the item gets close.
      const r = g.hole + (ring.r - g.hole) * (1 - 0.12 * e.prox);
      const h = (ring.s * (1 - 0.06 * e.prox)) / 2;
      ctx.globalAlpha = ring.r > g.R * 0.8 ? 1 - (0.6 * (ring.r - g.R * 0.8)) / (g.R * 0.2) : 1;
      const base = ring.off + e.ang[k];
      const heat = (e.prox * 0.85 + e.flash) * (1 - (k / N) * 0.6);
      const step = TAU / ring.n;
      for (let i = 0; i < ring.n; i++) {
        const a = base + i * step;
        const ux = Math.cos(a), uy = Math.sin(a);
        ctx.fillStyle = tint(e.pal, ring.lv[i], heat);
        diamond(ctx, c + r * ux, c + r * uy, ux, uy, h);
      }
    });
    ctx.globalAlpha = 1;
  };

  const drawBits = (now: number) => {
    const e = eng.current;
    const cv = fxRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    ctx.setTransform(e.dpr, 0, 0, e.dpr, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (!e.bits.length) return;
    const hole = D * 0.18 * (1 - 0.12 * e.prox);
    const rEnd = hole * 0.45;
    e.bits = e.bits.filter((b) => now - b.t0 < b.dur);
    for (const b of e.bits) {
      const c = clamp01((now - b.t0) / b.dur);
      const q = soft(c);
      // Fall inward first, then wind around the hole.
      const r = b.r0 + (rEnd - b.r0) * q;
      const a = b.a0 + Math.PI * (1 - (1 - c) * (1 - c));
      const depth = Math.max(0.22, Math.min(1, Math.pow(r / b.r0, 0.85)));
      const alpha = b.r0 < hole * 1.4 ? Math.min(1, (1 - q) * 3) : r < hole ? clamp01((r - rEnd) / (hole - rEnd)) : 1;
      if (alpha <= 0) continue;
      const ux = Math.cos(a), uy = Math.sin(a);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = tint(e.pal, b.f, 1);
      diamond(ctx, e.cx + r * ux, e.cy + r * uy, ux, uy, (b.s0 * depth) / 2);
    }
    ctx.globalAlpha = 1;
  };

  const frame = (now: number) => {
    const e = eng.current;
    e.raf = 0;
    const dt = e.lt ? Math.min(0.05, (now - e.lt) / 1000) : 1 / 60;
    e.lt = now;
    e.prox += (e.proxT - e.prox) * (1 - Math.exp(-dt * 9));
    if (Math.abs(e.prox - e.proxT) < 0.002) e.prox = e.proxT;
    e.flash *= Math.exp(-dt * 2.6);
    if (e.flash < 0.01) e.flash = 0;
    const N = e.geo ? e.geo.rings.length : 0;
    let spinning = false;
    for (let k = 0; k < N; k++) {
      if (e.dragging && !e.reduce) {
        const tgt = e.geo!.rings[k].dir * e.prox * (0.25 + 1.2 * (1 - k / N));
        e.vel[k] += (tgt - e.vel[k]) * (1 - Math.exp(-dt * 3));
      } else {
        e.vel[k] *= Math.exp(-dt * 1.8);
        if (Math.abs(e.vel[k]) < 0.004) e.vel[k] = 0;
      }
      e.ang[k] += e.vel[k] * dt;
      if (e.vel[k]) spinning = true;
    }
    drawWell();
    drawBits(now);
    if (e.bits.length > 0 || spinning || e.prox !== e.proxT || e.flash > 0 || e.dragging) e.raf = requestAnimationFrame(frame);
    else e.lt = 0;
  };

  const kick = () => {
    const e = eng.current;
    if (!e.raf) e.raf = requestAnimationFrame(frame);
  };

  const spawn = (id: number, rect: Box) => {
    const e = eng.current;
    const cv = fxRef.current;
    const well = wellRef.current?.getBoundingClientRect();
    if (!cv || !well) return 0;
    const box = cv.getBoundingClientRect();
    const w = Math.round(box.width * e.dpr), h = Math.round(box.height * e.dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    e.cx = well.left + well.width / 2 - box.left;
    e.cy = well.top + well.height / 2 - box.top;
    const cell = Math.max(7, Math.sqrt((rect.width * rect.height) / 40));
    const cols = Math.max(2, Math.round(rect.width / cell));
    const rows = Math.max(2, Math.round(rect.height / cell));
    const cw = rect.width / cols, ch = rect.height / rows;
    const rnd = prng(id * 977 + 1);
    const raw: { r: number; a: number; f: number }[] = [];
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const x = rect.left - box.left + (i + 0.5) * cw - e.cx;
        const y = rect.top - box.top + (j + 0.5) * ch - e.cy;
        raw.push({ r: Math.hypot(x, y), a: Math.atan2(y, x), f: Math.floor(rnd() * 5) });
      }
    raw.sort((p, q) => p.r - q.r);
    const now = performance.now();
    const s0 = Math.min(cw, ch) * 0.82;
    raw.forEach((p, k) => e.bits.push({ id, r0: Math.max(p.r, 1), a0: p.a, s0, f: p.f, t0: now + k * 8, dur: 820 }));
    kick();
    return raw.length * 8 + 820;
  };

  const snapshot = () => {
    const m = new Map<number, DOMRect>();
    itemRefs.current.forEach((el, id) => { if (el) m.set(id, el.getBoundingClientRect()); });
    flipRef.current = m;
  };

  const archive = (id: number, rect: Box) => {
    const e = eng.current;
    if (e.gone.has(id)) return;
    snapshot();
    e.gone.add(id);
    setGone((g) => [...g, id]);
    const span = e.reduce ? 0 : spawn(id, rect);
    later(() => {
      if (!e.gone.has(id)) return;
      e.arrived.add(id);
      if (!e.reduce) {
        // Follow-through: the rings flash aurora, kick into a spin and coast to rest.
        e.flash = 1;
        e.geo?.rings.forEach((ring, k) => { e.vel[k] += ring.dir * (2.6 - k * 0.14); });
        holeRef.current?.animate(
          [{ transform: "scale(1)" }, { transform: "scale(.92)", offset: 0.25 }, { transform: "scale(1)" }],
          { duration: 480, easing: "cubic-bezier(.34,1.56,.64,1)" },
        );
      }
      setArrived(e.arrived.size);
      setSay(`${LABELS[id]} archived`);
      kick();
    }, Math.max(0, span * 0.62));
  };

  const bringBack = () => {
    const e = eng.current;
    const ids = [...e.gone];
    if (!ids.length) return;
    snapshot();
    e.gone.clear();
    e.arrived.clear();
    e.bits = [];
    focusRef.current = ids[0];
    setGone([]);
    setArrived(0);
    setSay(`${ids.length} restored`);
    if (!e.reduce) {
      setBack(ids);
      later(() => setBack([]), 520 + ids.length * 40);
    }
    kick();
  };

  useEffect(() => {
    const e = eng.current;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    e.reduce = mq.matches;
    e.dpr = Math.min(2, window.devicePixelRatio || 1);
    e.geo = build();
    e.ang = e.geo.rings.map(() => 0);
    e.vel = e.geo.rings.map(() => 0);
    const cv = wellRef.current;
    if (cv?.parentElement) e.pal = palette(cv.parentElement);
    if (cv) { cv.width = Math.round(D * e.dpr); cv.height = Math.round(D * e.dpr); }
    const onChange = () => { e.reduce = mq.matches; };
    mq.addEventListener("change", onChange);
    kick();
    return () => {
      mq.removeEventListener("change", onChange);
      cancelAnimationFrame(e.raf);
      e.raf = 0;
      e.timers.forEach(clearTimeout);
      e.timers.clear();
    };
  }, []);

  // The count rolls: the old value leaves while the new one springs in.
  useEffect(() => {
    setShown((s) => (s.cur === total ? s : { cur: total, prev: s.cur }));
  }, [total]);

  useEffect(() => {
    if (restore === restoreSeen.current) return;
    restoreSeen.current = restore;
    bringBack();
  }, [restore]);

  // After the list changes: slide the neighbours into place (FLIP), then move focus.
  useEffect(() => {
    const e = eng.current;
    const snap = flipRef.current;
    flipRef.current = null;
    if (snap && !e.reduce) {
      snap.forEach((was, id) => {
        const el = itemRefs.current[id];
        if (!el || e.gone.has(id)) return;
        const now = el.getBoundingClientRect();
        const dx = was.left - now.left, dy = was.top - now.top;
        if (Math.abs(dx) + Math.abs(dy) > 0.5)
          el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: 460, delay: 160, fill: "backwards", easing: "cubic-bezier(.22,1,.36,1)" });
      });
    }
    const f = focusRef.current;
    if (f !== null) {
      focusRef.current = null;
      if (f === "hole") holeRef.current?.focus();
      else itemRefs.current[f]?.focus();
    }
  }, [gone]);

  const visible = LABELS.slice(0, count).map((_, i) => i).filter((i) => !gone.includes(i));

  const onDown = (ev: ReactPointerEvent<HTMLButtonElement>, id: number) => {
    if (ev.button !== 0 || dragRef.current) return;
    tapRef.current = ev.pointerType !== "mouse";
    ev.currentTarget.setPointerCapture(ev.pointerId);
    dragRef.current = {
      id, pid: ev.pointerId, sx: ev.clientX, sy: ev.clientY, dx: 0, dy: 0,
      base: ev.currentTarget.getBoundingClientRect(), on: false, over: false,
      hist: [{ t: ev.timeStamp, x: ev.clientX, y: ev.clientY }],
    };
  };

  const onMove = (ev: ReactPointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    const well = wellRef.current;
    if (!d || d.pid !== ev.pointerId || !well) return;
    d.dx = ev.clientX - d.sx;
    d.dy = ev.clientY - d.sy;
    if (!d.on) {
      if (Math.hypot(d.dx, d.dy) < 5) return;
      d.on = true;
      eng.current.dragging = true;
      tapRef.current = false;
      setDragging(d.id);
    }
    d.hist.push({ t: ev.timeStamp, x: ev.clientX, y: ev.clientY });
    while (d.hist.length > 2 && ev.timeStamp - d.hist[0].t > 100) d.hist.shift();
    const w = well.getBoundingClientRect();
    const wx = w.left + w.width / 2, wy = w.top + w.height / 2;
    const ix = d.base.left + d.base.width / 2 + d.dx, iy = d.base.top + d.base.height / 2 + d.dy;
    const dist = Math.hypot(wx - ix, wy - iy);
    const p = clamp01(1 - (dist - D * 0.18) / (D * 1.15));
    d.over = dist < D / 2 - 4;
    eng.current.proxT = d.over ? 1 : p * 0.85;
    // The item follows the pointer and stretches toward the hole as it gets close.
    const th = Math.atan2(wy - iy, wx - ix);
    const p2 = eng.current.reduce ? 0 : p * p;
    ev.currentTarget.style.transform =
      `translate(${d.dx}px,${d.dy}px) rotate(${th}rad) scale(${1 + 0.22 * p2},${1 - 0.14 * p2}) rotate(${-th}rad)`;
    ev.currentTarget.style.opacity = String(1 - 0.3 * p2);
    kick();
  };

  const release = (el: HTMLButtonElement, cancel: boolean) => {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d || !d.on) return;
    const e = eng.current;
    e.dragging = false;
    e.proxT = 0;
    setDragging(null);
    kick();
    const rect = { left: d.base.left + d.dx, top: d.base.top + d.dy, width: d.base.width, height: d.base.height };
    if (!cancel) {
      if (d.over) return archive(d.id, rect);
      const w = wellRef.current?.getBoundingClientRect();
      const first = d.hist[0], end = d.hist[d.hist.length - 1];
      const dt = Math.max(16, end.t - first.t);
      const vx = (end.x - first.x) / dt, vy = (end.y - first.y) / dt;
      const speed = Math.hypot(vx, vy);
      if (flick && w && speed > 0.4) {
        const tx = w.left + w.width / 2 - (rect.left + rect.width / 2);
        const ty = w.top + w.height / 2 - (rect.top + rect.height / 2);
        if ((vx * tx + vy * ty) / (speed * Math.hypot(tx, ty)) > 0.86) return archive(d.id, rect);
      }
    }
    const from = el.style.transform;
    const fade = el.style.opacity || "1";
    el.style.transform = "";
    el.style.opacity = "";
    if (from && !e.reduce)
      el.animate([{ transform: from, opacity: fade }, { transform: "none", opacity: 1 }], { duration: 460, easing: "cubic-bezier(.34,1.56,.64,1)" });
  };

  const drop = (el: HTMLButtonElement, id: number) => {
    const at = visible.indexOf(id);
    focusRef.current = visible[at + 1] ?? visible[at - 1] ?? "hole";
    archive(id, el.getBoundingClientRect());
  };

  const onItemClick = (ev: MouseEvent<HTMLButtonElement>, id: number) => {
    // Keyboard, or a finger tap that throws the item in; a mouse has to drag or throw it.
    if (ev.detail === 0) drop(ev.currentTarget, id);
    else if (tapRef.current) archive(id, ev.currentTarget.getBoundingClientRect());
    tapRef.current = false;
  };

  const onItemKey = (ev: KeyboardEvent<HTMLButtonElement>, id: number) => {
    const at = visible.indexOf(id);
    if (ev.key === "Escape" && dragRef.current?.on) {
      ev.preventDefault();
      release(ev.currentTarget, true);
      return;
    }
    if (ev.key === "Delete" || ev.key === "Backspace") {
      ev.preventDefault();
      drop(ev.currentTarget, id);
      return;
    }
    const move: Record<string, number> = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: visible.length - 1 };
    if (ev.key in move) {
      ev.preventDefault();
      itemRefs.current[visible[(move[ev.key] + visible.length) % visible.length]]?.focus();
    }
  };

  const can = gone.length > 0;
  const up = shown.prev === null || shown.prev < shown.cur;

  return (
    <div role="region" aria-label="Archive" className={`maito-event-horizon-bin-root${className ? ` ${className}` : ""}`}>
      <ul className="maito-event-horizon-bin-list">
        {visible.map((id) => (
          <li key={id} className="maito-event-horizon-bin-slot">
            <button
              type="button"
              ref={(el) => { itemRefs.current[id] = el; }}
              aria-keyshortcuts="Delete"
              className={[
                "maito-event-horizon-bin-item",
                dragging === id ? "maito-event-horizon-bin-lifted" : "",
                back.includes(id) ? "maito-event-horizon-bin-back" : "",
              ].filter(Boolean).join(" ")}
              style={{ "--ehb-i": Math.max(0, back.indexOf(id)) } as CSSProperties}
              onPointerDown={(ev) => onDown(ev, id)}
              onPointerMove={onMove}
              onPointerUp={(ev) => release(ev.currentTarget, false)}
              onPointerCancel={(ev) => release(ev.currentTarget, true)}
              onClick={(ev) => onItemClick(ev, id)}
              onKeyDown={(ev) => onItemKey(ev, id)}
            >
              {LABELS[id]}
            </button>
          </li>
        ))}
      </ul>
      <div className="maito-event-horizon-bin-well">
        <canvas ref={wellRef} className="maito-event-horizon-bin-rings" aria-hidden="true" />
        <button
          ref={holeRef}
          type="button"
          className={`maito-event-horizon-bin-hole${can ? " maito-event-horizon-bin-can" : ""}`}
          aria-disabled={!can}
          aria-label={can ? "Restore archived items" : `${total} archived`}
          onClick={bringBack}
        >
          <span className="maito-event-horizon-bin-count" style={{ "--ehb-dir": up ? 1 : -1 } as CSSProperties} aria-hidden="true">
            {shown.prev !== null && (
              <span key={`o${shown.cur}`} className="maito-event-horizon-bin-out">{shown.prev}</span>
            )}
            <span key={`n${shown.cur}`} className={shown.prev !== null ? "maito-event-horizon-bin-in" : undefined}>{shown.cur}</span>
          </span>
        </button>
      </div>
      <canvas ref={fxRef} className="maito-event-horizon-bin-fx" aria-hidden="true" />
      <p className="maito-event-horizon-bin-sr" aria-live="polite">{say}</p>
    </div>
  );
}
