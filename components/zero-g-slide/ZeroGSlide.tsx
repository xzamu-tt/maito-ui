// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import "./ZeroGSlide.css";
import "../../tokens.css";

const s = {
  root: "maito-zero-g-slide",
  track: "maito-zero-g-slide-track",
  fill: "maito-zero-g-slide-fill",
  label: "maito-zero-g-slide-label",
  done: "maito-zero-g-slide-done",
  thumb: "maito-zero-g-slide-thumb",
  knob: "maito-zero-g-slide-knob",
  icon: "maito-zero-g-slide-icon",
  arrow: "maito-zero-g-slide-arrow",
  check: "maito-zero-g-slide-check",
  sr: "maito-zero-g-slide-sr",
};

type Phase = "idle" | "drag" | "float" | "return" | "done";

export type ZeroGSlideProps = {
  /** Text inside the rail. */
  label?: string;
  /** Text shown once the action is confirmed. */
  doneLabel?: string;
  /** Spoken name of the slider; defaults to the label. */
  ariaLabel?: string;
  /** Point of no return, 0–1 of the rail. */
  threshold?: number;
  disabled?: boolean;
  /** Counter: each increase sends the knob back to the start. */
  reset?: number;
  onConfirm?: () => void;
  className?: string;
};

/* Stiffness / damping per role: the return is brisk, the float is a slow drift. */
const RETURN = { k: 170, c: 20 };
const FLOAT = { k: 38, c: 9 };
const reducedMotion = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function ZeroGSlide({
  label = "Slide to confirm",
  doneLabel = "Confirmed",
  ariaLabel = "",
  threshold = 0.7,
  disabled = false,
  reset = 0,
  onConfirm = undefined,
  className = "",
}: ZeroGSlideProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [value, setValue] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const geo = useRef({ max: 0, pad: 0 });
  const live = useRef({ x: 0, v: 0, target: 0, k: 0, c: 0, raf: 0, last: 0, phase: "idle" as Phase });
  const drag = useRef({ id: -1, p0: 0, x0: 0, lastX: 0, lastT: 0 });
  const confirmRef = useRef(onConfirm);
  confirmRef.current = onConfirm;

  const go = useCallback((p: Phase) => {
    live.current.phase = p;
    if (rootRef.current) rootRef.current.dataset.phase = p;
    setPhase(p);
  }, []);

  const paint = useCallback((x: number) => {
    const { max, pad } = geo.current;
    live.current.x = x;
    const shown = clamp(x, 1 - pad, max + pad - 1);
    if (thumbRef.current) thumbRef.current.style.transform = `translate3d(${shown}px,0,0)`;
    const p = max ? clamp(x / max, 0, 1) : 0;
    if (labelRef.current) labelRef.current.style.opacity = String(clamp(1 - p * 1.6, 0, 1));
    setValue(Math.round(p * 100));
  }, []);

  const rest = useCallback(() => {
    const l = live.current;
    l.raf = 0;
    l.v = 0;
    paint(l.target);
    if (l.phase === "float") {
      go("done");
      confirmRef.current?.();
    } else if (l.phase === "return") go("idle");
  }, [go, paint]);

  /* Spring from the current position and velocity, so any new target continues the move. */
  const springTo = useCallback((target: number, cfg: { k: number; c: number }) => {
    const l = live.current;
    l.target = target;
    l.k = cfg.k;
    l.c = cfg.c;
    if (reducedMotion()) {
      cancelAnimationFrame(l.raf);
      rest();
      return;
    }
    if (l.raf) return;
    l.last = 0;
    const step = (t: number) => {
      const dt = l.last ? Math.min(0.032, (t - l.last) / 1000) : 0.016;
      l.last = t;
      l.v += (-l.k * (l.x - l.target) - l.c * l.v) * dt;
      const x = l.x + l.v * dt;
      if (Math.abs(x - l.target) < 0.3 && Math.abs(l.v) < 6) {
        rest();
        return;
      }
      paint(x);
      l.raf = requestAnimationFrame(step);
    };
    l.raf = requestAnimationFrame(step);
  }, [paint, rest]);

  const stop = useCallback(() => {
    cancelAnimationFrame(live.current.raf);
    live.current.raf = 0;
  }, []);

  const confirm = useCallback(() => {
    go("float");
    live.current.v = clamp(live.current.v, -400, 900);
    springTo(geo.current.max, FLOAT);
  }, [go, springTo]);

  const settle = useCallback(() => {
    go("return");
    springTo(0, RETURN);
  }, [go, springTo]);

  const measure = useCallback(() => {
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!track || !thumb) return;
    const pad = thumb.offsetLeft;
    const max = track.clientWidth - thumb.offsetWidth - pad * 2;
    geo.current = { max, pad };
    const l = live.current;
    if (l.phase === "done") paint(max);
    else if (l.phase === "float") l.target = max;
    else if (!l.raf) paint(clamp(l.x, 0, max));
  }, [paint]);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    return () => ro.disconnect();
  }, [measure]);

  useEffect(() => stop, [stop]);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (live.current.phase !== "idle" || live.current.x !== 0) settle();
  }, [reset, label, settle]);

  const locked = disabled || phase === "float" || phase === "done";

  const onPointerDown = (e: React.PointerEvent) => {
    if (locked || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    stop();
    live.current.v = 0;
    drag.current = { id: e.pointerId, p0: e.clientX, x0: live.current.x, lastX: e.clientX, lastT: e.timeStamp };
    go("drag");
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const l = live.current;
    if (l.phase !== "drag" || e.pointerId !== d.id) return;
    const { max } = geo.current;
    const raw = d.x0 + (e.clientX - d.p0);
    /* 1:1 inside the rail, rubber band past the start. */
    const x = raw < 0 ? raw * 0.25 : Math.min(raw, max);
    const dt = Math.max(1, e.timeStamp - d.lastT) / 1000;
    l.v = l.v * 0.4 + ((e.clientX - d.lastX) / dt) * 0.6;
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
    paint(x);
    if (x >= max * threshold) confirm();
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (live.current.phase !== "drag" || e.pointerId !== drag.current.id) return;
    settle();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (locked) return;
    const { max } = geo.current;
    const up = e.key === "ArrowRight" || e.key === "ArrowUp";
    const down = e.key === "ArrowLeft" || e.key === "ArrowDown";
    if (e.key === "Enter" || e.key === " " || e.key === "End") {
      e.preventDefault();
      if (!e.repeat) confirm();
    } else if (up || down) {
      e.preventDefault();
      const x = clamp(live.current.target + (up ? 1 : -1) * max * 0.1, 0, max);
      if (x >= max * threshold - 0.5) confirm();
      else {
        go("return");
        springTo(x, RETURN);
      }
    } else if (e.key === "Home") {
      e.preventDefault();
      settle();
    }
  };

  const done = phase === "done";
  const name = ariaLabel || label;

  return (
    <div
      ref={rootRef}
      className={className ? `${s.root} ${className}` : s.root}
      data-phase={phase}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={name}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={done ? 100 : value}
      aria-valuetext={done ? doneLabel : `${value}%`}
      aria-disabled={disabled || undefined}
      onKeyDown={onKeyDown}
    >
      <div className={s.track} ref={trackRef}>
        <span className={s.fill} aria-hidden="true" />
        <span className={s.label} ref={labelRef} aria-hidden="true">{label}</span>
        <span className={s.done} aria-hidden="true">{doneLabel}</span>
        <div
          className={s.thumb}
          ref={thumbRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <span className={s.knob}>
            <svg className={s.icon} viewBox="0 0 24 24" aria-hidden="true">
              <path className={s.arrow} d="M5 12h13M13 6l6 6-6 6" />
              <path className={s.check} d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
        </div>
      </div>
      <span className={s.sr} aria-live="polite">{done ? doneLabel : ""}</span>
    </div>
  );
}

export default ZeroGSlide;
