// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import "./LoopTrackDial.css";
import "../../tokens.css";

const p = "maito-loop-track-dial";

export type LoopTrackDialProps = {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  label?: string;
  onChange?: (value: number) => void;
};

const C = 100, R = 78;
const A0 = (3 * Math.PI) / 4, SPAN = (3 * Math.PI) / 2;
const TURN = (2 * Math.PI) / SPAN;
const STIFF = 180, DAMP = 20;

const point = (f: number) => {
  const a = A0 + SPAN * f;
  return [C + R * Math.cos(a), C + R * Math.sin(a)] as const;
};
const ARC = (() => {
  const [x0, y0] = point(0);
  const [x1, y1] = point(1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${R} ${R} 0 1 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
})();
const spot = (f: number) => {
  const [x, y] = point(f);
  return `translate(${x.toFixed(2)} ${y.toFixed(2)})`;
};
const dash = (f: number) => `${Math.min(1, Math.max(0, f)).toFixed(4)} 2`;

function fmt(v: number, step: number) {
  const dec = (String(step).split(".")[1] || "").length;
  const s = Math.abs(v).toFixed(dec);
  return v < 0 ? `−${s}` : s;
}

function reduced() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function LoopTrackDial({
  value,
  defaultValue = 58,
  min = 0,
  max = 100,
  step = 1,
  unit = "%",
  label = "Humidity",
  onChange,
}: LoopTrackDialProps) {
  const uid = useId().replace(/:/g, "");
  const [own, setOwn] = useState(defaultValue);
  const current = Math.min(max, Math.max(min, value ?? own));
  const range = max - min || 1;
  const toF = (v: number) => (v - min) / range;
  const snap = (v: number) => Math.min(max, Math.max(min, Math.round((v - min) / step) * step + min));

  const set = (v: number) => {
    const next = snap(v);
    if (next === current) return;
    if (value === undefined) setOwn(next);
    onChange?.(next);
  };

  // First paint comes from React; after that the frame loop owns these nodes.
  const [init] = useState(() => ({ f: toF(current), text: fmt(current, step) }));
  const live = useRef({ min, range, step });
  live.current = { min, range, step };

  const svgRef = useRef<SVGSVGElement>(null);
  const thumbRef = useRef<SVGGElement>(null);
  const fillRef = useRef<SVGPathElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const run = useRef({ pos: init.f, vel: 0, to: init.f, raf: 0, last: 0, drag: false, catching: false, u: 0 });
  const [held, setHeld] = useState(false);
  const [announce, setAnnounce] = useState("");
  const swipe = useRef<{ x: number; y: number; f: number; tap: number | null; on: boolean } | null>(null);

  /* touch: within 28px of the thumb is its handle */
  const onThumb = (x: number, y: number) => {
    const b = thumbRef.current?.getBoundingClientRect();
    return !!b && Math.hypot(x - b.left - b.width / 2, y - b.top - b.height / 2) <= 28;
  };
  /* only the handle holds the page; everywhere else a vertical swipe scrolls */
  useEffect(() => {
    const svg = svgRef.current;
    const hold = (e: TouchEvent) => { if (onThumb(e.touches[0].clientX, e.touches[0].clientY)) e.preventDefault(); };
    svg?.addEventListener("touchstart", hold, { passive: false });
    return () => svg?.removeEventListener("touchstart", hold);
  }, []);

  const paint = () => {
    const r = run.current;
    const { min: lo, range: span, step: st } = live.current;
    thumbRef.current?.setAttribute("transform", spot(r.pos));
    fillRef.current?.setAttribute("stroke-dasharray", dash(r.pos));
    const f = Math.min(1, Math.max(0, r.pos));
    if (numRef.current) numRef.current.textContent = fmt(lo + Math.round((f * span) / st) * st, st);
  };

  const frame = (now: number) => {
    const r = run.current;
    const dt = Math.min(48, now - (r.last || now - 16)) / 1000;
    r.last = now;
    let moving = true;
    if (r.drag) {
      // 1:1 with the pointer; a press far from the thumb is caught up first.
      const prev = r.pos;
      if (r.catching) {
        r.pos += (r.to - r.pos) * (1 - Math.exp(-dt / 0.045));
        if (Math.abs(r.to - r.pos) < 0.004) r.catching = false;
      } else r.pos = r.to;
      if (dt > 0) r.vel = r.vel * 0.6 + ((r.pos - prev) / dt) * 0.4;
      moving = r.catching;
    } else {
      for (let t = dt; t > 0; t -= 0.004) {
        const h = Math.min(0.004, t);
        r.vel += (STIFF * (r.to - r.pos) - DAMP * r.vel) * h;
        r.pos += r.vel * h;
      }
      if (Math.abs(r.vel) < 0.002 && Math.abs(r.to - r.pos) < 0.0004) {
        r.pos = r.to;
        r.vel = 0;
        moving = false;
      }
    }
    paint();
    r.raf = moving ? requestAnimationFrame(frame) : 0;
  };

  const wake = () => {
    const r = run.current;
    if (r.raf) return;
    r.last = 0;
    r.raf = requestAnimationFrame(frame);
  };

  useEffect(() => {
    const r = run.current;
    if (r.drag) return;
    const to = toF(current);
    if (reduced()) {
      cancelAnimationFrame(r.raf);
      r.raf = 0;
      r.pos = r.to = to;
      r.vel = 0;
      paint();
      return;
    }
    const delta = to - r.pos;
    // Anticipation: a long trip starts with a short move the other way.
    if (to !== r.to && Math.abs(delta) > 0.04) r.vel -= Math.sign(delta) * 2.1 * Math.sqrt(Math.abs(delta));
    r.to = to;
    if (r.pos !== to || r.vel !== 0) wake();
  }, [current, min, max]);

  useEffect(() => () => cancelAnimationFrame(run.current.raf), []);

  // Pointer position along the arc: 0..1 on the track, beyond it inside the gap.
  const pick = (e: PointerEvent<SVGSVGElement>, strict: boolean) => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    if (strict && Math.abs(Math.hypot(pt.x - C, pt.y - C) - R) > 24) return null;
    const a = Math.atan2(pt.y - C, pt.x - C);
    const t = ((((a - A0) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) / SPAN;
    return t > (1 + TURN) / 2 ? t - TURN : t;
  };

  const follow = (u: number) => {
    const r = run.current;
    r.u = u;
    const over = u < 0 ? u : u > 1 ? u - 1 : 0;
    r.to = Math.min(1, Math.max(0, u)) + over * 0.35;
    if (reduced()) {
      r.pos = r.to;
      paint();
    } else wake();
    set(min + Math.min(1, Math.max(0, u)) * range);
  };

  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    const handle = e.pointerType === "touch" && onThumb(e.clientX, e.clientY);
    if (e.pointerType === "touch" && !handle) {
      swipe.current = { x: e.clientX, y: e.clientY, f: toF(current), tap: pick(e, true), on: false };
      return;
    }
    const u = pick(e, !handle);
    if (u === null) return;
    e.preventDefault();
    const r = run.current;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.parentElement?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    r.drag = true;
    r.catching = Math.abs(u - r.pos) > 0.02;
    r.vel = 0;
    setHeld(true);
    follow(u);
  };
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const r = run.current;
    const s = swipe.current;
    if (s) {
      const dx = e.clientX - s.x;
      if (!s.on) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - s.y)) return;
        s.on = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        r.drag = true;
        r.catching = false;
        r.vel = 0;
        setHeld(true);
      }
      follow(Math.min(1, Math.max(0, s.f + dx / 220)));
      return;
    }
    if (!r.drag) return;
    const u = pick(e, false);
    if (u === null || Math.abs(u - r.u) > 0.5) return;
    follow(u);
  };
  const onUp = (e: PointerEvent<SVGSVGElement>) => {
    const r = run.current;
    const s = swipe.current;
    swipe.current = null;
    /* a tap on the track sends the thumb there */
    if (s && !s.on && s.tap !== null && e.type === "pointerup" && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 10) {
      set(min + Math.min(1, Math.max(0, s.tap)) * range);
    }
    if (!r.drag) return;
    r.drag = false;
    r.catching = false;
    setHeld(false);
    // Release keeps the drag speed and springs onto the snapped value.
    r.to = toF(current);
    r.vel = Math.max(-3, Math.min(3, r.vel));
    if (reduced()) {
      r.pos = r.to;
      r.vel = 0;
      paint();
    } else wake();
    setAnnounce(`${fmt(current, step)} ${unit}`);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, number | undefined> = {
      ArrowRight: current + step,
      ArrowUp: current + step,
      ArrowLeft: current - step,
      ArrowDown: current - step,
      PageUp: current + step * 10,
      PageDown: current - step * 10,
      Home: min,
      End: max,
    };
    const next = map[e.key];
    if (next === undefined) return;
    e.preventDefault();
    set(next);
  };

  return (
    <div className={p}>
      <div
        className={`${p}-stage`}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={current}
        aria-valuetext={`${fmt(current, step)} ${unit}`}
        data-held={held}
        onKeyDown={onKey}
      >
        <svg
          ref={svgRef}
          className={`${p}-svg`}
          viewBox="0 0 200 200"
          aria-hidden="true"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <defs>
            <linearGradient id={`${uid}-aurora`} gradientUnits="userSpaceOnUse" x1="22" y1="150" x2="178" y2="60">
              <stop offset="0" className={`${p}-stop-a`} />
              <stop offset=".5" className={`${p}-stop-b`} />
              <stop offset="1" className={`${p}-stop-c`} />
            </linearGradient>
          </defs>
          <path d={ARC} className={`${p}-track`} />
          <path
            ref={fillRef}
            d={ARC}
            pathLength={1}
            className={`${p}-fill`}
            stroke={`url(#${uid}-aurora)`}
            strokeDasharray={dash(init.f)}
          />
          <g ref={thumbRef} transform={spot(init.f)}>
            <g className={`${p}-thumb`}>
              <circle r="12" className={`${p}-knob`} />
              <circle r="4" className={`${p}-dot`} />
            </g>
          </g>
        </svg>
        <div className={`${p}-read`} aria-hidden="true">
          <span className={`${p}-num`}>
            <span ref={numRef} suppressHydrationWarning>{init.text}</span>
            <span className={`${p}-unit`}>{unit}</span>
          </span>
          <span className={`${p}-label`}>{label}</span>
        </div>
      </div>
      <div className={`${p}-nudge`}>
        {([["Decrease", -1, "M5 12h14"], ["Increase", 1, "M5 12h14M12 5v14"]] as const).map(([name, dir, d]) => (
          <button key={name} type="button" aria-label={name} disabled={dir < 0 ? current <= min : current >= max}
            onClick={() => { set(current + dir * step); setAnnounce(`${fmt(snap(current + dir * step), step)} ${unit}`); }}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d={d} /></svg>
          </button>
        ))}
      </div>
      <div className={`${p}-sr`} aria-live="polite">{announce}</div>
    </div>
  );
}

export default LoopTrackDial;
