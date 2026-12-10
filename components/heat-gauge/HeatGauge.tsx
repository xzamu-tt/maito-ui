// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./HeatGauge.css";
import "../../tokens.css";

const P = "maito-heat-gauge-";

const LEVELS = 48;
const WAVE = 620, WAVE_DELAY = 80, DIP = 140, RING = 10, POP = 180, BOIL = 1300;
const STIFF = 170, DAMP = 17;
const W0 = (2 * Math.PI) / 10;
const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/* arrival spring: cubic-bezier(.34,1.56,.64,1) approximated for canvas */
const back = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

type Dot = { x: number; y: number; mask: number; jit: number; dist: number; ring: number };
type Api = { to: (v: number, wave: boolean) => void; drag: (level: number) => void };

export type HeatGaugeProps = {
  /** Value from 0 to 100. */
  value?: number;
  /** Label above the number. */
  title?: string;
  /** Space between dots, in pixels. */
  pitch?: number;
};

export function HeatGauge({ value = 64, title = "Load", pitch = 6 }: HeatGaugeProps) {
  const [val, setVal] = useState(clamp(value));
  const [shown, setShown] = useState(clamp(value));
  const [live, setLive] = useState("");
  const [held, setHeld] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  /* the canvas loop owns the motion; React state stays the source of truth */
  const api = useRef<Api | null>(null);
  const grab = useRef<{ id: number; x: number; from: number; raw: number } | null>(null);

  useEffect(() => { setVal(clamp(value)); }, [value]);

  useEffect(() => {
    const el = rootRef.current, canvas = canvasRef.current, core = coreRef.current;
    if (!el || !canvas || !core) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");

    /* ramp from the piece tokens: haze -> orchid -> indigo */
    const css = getComputedStyle(el);
    /* tokens can be color-mix() or oklch(): the browser computes each one, one painted pixel gives the channels */
    const px = document.createElement("canvas");
    px.width = px.height = 1;
    const pctx = px.getContext("2d", { willReadFrequently: true })!;
    const rgb = (name: string) => {
      const probe = document.createElement("i");
      probe.style.cssText = "position:absolute;width:0;height:0;visibility:hidden";
      probe.style.color = `var(${name})`;
      el.appendChild(probe);
      const computed = getComputedStyle(probe).color;
      probe.remove();
      pctx.clearRect(0, 0, 1, 1);
      pctx.fillStyle = computed;
      pctx.fillRect(0, 0, 1, 1);
      const d = pctx.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2]];
    };
    const stops = [rgb("--hg-haze"), rgb("--hg-orchid"), rgb("--hg-indigo")];
    const colors = Array.from({ length: LEVELS }, (_, i) => {
      const p = (i / (LEVELS - 1)) * (stops.length - 1), k = Math.min(stops.length - 2, Math.floor(p)), f = p - k;
      return `rgb(${stops[k].map((c, j) => Math.round(c + (stops[k + 1][j] - c) * f)).join(",")})`;
    });
    const offColor = css.getPropertyValue("--hg-line").trim() || "rgba(17,17,17,.1)";

    let W = 0, H = 0, dots: Dot[] = [];
    let box = { cx: 0, cy: 0, a: 1, b: 1 };
    let level = val / 100, target = level, vel = 0, dragging = false;
    let waveStart = -1, dipStart = -1, hasWave = false;
    let bootStart = performance.now(), boilUntil = bootStart + BOIL, clock = 0, last = bootStart;
    let raf = 0, visible = true, lastShown = -1;

    const layout = () => {
      const r = el.getBoundingClientRect();
      const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
      if (w === W && h === H) return false;
      W = w; H = h;
      const dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const c = core.getBoundingClientRect(), k = r.width ? W / r.width : 1;
      box = { cx: W / 2, cy: H / 2, a: (c.width * k) / 2 + 22, b: (c.height * k) / 2 + 16 };
      const cols = Math.floor(W / pitch), rows = Math.floor(H / pitch);
      const ox = (W - (cols - 1) * pitch) / 2, oy = (H - (rows - 1) * pitch) / 2;
      dots = [];
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const x = ox + i * pitch, y = oy + j * pitch;
        const dx = x - box.cx, dy = y - box.cy;
        const out = (Math.hypot(dx / box.a, dy / box.b) - 1) * Math.min(box.a, box.b);
        const m = clamp01(out / 34);
        const hh = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453;
        dots.push({ x, y, mask: m * m * (3 - 2 * m), jit: hh - Math.floor(hh), dist: Math.hypot(dx, dy), ring: Math.round(Math.hypot(dx, dy) / pitch) });
      }
      return true;
    };

    /* slow blobs; their clock only runs while the gauge is busy */
    const heatAt = (d: Dot, t: number, lv: number) => {
      const n = (Math.sin(d.x * 0.03 + t * W0) + Math.sin(d.y * 0.045 - t * W0 * 0.8 + 1.3)
        + Math.sin((d.x * 0.7 - d.y) * 0.028 + t * W0 * 1.2 + 2.1) + Math.sin(d.dist * 0.035 - t * W0)) / 4;
      const nn = 0.5 + 0.5 * n;
      const edge = Math.min(1, d.dist / (Math.max(W, H) * 0.55));
      return (lv * (0.15 + 1.15 * nn * nn + 0.3 * edge) + (d.jit - 0.5) * 0.1) * d.mask;
    };

    const frame = (now: number) => {
      raf = 0;
      const still = reduce.matches;
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      if (!still && now < boilUntil) clock += dt;

      /* spring toward the target: a new target continues from here, with the speed it has */
      if (!dragging) {
        if (still) { level = target; vel = 0; }
        else {
          for (let s = 0; s < 2; s++) {
            vel += (STIFF * (target - level) - DAMP * vel) * (dt / 2);
            level += vel * (dt / 2);
          }
          if (Math.abs(vel) < 0.002 && Math.abs(target - level) < 0.0005) { level = target; vel = 0; }
        }
      }
      const n = clamp(level * 100);
      if (n !== lastShown) { lastShown = n; setShown(n); }

      if (hasWave && !still && now - dipStart >= WAVE_DELAY) { hasWave = false; waveStart = now; }
      const waveP = waveStart >= 0 && !still ? (now - waveStart) / WAVE : 1;
      if (waveP >= 1) waveStart = -1;
      const waveR = Math.min(box.a, box.b) + waveP * Math.max(W, H) * 0.62;
      const dipP = dipStart >= 0 && !still ? (now - dipStart) / DIP : 1;
      if (dipP >= 1) dipStart = -1;
      /* anticipation: the field draws in before the ripple leaves the middle */
      const dip = dipStart >= 0 ? 1 - 0.22 * Math.sin(Math.PI * dipP) : 1;
      const bootT = still ? Infinity : now - bootStart;

      ctx.clearRect(0, 0, W, H);
      const buckets = new Map<number, Path2D>();
      const off = new Path2D();
      for (let k = 0; k < dots.length; k++) {
        const d = dots[k];
        if (d.mask <= 0.02) continue;
        const t = clamp01((bootT - d.ring * RING) / POP);
        if (t <= 0) continue;
        const on = t >= 1 ? 1 : back(t);
        let v = heatAt(d, clock, level);
        if (waveStart >= 0) v += 0.22 * Math.exp(-((d.dist - waveR) ** 2) / 320) * (1 - waveP) * d.mask;
        if (v < 0.03) { off.moveTo(d.x + 0.75, d.y); off.arc(d.x, d.y, 0.75 * on, 0, 7); continue; }
        const c = Math.min(1, v), idx = Math.round(c * (LEVELS - 1));
        let p = buckets.get(idx);
        if (!p) buckets.set(idx, (p = new Path2D()));
        const r = ((1.5 + 3.5 * Math.min(1.15, v)) / 2) * on * dip;
        p.moveTo(d.x + r, d.y); p.arc(d.x, d.y, r, 0, 7);
      }
      ctx.fillStyle = offColor; ctx.fill(off);
      for (const [idx, p] of buckets) { ctx.fillStyle = colors[idx]; ctx.fill(p); }

      const busy = !still && ((!dragging && (level !== target || vel !== 0)) || hasWave || waveStart >= 0 || dipStart >= 0
        || bootT < 1400 || now < boilUntil);
      if (visible && busy) schedule();
    };
    const schedule = () => { if (!raf) { raf = requestAnimationFrame(frame); } };
    const wake = () => { if (!raf) last = performance.now(); schedule(); };

    api.current = {
      to(v, wave) {
        const now = performance.now();
        dragging = false; target = v / 100; boilUntil = now + BOIL;
        if (wave) { dipStart = now; hasWave = true; }
        wake();
      },
      drag(lv) {
        const now = performance.now();
        /* 1:1 with the pointer; the speed is kept for the release */
        const dt = Math.max(0.008, (now - last) / 1000);
        vel = dragging ? 0.6 * vel + 0.4 * ((lv - level) / dt) : 0;
        vel = Math.max(-4, Math.min(4, vel));
        dragging = true; level = lv; target = clamp01(lv); boilUntil = now + BOIL;
        wake();
      },
    };

    const ro = new ResizeObserver(() => { if (layout()) frame(performance.now()); });
    ro.observe(el);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) wake(); });
    io.observe(el);
    layout();
    wake();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); api.current = null; };
  }, [pitch]);

  const firstVal = useRef(true);
  useEffect(() => {
    if (firstVal.current) { firstVal.current = false; return; }
    if (!grab.current) api.current?.to(val, true);
    const t = setTimeout(() => setLive(`${title} ${val} %`), 500);
    return () => clearTimeout(t);
  }, [val]);

  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 };
    if (e.key in map) { setVal(v => clamp(v + map[e.key])); e.preventDefault(); }
    else if (e.key === "Home") { setVal(0); e.preventDefault(); }
    else if (e.key === "End") { setVal(100); e.preventDefault(); }
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = { id: e.pointerId, x: e.clientX, from: val, raw: val };
    setHeld(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const g = grab.current;
    if (!g || g.id !== e.pointerId) return;
    const span = Math.max(120, e.currentTarget.offsetWidth * 0.8);
    const raw = g.from + ((e.clientX - g.x) / span) * 100;
    g.raw = raw;
    /* rubber band past the ends */
    const over = raw < 0 ? raw : raw > 100 ? raw - 100 : 0;
    const band = Math.sign(over) * 14 * (1 - 1 / (Math.abs(over) / 30 + 1));
    api.current?.drag((clamp(raw) + band) / 100);
    setVal(clamp(raw));
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const g = grab.current;
    if (!g || g.id !== e.pointerId) return;
    grab.current = null;
    setHeld(false);
    api.current?.to(clamp(g.raw), true);
  };

  return (
    <div
      ref={rootRef}
      className={`${P}gauge${held ? ` ${P}held` : ""}`}
      role="slider"
      tabIndex={0}
      aria-label={title}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={val}
      aria-valuetext={`${val} %`}
      onKeyDown={onKey}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <canvas ref={canvasRef} className={`${P}canvas`} aria-hidden="true" />
      <div ref={coreRef} className={`${P}core`}>
        <div className={`${P}title`}>{title}</div>
        <div className={`${P}num`} aria-hidden="true">{shown}<span className={`${P}unit`}>%</span></div>
      </div>
      <span className={`${P}sr`} aria-live="polite">{live}</span>
    </div>
  );
}
