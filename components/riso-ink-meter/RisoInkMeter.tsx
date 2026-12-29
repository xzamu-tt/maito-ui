// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import "./RisoInkMeter.css";
import "../../tokens.css";

const P = "maito-riso-ink-meter-";
const CELL = 5, BAND = 64, PAD = 26, RUBBER = 0.3;

/* fixed grain per cell, so the dots never line up like a grid */
const hash = (i: number, j: number) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

export type RisoInkMeterProps = {
  /** Amount used. */
  value?: number;
  /** Capacity of the tank. */
  max?: number;
  /** Unit after the number. */
  unit?: string;
  onChange?: (value: number) => void;
  className?: string;
};

export function RisoInkMeter({
  value = 38,
  max = 50,
  unit = "GB",
  onChange,
  className,
}: RisoInkMeterProps) {
  const total = Math.max(1, max);
  const clamp = (n: number) => Math.max(0, Math.min(total, Math.round(n)));
  const [used, setUsed] = useState(() => clamp(value));
  const [shown, setShown] = useState(() => clamp(value));
  const [held, setHeld] = useState(false);
  const [touch, setTouch] = useState(false);
  const finger = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const chipRef = useRef<HTMLDivElement>(null);
  const sim = useRef({ W: 0, H: 0, level: 0, vel: 0, goal: 0, shown: 0, raf: 0, drag: false, y0: 0, l0: 0, py: 0, pt: 0, ink: ["", "", ""] });
  const runRef = useRef<() => void>(() => {});
  const usedRef = useRef(used);
  usedRef.current = used;
  const totalRef = useRef(total);
  totalRef.current = total;

  useEffect(() => { setUsed(clamp(value)); }, [value, total]); // eslint-disable-line react-hooks/exhaustive-deps

  /* canvas: halftone dots rise from the bottom and thin out toward a wavy shoreline */
  useEffect(() => {
    const cv = cvRef.current, root = rootRef.current, ctx = cv?.getContext("2d");
    if (!cv || !root || !ctx) return;
    const s = sim.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const paint = (t = 0) => {
      const { W, H } = s;
      if (!W) return;
      const edge = H - s.level * H;
      const wave = Math.min(9, Math.abs(s.vel) * 0.9);
      ctx.clearRect(0, 0, W, H);
      const g = ctx.createLinearGradient(0, edge - 8, 0, edge + H * 0.85);
      g.addColorStop(0, s.ink[0]); g.addColorStop(0.28, s.ink[1]); g.addColorStop(1, s.ink[2]);
      ctx.fillStyle = g; ctx.beginPath();
      const cols = Math.ceil(W / CELL), rows = Math.ceil(H / CELL);
      for (let i = 0; i <= cols; i++) {
        const cx = i * CELL + CELL / 2;
        const e = edge + Math.sin(cx * 0.045 + 1.3) * 3 + Math.sin(cx * 0.11 + 4.1) * 1.5 + Math.sin(cx * 0.06 - t * 0.006) * wave;
        for (let j = 0; j <= rows; j++) {
          const cy = j * CELL + CELL / 2;
          let a = (cy - e) / BAND + (hash(i, j) - 0.5) * 0.16;
          if (a <= 0.04) continue;
          if (a > 1) a = 1;
          const r = CELL * 0.7 * Math.sqrt(a);
          ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, 6.2832);
        }
      }
      ctx.fill();
      /* the readout rides the shoreline and stretches past the limits with the drag */
      const over = s.level - clamp01(s.level);
      const y = Math.max(PAD, Math.min(H - PAD, edge)) - over * H;
      if (chipRef.current) chipRef.current.style.transform = `translate(-50%,${y.toFixed(1)}px) translateY(-50%)`;
    };
    const loop = (t: number) => {
      if (s.drag) s.vel *= 0.82;
      else {
        /* soft spring toward the goal */
        s.vel = s.vel * 0.86 + (s.goal - s.level) * 0.018 * s.H;
        s.level += s.vel / s.H;
      }
      const target = usedRef.current;
      const v = s.shown + (target - s.shown) * 0.16;
      s.shown = Math.abs(v - target) < 0.4 ? target : v;
      setShown(Math.round(s.shown));
      const calm = Math.abs(s.vel) < 0.02 && s.shown === target;
      if (calm && (s.drag || Math.abs(s.goal - s.level) < 0.0005)) {
        if (!s.drag) s.level = s.goal;
        s.vel = 0; paint(t); s.raf = 0; return;
      }
      paint(t);
      s.raf = requestAnimationFrame(loop);
    };
    const run = () => {
      if (still.matches || !s.H) {
        if (!s.drag) s.level = s.goal;
        s.vel = 0; s.shown = usedRef.current; setShown(usedRef.current); paint(); return;
      }
      if (!s.raf) s.raf = requestAnimationFrame(loop);
    };
    const measure = () => {
      const r = root.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
      if (w === s.W && h === s.H) return;
      const probe = getComputedStyle(cv), dpr = Math.min(2, window.devicePixelRatio || 1);
      // resolve var() and color-mix() to a plain color the canvas can parse
      s.ink = ["--rim-haze", "--rim-orchid", "--rim-indigo"].map((k) => { cv.style.color = `var(${k})`; const v = probe.color; cv.style.color = ""; return v; });
      s.W = w; s.H = h;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint();
    };
    runRef.current = run;
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    ro?.observe(root);
    measure();
    run();
    return () => { ro?.disconnect(); cancelAnimationFrame(s.raf); s.raf = 0; };
  }, []);

  /* new amount: a small dip the other way, then the ink springs to its level and the number rolls there */
  useEffect(() => {
    const s = sim.current;
    if (s.drag) return;
    s.goal = used / total;
    if (!s.raf && s.H && Math.abs(s.goal - s.level) > 0.001) s.vel -= Math.sign(s.goal - s.level) * 1.5;
    runRef.current();
  }, [used, total]);

  const commit = (n: number) => {
    if (n === usedRef.current) return;
    usedRef.current = n;
    setUsed(n);
    onChange?.(n);
  };
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    const big = Math.max(1, Math.round(total / 10));
    const d = e.key === "ArrowUp" || e.key === "ArrowRight" ? 1 : e.key === "ArrowDown" || e.key === "ArrowLeft" ? -1
      : e.key === "PageUp" ? big : e.key === "PageDown" ? -big : e.key === "Home" ? -total : e.key === "End" ? total : 0;
    if (!d) return;
    e.preventDefault();
    commit(clamp(used + d));
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    finger.current = e.pointerType === "touch";
    setTouch(finger.current);
    /* a finger drags only from the pill; elsewhere it scrolls the page, and a tap sets the level */
    if (e.button !== 0 || !s.H || (finger.current && !chipRef.current?.contains(e.target as Node))) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    s.drag = true; s.y0 = e.clientY; s.l0 = s.level; s.py = e.clientY; s.pt = e.timeStamp; s.vel = 0;
    setHeld(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (!s.drag) return;
    /* the shoreline follows the pointer 1:1 and rubber-bands past empty and full */
    const raw = s.l0 - (e.clientY - s.y0) / s.H;
    s.level = raw < 0 ? raw * RUBBER : raw > 1 ? 1 + (raw - 1) * RUBBER : raw;
    const dt = Math.max(1, e.timeStamp - s.pt);
    s.vel = s.vel * 0.4 + ((s.py - e.clientY) / dt) * 16.7 * 0.6;
    s.py = e.clientY; s.pt = e.timeStamp;
    commit(Math.round(clamp01(raw) * totalRef.current));
    runRef.current();
  };
  const onUp = () => {
    const s = sim.current;
    if (!s.drag) return;
    s.drag = false;
    s.goal = usedRef.current / totalRef.current;
    s.vel = Math.max(-26, Math.min(26, s.vel));
    setHeld(false);
    runRef.current();
  };

  const onTap = (e: MouseEvent<HTMLDivElement>) => {
    if (!finger.current || e.detail === 0 || chipRef.current?.contains(e.target as Node)) return;
    const r = e.currentTarget.getBoundingClientRect();
    commit(Math.round(clamp01((r.bottom - e.clientY) / r.height) * totalRef.current));
  };

  const text = `${used} of ${total} ${unit}`;

  return (
    <div ref={rootRef} className={[`${P}root`, className].filter(Boolean).join(" ")} data-held={held} data-touch={touch} onClick={onTap}
      tabIndex={0} role="slider" aria-label="Amount used" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={total}
      aria-valuenow={used} aria-valuetext={text}
      onKeyDown={onKey} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
      <canvas ref={cvRef} className={`${P}ink`} aria-hidden="true" />
      <div ref={chipRef} className={`${P}chip`} aria-hidden="true">
        <span className={`${P}pill`}><b className={`${P}num`}>{shown}</b>{unit}</span>
      </div>
      <p className={`${P}sr`} aria-live="polite">{text}</p>
    </div>
  );
}
