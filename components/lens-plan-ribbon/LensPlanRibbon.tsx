// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import "./LensPlanRibbon.css";
import "../../tokens.css";

const s = {
  root: "maito-lens-plan-ribbon",
  window: "maito-lens-plan-ribbon-window",
  track: "maito-lens-plan-ribbon-track",
  name: "maito-lens-plan-ribbon-name",
  lens: "maito-lens-plan-ribbon-lens",
  body: "maito-lens-plan-ribbon-body",
  lit: "maito-lens-plan-ribbon-lit",
  word: "maito-lens-plan-ribbon-word",
  sr: "maito-lens-plan-ribbon-sr",
};

export type Plan = { id: string; name: string };

export type LensPlanRibbonProps = {
  plans?: Plan[];
  /** Controlled selected plan id. */
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  size?: "regular" | "compact";
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
};

export type LensPlanRibbonHandle = { next: () => void; prev: () => void };

export const DEMO_PLANS: Plan[] = [
  { id: "free", name: "Free" },
  { id: "personal", name: "Personal" },
  { id: "team", name: "Team" },
  { id: "business", name: "Business" },
];

/* ribbon spring (slight overshoot) and lens spring (looser, so it wobbles after the ribbon lands) */
const K = 220;
const C = 24;
const LK = 260;
const LC = 16;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const LensPlanRibbon = forwardRef<LensPlanRibbonHandle, LensPlanRibbonProps>(function LensPlanRibbon(
  { plans = DEMO_PLANS, value, defaultValue = "team", onChange, size = "regular", ariaLabel = "Plans", className, style },
  ref,
) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const index = Math.max(0, plans.findIndex((p) => p.id === current));
  const plan = plans[index];

  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const litRef = useRef<HTMLDivElement>(null);
  const nameRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const offsets = useRef<number[]>([]);
  const indexRef = useRef(index);
  indexRef.current = index;
  /* x = ribbon coordinate under the lens centre; l = lens offset */
  const sim = useRef({ x: 0, v: 0, l: 0, lv: 0, target: 0, raf: 0, last: 0, dragging: false });
  const drag = useRef<{ id: number; x: number; base: number; t: number; moved: boolean } | null>(null);
  const skipClick = useRef(false);

  const apply = useCallback(() => {
    const m = sim.current;
    const stretch = Math.abs(m.l) * 0.008;
    if (trackRef.current) trackRef.current.style.transform = `translate3d(${-m.x}px,-50%,0)`;
    if (litRef.current) litRef.current.style.transform = `translate3d(${-m.x - m.l}px,-50%,0)`;
    if (lensRef.current)
      lensRef.current.style.transform = `translate3d(calc(-50% + ${m.l}px),-50%,0) scale(${1 + stretch},${1 - stretch * 0.6})`;
  }, []);

  const snap = useCallback(() => {
    const m = sim.current;
    cancelAnimationFrame(m.raf);
    m.raf = 0;
    m.x = m.target;
    m.v = m.l = m.lv = 0;
    apply();
  }, [apply]);

  const start = useCallback(() => {
    const m = sim.current;
    if (m.raf) return;
    m.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - m.last) / 1000) || 0.016;
      m.last = now;
      if (m.dragging) m.v *= 0.8;
      else {
        m.v += (-K * (m.x - m.target) - C * m.v) * dt;
        m.x += m.v * dt;
      }
      /* the ribbon drags the lens along with it; the lens springs back on its own */
      const pull = clamp(-m.v * 0.012, -14, 14);
      m.lv += (-LK * (m.l - pull) - LC * m.lv) * dt;
      m.l += m.lv * dt;
      const lensStill = Math.abs(m.l) < 0.1 && Math.abs(m.lv) < 2 && Math.abs(m.v) < 4;
      if (lensStill && (m.dragging || Math.abs(m.x - m.target) < 0.2)) {
        if (!m.dragging) m.x = m.target;
        m.v = m.l = m.lv = 0;
        m.raf = 0;
        apply();
        return;
      }
      apply();
      m.raf = requestAnimationFrame(tick);
    };
    m.raf = requestAnimationFrame(tick);
  }, [apply]);

  const select = useCallback(
    (i: number, focus = false) => {
      const at = clamp(i, 0, plans.length - 1);
      const next = plans[at];
      if (!next) return;
      if (value === undefined) setInner(next.id);
      if (next.id !== current) onChange?.(next.id);
      if (focus) nameRefs.current[at]?.focus({ preventScroll: true });
    },
    [plans, value, current, onChange],
  );

  useImperativeHandle(ref, () => ({ next: () => select(index + 1), prev: () => select(index - 1) }), [select, index]);

  /* measure each name's centre; the ribbon then only moves with transform */
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      offsets.current = nameRefs.current.map((el) => (el ? el.offsetLeft + el.offsetWidth / 2 : 0));
      sim.current.target = offsets.current[indexRef.current] ?? 0;
      if (!sim.current.dragging) snap();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [plans, size, snap]);

  /* a new plan: continue from wherever the ribbon is now */
  useLayoutEffect(() => {
    const m = sim.current;
    const target = offsets.current[index] ?? 0;
    if (target === m.target && !m.raf) return;
    m.target = target;
    if (m.dragging) return;
    if (prefersStill()) return snap();
    /* anticipation: the lens leans toward the incoming name before the ribbon pulls it back */
    if (Math.abs(m.v) < 60) m.lv += Math.sign(target - m.x) * 160;
    start();
  }, [index, snap, start]);

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    skipClick.current = false;
    drag.current = { id: e.pointerId, x: e.clientX, base: 0, t: e.timeStamp, moved: false };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const m = sim.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < 6) return;
      d.moved = true;
      d.base = m.x + dx;
      m.dragging = true;
      rootRef.current?.setPointerCapture(e.pointerId);
      rootRef.current?.setAttribute("data-dragging", "");
    }
    const lo = offsets.current[0] ?? 0;
    const hi = offsets.current[offsets.current.length - 1] ?? 0;
    let x = d.base - dx;
    if (x < lo) x = lo - (lo - x) * 0.35;
    if (x > hi) x = hi + (x - hi) * 0.35;
    const dt = Math.max(1, e.timeStamp - d.t) / 1000;
    d.t = e.timeStamp;
    m.v = prefersStill() ? 0 : clamp((x - m.x) / dt, -4000, 4000);
    m.x = x;
    apply();
    if (m.v) start();
  };
  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const m = sim.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) {
      /* a finger tap anywhere on the card picks the closest name */
      if (e.type !== "pointerup" || e.pointerType === "mouse" || (e.target as Element).closest("button")) return;
      const box = e.currentTarget.getBoundingClientRect();
      const x = m.x + e.clientX - box.left - box.width / 2;
      let near = 0;
      offsets.current.forEach((o, i) => {
        if (Math.abs(o - x) < Math.abs(offsets.current[near] - x)) near = i;
      });
      select(near);
      return;
    }
    skipClick.current = true;
    m.dragging = false;
    rootRef.current?.removeAttribute("data-dragging");
    /* keep the throw: land on the name the ribbon is heading for */
    const at = m.x + m.v * 0.16;
    let best = 0;
    offsets.current.forEach((o, i) => {
      if (Math.abs(o - at) < Math.abs(offsets.current[best] - at)) best = i;
    });
    m.target = offsets.current[best] ?? 0;
    if (prefersStill()) snap();
    else start();
    select(best, !!trackRef.current?.contains(document.activeElement));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: plans.length - 1,
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    select(keys[e.key], true);
  };

  return (
    <div
      ref={rootRef}
      className={className ? `${s.root} ${className}` : s.root}
      data-size={size}
      style={style}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div className={s.window}>
        <div ref={trackRef} className={s.track} role="radiogroup" aria-label={ariaLabel} onKeyDown={onKeyDown}>
          {plans.map((p, i) => (
            <button
              key={p.id}
              ref={(el) => {
                nameRefs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={i === index}
              tabIndex={i === index ? 0 : -1}
              className={s.name}
              data-on={i === index || undefined}
              onClick={() => {
                if (!skipClick.current) select(i, true);
              }}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>
      <div ref={lensRef} className={s.lens} aria-hidden="true">
        <div className={s.body}>
          <div ref={litRef} className={s.lit}>
            {plans.map((p) => (
              <span key={p.id} className={s.word}>
                {p.name}
              </span>
            ))}
          </div>
        </div>
      </div>
      <span className={s.sr} aria-live="polite">
        {plan ? plan.name : ""}
      </span>
    </div>
  );
});

export default LensPlanRibbon;
