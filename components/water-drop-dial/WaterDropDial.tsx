// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./WaterDropDial.css";
import "../../tokens.css";

const P = "maito-water-drop-dial-";
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
const FRAME = 1000 / 60;

type Variant = "focus" | "table";
export type WaterDropScale = { label: string; unit: string; voice: string; values: number[] };
export const DEFAULT_SCALES: Record<Variant, WaterDropScale> = {
  focus: { label: "Focus minutes", unit: "min", voice: "minutes", values: [5, 10, 15, 20, 25, 30, 45, 60, 90, 120] },
  table: { label: "Guests", unit: "guests", voice: "guests", values: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
};

export type WaterDropDialProps = {
  /** Minutes for a focus timer, or guests for a booking. */
  variant?: Variant;
  /** Index of the chosen value, starting at 0. */
  index?: number;
  /** Custom label, unit, spoken unit and values; overrides the variant. */
  scale?: WaterDropScale;
  onChange?: (value: number) => void;
  className?: string;
};

export function WaterDropDial({
  variant = "focus",
  index = 4,
  scale,
  onChange,
  className,
}: WaterDropDialProps) {
  const cfg = scale ?? DEFAULT_SCALES[variant] ?? DEFAULT_SCALES.focus;
  const n = cfg.values.length;
  const clamp = (i: number) => Math.max(0, Math.min(n - 1, Math.round(i)));
  const [idx, setIdx] = useState(() => clamp(index));
  const [dragging, setDragging] = useState(false);
  const [moving, setMoving] = useState(false);
  const [fs, setFs] = useState(64);
  const [ready, setReady] = useState(false);
  const dialRef = useRef<HTMLDivElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLDivElement | null)[]>([]);
  /* pos and vel belong to the tape (in steps); dx and dv to the drop (in px) */
  const sim = useRef({ pos: idx, vel: 0, dx: 0, dv: 0, step: 120, raf: 0, last: 0, acc: 0, drag: null as null | { x: number; p: number; t: number; far: boolean } });
  const idxRef = useRef(idx);
  idxRef.current = idx;
  const byDrag = useRef(false);

  useEffect(() => { setIdx(clamp(index)); }, [index, variant]); // eslint-disable-line react-hooks/exhaustive-deps

  const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* only transform and opacity: the tape slides, the drop leans and squashes */
  const paint = () => {
    const s = sim.current;
    nodes.current.forEach((el, k) => {
      if (!el) return;
      const d = k - s.pos;
      el.style.transform = `translate(calc(${(d * s.step).toFixed(2)}px - 50%),-50%)`;
      const b = el.lastElementChild as HTMLElement | null;
      if (b) b.style.opacity = Math.max(0, 1 - Math.abs(d) * 1.6).toFixed(3);
    });
    const q = Math.min(0.1, Math.abs(s.dx) / 110);
    if (dropRef.current) dropRef.current.style.transform = `translateX(${s.dx.toFixed(2)}px) scale(${(1 + q).toFixed(4)},${(1 - q).toFixed(4)})`;
  };

  const run = () => {
    const s = sim.current;
    if (s.raf) return;
    if (still()) { if (!s.drag) s.pos = idxRef.current; s.vel = 0; s.dx = 0; s.dv = 0; paint(); return; }
    setMoving(true);
    s.last = 0;
    s.acc = 0;
    const loop = (now: number) => {
      s.acc = Math.min(4 * FRAME, s.acc + (s.last ? now - s.last : FRAME));
      s.last = now;
      const goal = idxRef.current;
      while (s.acc >= FRAME) {
        s.acc -= FRAME;
        if (s.drag) s.vel *= 0.8;
        else { s.vel = s.vel * 0.78 + (goal - s.pos) * 0.09; s.pos += s.vel; }
        /* the water lags behind the tape, then swings back past centre */
        const pull = Math.max(-12, Math.min(12, -s.vel * s.step * 0.4));
        s.dv = s.dv * 0.72 + (pull - s.dx) * 0.14;
        s.dx += s.dv;
      }
      const calm = Math.abs(s.vel) < 0.001 && Math.abs(s.dx) < 0.05 && Math.abs(s.dv) < 0.05;
      if (calm && (s.drag || Math.abs(goal - s.pos) < 0.001)) {
        if (!s.drag) s.pos = goal;
        s.vel = 0; s.dx = 0; s.dv = 0; s.raf = 0;
        paint();
        setMoving(false);
        return;
      }
      paint();
      s.raf = requestAnimationFrame(loop);
    };
    s.raf = requestAnimationFrame(loop);
  };

  /* size the numbers and the step to the dial width */
  useIso(() => {
    const dial = dialRef.current;
    if (!dial) return;
    const measure = () => {
      const w = dial.clientWidth, f = Math.max(44, Math.min(72, Math.round(w * 0.14)));
      sim.current.step = Math.max(f * 1.9, w * 0.27);
      setFs(f);
      paint();
    };
    measure();
    setReady(true);
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    ro?.observe(dial);
    return () => { ro?.disconnect(); cancelAnimationFrame(sim.current.raf); sim.current.raf = 0; };
  }, []);

  /* a new variant jumps; a new value glides from wherever the tape is */
  const prev = useRef({ idx, variant });
  useIso(() => {
    const p = prev.current, s = sim.current;
    prev.current = { idx, variant };
    if (p.variant !== variant) { s.pos = idx; s.vel = 0; paint(); return; }
    if (p.idx === idx) return;
    onChange?.(cfg.values[idx]);
    /* anticipation: the drop leans toward the incoming number before the tape drags it back */
    if (!byDrag.current) s.dv += Math.sign(idx - p.idx) * 2.4;
    byDrag.current = false;
    run();
  }, [idx, variant]);

  const go = (i: number) => setIdx(clamp(i));

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    s.drag = { x: e.clientX, p: s.pos, t: e.timeStamp, far: false };
    s.vel = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (!s.drag) return;
    if (Math.abs(e.clientX - s.drag.x) > 6) s.drag.far = true;
    /* 1:1 with the pointer, with a rubber band past both ends */
    let raw = s.drag.p - (e.clientX - s.drag.x) / s.step;
    if (raw < 0) raw *= 0.35;
    else if (raw > n - 1) raw = n - 1 + (raw - (n - 1)) * 0.35;
    const dt = Math.max(4, e.timeStamp - s.drag.t);
    s.vel = s.vel * 0.4 + ((raw - s.pos) / dt) * FRAME * 0.6;
    s.drag.t = e.timeStamp;
    s.pos = raw;
    paint();
    run();
  };
  const release = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (!s.drag) return;
    /* a tap picks the number under the finger */
    const box = e.currentTarget.getBoundingClientRect();
    const tap = e.type === "pointerup" && !s.drag.far ? Math.round((e.clientX - box.left - box.width / 2) / s.step) : 0;
    s.drag = null;
    setDragging(false);
    /* the throw keeps its speed and lands on the value it was heading for */
    const to = tap ? clamp(idxRef.current + tap) : clamp(s.pos + s.vel * 6);
    if (to === idxRef.current) run();
    else { byDrag.current = !tap; go(to); }
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const m: Record<string, number> = { ArrowRight: idx + 1, ArrowUp: idx + 1, ArrowLeft: idx - 1, ArrowDown: idx - 1, Home: 0, End: n - 1, PageUp: idx + 3, PageDown: idx - 3 };
    if (e.key in m) { e.preventDefault(); go(m[e.key]); }
  };

  const v = cfg.values[idx];

  return (
    <div ref={dialRef}
      className={[`${P}root`, ready ? `${P}ready` : "", dragging ? `${P}dragging` : "", dragging || moving ? `${P}live` : "", className].filter(Boolean).join(" ")}
      style={{ "--wdd-fs": `${fs}px` } as CSSProperties}
      tabIndex={0} role="slider" aria-label={cfg.label}
      aria-valuemin={cfg.values[0]} aria-valuemax={cfg.values[n - 1]} aria-valuenow={v} aria-valuetext={`${v} ${cfg.voice}`}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={release} onPointerCancel={release} onKeyDown={onKey}>
      <div className={`${P}box`} aria-hidden="true">
        <div className={`${P}lift`}>
          <div className={`${P}drop`} ref={dropRef}>
            <div className={`${P}aurora`} />
            <div className={`${P}core`} />
          </div>
        </div>
        <span className={`${P}unit`}>{cfg.unit}</span>
      </div>
      <div className={`${P}tape`} aria-hidden="true">
        {cfg.values.map((val, k) => (
          <div key={`${variant}-${val}`} className={`${P}n`} ref={(el) => { nodes.current[k] = el; }}>
            <span className={`${P}ghost`}>{val}</span>
            <span className={`${P}bright`}>{val}</span>
          </div>
        ))}
      </div>
      <p className={`${P}sr`} aria-live="polite">{`${v} ${cfg.voice}`}</p>
    </div>
  );
}
