// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import "./StrideStepper.css";
import "../../tokens.css";

export type StrideStepperProps = {
  /** Current step, 1-based. */
  step?: number;
  /** Step names, at least two. */
  steps?: string[];
  /** Called with the new 1-based step when a step is chosen. */
  onStepChange?: (step: number) => void;
  className?: string;
};

export const DEFAULT_STEPS = ["Cart", "Account", "Shipping", "Delivery", "Payment", "Review"];

/* layout, px */
const PILL = 108;
/* distance between steps: follows the width, 44 before it is measured */
const PITCH = 44;
const PITCH_MIN = 32;
const PITCH_MAX = 52;
/* finger travel before a press becomes a slide */
const SLOP = 8;

/* spring for the pill */
const STIFF = 260;
const DAMP = 22;
const KICK = 320;

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

export function StrideStepper({ step = 4, steps = DEFAULT_STEPS, onStepChange, className }: StrideStepperProps) {
  const list = steps.length >= 2 ? steps : DEFAULT_STEPS;
  const n = list.length;
  const clamp = (v: number) => Math.max(0, Math.min(n - 1, Math.round(v) - 1));
  const [current, setCurrent] = useState(() => clamp(step));
  const [startX] = useState(() => clamp(step) * PITCH);
  const [pitch, setPitch] = useState(PITCH);
  const [ready, setReady] = useState(false);
  const [tipX, setTipX] = useState<number | null>(null);
  const [live, setLive] = useState("");

  const pillRef = useRef<HTMLDivElement>(null);
  const sim = useRef({ x: startX, v: 0, target: startX, dir: 1, raf: 0, last: 0 });
  const mounted = useRef(false);
  const rootRef = useRef<HTMLElement>(null);
  const press = useRef<{ id: number; x: number; y: number; from: number; to: number; slid: boolean } | null>(null);
  const slid = useRef(false);

  /* spread the steps over the width, so each one gets a thumb-sized target */
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const fit = () => setPitch(Math.max(PITCH_MIN, Math.min(PITCH_MAX, Math.floor((el.clientWidth - PILL) / (n - 1)))));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    const frame = requestAnimationFrame(() => setReady(true));
    return () => { ro.disconnect(); cancelAnimationFrame(frame); };
  }, [n]);

  /* follow the step prop */
  useEffect(() => {
    if (mounted.current) setCurrent(clamp(step));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);
  useEffect(() => { setCurrent(c => Math.min(c, n - 1)); }, [n]);

  /* a new width moves the pill without a hop */
  useEffect(() => {
    const m = sim.current;
    cancelAnimationFrame(m.raf);
    m.raf = 0; m.v = 0; m.x = m.target = current * pitch;
    if (pillRef.current) pillRef.current.style.transform = `translate3d(${m.x}px,0,0)`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pitch]);

  /* the pill: crouch back, hop to the new slot, land and settle */
  useEffect(() => {
    const el = pillRef.current;
    const m = sim.current;
    const target = current * pitch;
    if (!mounted.current) { mounted.current = true; return; }
    if (target === m.target) return;
    setLive(`Step ${current + 1} of ${n}: ${list[current]}`);
    m.target = target;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(m.raf);
      m.raf = 0; m.x = target; m.v = 0;
      el.style.transform = `translate3d(${target}px,0,0)`;
      return;
    }
    m.dir = target > m.x ? 1 : -1;
    m.v -= m.dir * KICK;
    if (m.raf) return;
    m.last = 0;
    const tick = (now: number) => {
      const dt = m.last ? Math.min(0.034, (now - m.last) / 1000) : 0.016;
      m.last = now;
      for (let i = 0; i < 4; i++) {
        m.v += (STIFF * (m.target - m.x) - DAMP * m.v) * (dt / 4);
        m.x += m.v * (dt / 4);
      }
      if (Math.abs(m.v) < 2 && Math.abs(m.target - m.x) < 0.2) {
        m.x = m.target; m.v = 0; m.raf = 0;
        el.style.transform = `translate3d(${m.x}px,0,0)`;
        return;
      }
      const along = m.v * m.dir;
      const lift = Math.min(16, Math.max(0, along) * 0.035);
      const crouch = Math.min(0.12, Math.max(0, -along) * 0.0004);
      const sy = 1 - crouch + lift * 0.004;
      const sx = 1 + crouch - lift * 0.003;
      el.style.transform = `translate3d(${m.x.toFixed(2)}px,${(-lift).toFixed(2)}px,0) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
      m.raf = requestAnimationFrame(tick);
    };
    m.raf = requestAnimationFrame(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  useEffect(() => {
    const m = sim.current;
    return () => { cancelAnimationFrame(m.raf); m.raf = 0; };
  }, []);

  const goTo = (j: number) => {
    const next = Math.max(0, Math.min(n - 1, j));
    if (next === current) return;
    setCurrent(next);
    onStepChange?.(next + 1);
  };

  const onTap = (j: number) => (e: MouseEvent) => {
    if (e.detail && slid.current) return;
    goTo(j);
  };

  const onDown = (e: PointerEvent<HTMLOListElement>) => {
    slid.current = false;
    if (!e.isPrimary || e.button !== 0) return;
    press.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: current, to: current, slid: false };
  };

  const onMove = (e: PointerEvent<HTMLOListElement>) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    if (!p.slid) {
      const dx = Math.abs(e.clientX - p.x);
      if (dx < SLOP || dx < Math.abs(e.clientY - p.y)) return;
      p.slid = slid.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(r.width - 1, e.clientX - r.left));
    p.to = Math.floor((x / r.width) * n);
    setTipX(Math.max(40, Math.min(r.width - 40, x)));
    setCurrent(p.to);
  };

  /* release keeps the step under the finger; a cancel goes back */
  const onEnd = (keep: boolean) => (e: PointerEvent<HTMLOListElement>) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    press.current = null;
    setTipX(null);
    if (!p.slid) return;
    if (!keep) setCurrent(p.from);
    else if (p.to !== p.from) onStepChange?.(p.to + 1);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); goTo(current + 1); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); goTo(current - 1); }
    else if (e.key === "Home") { e.preventDefault(); goTo(0); }
    else if (e.key === "End") { e.preventDefault(); goTo(n - 1); }
  };

  const width = (n - 1) * pitch + PILL;

  return (
    <nav ref={rootRef} className={cx("maito-stride-stepper-root", ready && "maito-stride-stepper-ready", className)} aria-label="Progress" onKeyDown={onKey}>
      <ol
        className="maito-stride-stepper-track"
        style={{ width }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onEnd(true)}
        onPointerCancel={onEnd(false)}
      >
        {list.map((name, j) => {
          const here = j === current;
          const slot: CSSProperties = {
            transform: `translate3d(${j * pitch + (j > current ? PILL - pitch : 0)}px,0,0)`,
            width: here ? PILL : pitch,
            transitionDelay: `${Math.min(4, Math.abs(j - current)) * 30}ms`,
          };
          return (
            <li key={j} className="maito-stride-stepper-slot" style={slot}>
              <button
                type="button"
                className={cx("maito-stride-stepper-dot", here && "maito-stride-stepper-here", j < current && "maito-stride-stepper-done")}
                aria-label={`Step ${j + 1}: ${name}`}
                aria-current={here ? "step" : undefined}
                onClick={onTap(j)}
              >
                <span className="maito-stride-stepper-face" aria-hidden="true">{j + 1}</span>
              </button>
            </li>
          );
        })}
        <li className="maito-stride-stepper-slot maito-stride-stepper-float" aria-hidden="true">
          <div ref={pillRef} className="maito-stride-stepper-pill" style={{ transform: `translate3d(${startX}px,0,0)` }}>
            <span key={current} className="maito-stride-stepper-label">
              <b>{current + 1}</b>{list[current]}
            </span>
          </div>
        </li>
      </ol>
      {tipX !== null && (
        <span className="maito-stride-stepper-tip" style={{ left: `calc(50% - ${width / 2 - tipX}px)` }} aria-hidden="true">
          {list[current]}
        </span>
      )}
      <p className="maito-stride-stepper-sr" aria-live="polite">{live}</p>
    </nav>
  );
}

export default StrideStepper;
