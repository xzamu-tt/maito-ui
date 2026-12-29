// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./WaterLevelMeter.css";
import "../../tokens.css";

export type WaterLevelMeterSize = "tall" | "short";

const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
/* past a limit the drag gives way, up to 8 points */
const give = (o: number) => (o * 8) / (o + 16);
const band = (raw: number) => (raw > 100 ? 100 + give(raw - 100) : raw < 0 ? -give(-raw) : raw);

const PERIOD = 320;
const HEAD = 14;
/* one fixed wave, surface at y = 0; only its transform ever changes */
const WAVE = (() => {
  let d = "";
  for (let x = -PERIOD; x <= 1280; x += 8) {
    const k = (x / PERIOD) * Math.PI * 2;
    d += (d ? "L" : "M") + x + "," + (-9 * (0.5 * Math.sin(k + 1.6) + 0.18 * Math.sin(2 * k + 0.4))).toFixed(1);
  }
  return d + "L1280,2400L" + -PERIOD + ",2400Z";
})();

export function WaterLevelMeter({
  value = 68,
  size = "tall",
  label = "Storage",
}: {
  value?: number;
  size?: WaterLevelMeterSize;
  label?: string;
}) {
  const uid = "maito-wlm" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const [level, setLevel] = useState(clamp(value));
  const [shown, setShown] = useState(clamp(value));
  const [pressed, setPressed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const wave = useRef<SVGPathElement>(null);
  const body = useRef<SVGGElement>(null);
  const sim = useRef({ seen: clamp(value), vel: 0, goal: clamp(value), slosh: 0, phase: 0, t0: 0, raf: 0, H: 0, drag: false, first: true, top: 0, grab: 0, tap: null as null | { id: number; x: number; y: number } });
  const grip = useRef<HTMLSpanElement>(null);

  useEffect(() => setLevel(clamp(value)), [value]);

  const draw = () => {
    const s = sim.current;
    if (!s.H) return;
    const y = (s.H - (s.seen / 100) * (s.H - HEAD)).toFixed(2);
    const amp = (s.H < 220 ? 0.7 : 1) * (0.3 + 0.7 * s.slosh);
    wave.current?.setAttribute("transform", `translate(${(-(s.phase % PERIOD)).toFixed(2)} ${y}) scale(1 ${amp.toFixed(3)})`);
    body.current?.setAttribute("transform", `translate(0 ${y})`);
    if (grip.current) grip.current.style.transform = `translateY(${Math.max(0, Math.min(s.H - 44, Number(y) - 22)).toFixed(2)}px)`;
    setShown(clamp(s.seen));
  };

  /* one frame: spring the level, let the surface slosh with its speed, then calm */
  const frame = (t: number) => {
    const s = sim.current;
    let dt = Math.min(0.05, (t - s.t0) / 1000);
    s.t0 = t;
    if (reduced()) {
      s.seen = s.goal; s.vel = 0; s.slosh = 0; s.raf = 0;
      draw();
      return;
    }
    /* held: a stiff, critically damped follow (1:1, keeps velocity); free: one soft overshoot */
    const k = s.drag ? 900 : 120, c = s.drag ? 60 : 13;
    const want = Math.min(1, Math.abs(s.vel) / 70);
    s.slosh += (want - s.slosh) * (want > s.slosh ? 14 : 3.5) * dt;
    s.phase += dt * s.slosh * 110;
    while (dt > 0) {
      const h = Math.min(dt, 0.008);
      s.vel += ((s.goal - s.seen) * k - s.vel * c) * h;
      s.seen += s.vel * h;
      dt -= h;
    }
    const rest = !s.drag && Math.abs(s.goal - s.seen) < 0.05 && Math.abs(s.vel) < 0.05 && s.slosh < 0.01;
    if (rest) { s.seen = s.goal; s.vel = 0; s.slosh = 0; }
    draw();
    s.raf = rest ? 0 : requestAnimationFrame(frame);
  };

  const kick = () => {
    const s = sim.current;
    if (s.raf) return;
    s.t0 = performance.now();
    s.raf = requestAnimationFrame(frame);
  };

  useEffect(() => {
    const s = sim.current;
    if (s.first) { s.first = false; return; }
    if (s.drag) return;
    const d = level - s.goal;
    s.goal = level;
    /* anticipation: from rest, a small counter-move before the main one */
    if (Math.abs(s.vel) < 2 && !reduced()) s.vel -= Math.sign(d) * Math.min(Math.abs(d), 30) * 1.4;
    kick();
  }, [level]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => {
      const H = el.clientHeight;
      if (H === sim.current.H) return;
      sim.current.H = H;
      draw();
    };
    read();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(read) : null;
    ro?.observe(el);
    return () => { ro?.disconnect(); cancelAnimationFrame(sim.current.raf); sim.current.raf = 0; };
  }, []);

  const follow = (clientY: number) => {
    const s = sim.current;
    const raw = ((s.top + s.H - (clientY - s.grab)) / (s.H - HEAD)) * 100;
    s.goal = band(raw);
    setLevel(clamp(raw));
    kick();
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    const r = e.currentTarget.getBoundingClientRect();
    s.top = r.top + (r.height - s.H) / 2;
    const held = !!(e.target as Element).closest(".maito-water-level-meter-grip");
    /* a finger on the card may be starting a scroll: wait for a clean tap */
    if (e.pointerType === "touch" && !held) { s.tap = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; }
    /* the grip is grabbed where it is, so the level never jumps */
    s.grab = held ? e.clientY - (s.top + s.H - (s.seen / 100) * (s.H - HEAD)) : 0;
    s.drag = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    setPressed(true);
    follow(e.clientY);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    const tap = s.tap;
    s.tap = null;
    if (tap && tap.id === e.pointerId) {
      if (e.type === "pointerup" && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 10) {
        s.grab = 0;
        setLevel(clamp(((s.top + s.H - e.clientY) / (s.H - HEAD)) * 100));
      }
      return;
    }
    if (!s.drag) return;
    s.drag = false;
    s.goal = Math.max(0, Math.min(100, Math.round(s.goal)));
    s.vel = Math.max(-400, Math.min(400, s.vel));
    setPressed(false);
    kick();
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const steps: Record<string, number> = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 };
    if (e.key in steps) setLevel(v => clamp(v + steps[e.key]));
    else if (e.key === "Home") setLevel(0);
    else if (e.key === "End") setLevel(100);
    else return;
    e.preventDefault();
  };

  const text = (cls: string) => (
    <g className={cls}>
      <text className="maito-water-level-meter-title" x="20" y="34">{label}</text>
      <text className="maito-water-level-meter-figure" x="20" y="72">{shown}<tspan className="maito-water-level-meter-unit" dx="3">%</tspan></text>
    </g>
  );

  return (
    <div
      ref={box}
      className={"maito-water-level-meter" + (size === "short" ? " maito-water-level-meter-short" : "") + (pressed ? " maito-water-level-meter-press" : "")}
      tabIndex={0}
      role="slider"
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={level}
      aria-valuetext={`${level}%`}
      onPointerDown={onDown}
      onPointerMove={e => { if (sim.current.drag) follow(e.clientY); }}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onKeyDown={onKey}
    >
      <svg className="maito-water-level-meter-svg" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}g`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-10" y2="380">
            <stop className="maito-water-level-meter-stop-a" offset="0" />
            <stop className="maito-water-level-meter-stop-b" offset=".42" />
            <stop className="maito-water-level-meter-stop-c" offset=".86" />
            <stop className="maito-water-level-meter-stop-d" offset="1" />
          </linearGradient>
          <clipPath id={`${uid}c`}><path ref={wave} d={WAVE} transform="translate(0 4000)" /></clipPath>
        </defs>
        {text("maito-water-level-meter-above")}
        <g clipPath={`url(#${uid}c)`}>
          <g ref={body} transform="translate(0 4000)">
            <rect x="0" y="-20" width="100%" height="2400" fill={`url(#${uid}g)`} />
          </g>
          {text("maito-water-level-meter-below")}
        </g>
      </svg>
      <span ref={grip} className="maito-water-level-meter-grip" aria-hidden="true" />
    </div>
  );
}
