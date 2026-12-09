// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useRef, type CSSProperties } from "react";
import "./MascotStage.css";
import "../../tokens.css";

export type MascotStageProps = {
  /** Width of the mascot in px. */
  size?: number;
  /** Accessible name of the button. */
  label?: string;
  className?: string;
};

const GRAVITY = 2600; // px/s²
const CROUCH = -0.14; // squash held while pressed
const CROUCH_MS = 100; // shortest anticipation before the launch

export function MascotStage({ size = 120, label = "Mascot", className }: MascotStageProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLSpanElement>(null);
  const auroraRef = useRef<HTMLSpanElement>(null);
  const shadowRef = useRef<HTMLSpanElement>(null);
  const eyesRef = useRef<HTMLSpanElement>(null);
  const sizeRef = useRef(size);
  sizeRef.current = size;

  /* one physics state: hop height, squash spring, aurora glow, pupil offset */
  const s = useRef({
    y: 0, vy: 0, sq: 0, sv: 0, glow: 0, air: false, crouch: false,
    px: 0, py: 0, tx: 0, ty: 0,
    raf: 0, last: 0, downAt: 0, timer: 0, reduced: false,
  });

  const paint = useCallback(() => {
    const st = s.current, body = bodyRef.current, eyes = eyesRef.current;
    if (!body || !eyes) return;
    const stretch = st.air ? Math.min(0.12, Math.abs(st.vy) / 5000) : 0;
    const d = st.sq + stretch;
    body.style.transform = `translate3d(0,${-st.y}px,0) scale(${1 - d * 0.6},${1 + d})`;
    if (auroraRef.current) auroraRef.current.style.opacity = String(st.glow);
    if (shadowRef.current) {
      const lift = Math.min(1, st.y / sizeRef.current);
      shadowRef.current.style.transform = `scale(${1 - lift * 0.5 - d * 0.3})`;
      shadowRef.current.style.opacity = String(1 - lift * 0.7);
    }
    const pupil = `translate3d(${st.px}px,${st.py}px,0)`;
    const [a, b] = Array.from(eyes.children) as HTMLElement[];
    (a.firstElementChild as HTMLElement).style.transform = pupil;
    (b.firstElementChild as HTMLElement).style.transform = pupil;
    b.style.transform = st.air ? "scaleY(.12)" : ""; // wink while in the air
  }, []);

  const step = useCallback((t: number) => {
    const st = s.current;
    const dt = Math.min(0.032, (t - st.last) / 1000 || 0.016);
    st.last = t;
    /* squash spring: firm while crouching, loose for the landing wobble */
    const target = st.crouch ? CROUCH : 0;
    st.sv += (-(st.crouch ? 620 : 380) * (st.sq - target) - (st.crouch ? 40 : 14) * st.sv) * dt;
    st.sq += st.sv * dt;
    if (st.air) {
      st.vy -= GRAVITY * dt;
      st.y += st.vy * dt;
      if (st.y <= 0) { // landing: the fall speed becomes squash
        st.sv = Math.max(-6, (st.vy / sizeRef.current) * 0.9);
        st.y = 0; st.vy = 0; st.air = false;
      }
      st.glow += (1 - st.glow) * Math.min(1, dt * 30);
    } else if (st.glow > 0) {
      st.glow = Math.max(0, st.glow - dt / 0.7);
    }
    const k = 1 - Math.exp(-dt * 16);
    st.px += (st.tx - st.px) * k;
    st.py += (st.ty - st.py) * k;
    const rest = !st.air && st.glow === 0 && Math.abs(st.sq - target) < 0.001 && Math.abs(st.sv) < 0.01
      && Math.abs(st.tx - st.px) < 0.05 && Math.abs(st.ty - st.py) < 0.05;
    if (rest) { st.sq = target; st.sv = 0; st.px = st.tx; st.py = st.ty; st.raf = 0; }
    paint();
    if (!rest) st.raf = requestAnimationFrame(step);
  }, [paint]);

  const run = useCallback(() => {
    const st = s.current;
    if (st.raf) return;
    st.last = performance.now();
    st.raf = requestAnimationFrame(step);
  }, [step]);

  /* pupils follow the pointer */
  useEffect(() => {
    const st = s.current;
    st.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const move = (e: PointerEvent) => {
      const eyes = eyesRef.current;
      if (!eyes) return;
      const r = eyes.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 120) * r.height * 0.22;
      st.tx = (dx / d) * k; st.ty = (dy / d) * k;
      if (st.reduced) { st.px = st.tx; st.py = st.ty; paint(); } else run();
    };
    addEventListener("pointermove", move);
    addEventListener("pointerdown", move);
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", move);
      cancelAnimationFrame(st.raf); st.raf = 0;
      clearTimeout(st.timer);
    };
  }, [paint, run]);

  const press = () => {
    const st = s.current;
    if (st.reduced) return;
    st.crouch = true; st.downAt = performance.now();
    run();
  };
  const release = () => {
    const st = s.current;
    if (!st.crouch || st.timer) return;
    st.crouch = false;
    run();
  };
  const hop = () => {
    const st = s.current;
    clearTimeout(st.timer);
    if (st.reduced) { // static: show the confirmed state, then clear it
      st.glow = 1; paint();
      st.timer = window.setTimeout(() => { st.timer = 0; st.glow = 0; paint(); }, 700);
      return;
    }
    const wait = st.crouch ? Math.max(0, CROUCH_MS - (performance.now() - st.downAt)) : CROUCH_MS;
    st.crouch = true;
    run();
    st.timer = window.setTimeout(() => {
      st.timer = 0;
      st.crouch = false; st.air = true;
      st.vy = Math.sqrt(2 * GRAVITY * sizeRef.current * 0.5); // a second click mid-air jumps again from there
      run();
    }, wait);
  };

  return (
    <div className={["maito-mascot-stage-root", className].filter(Boolean).join(" ")} style={{ "--ms-size": `${size}px` } as CSSProperties}>
      <button
        ref={btnRef}
        type="button"
        className="maito-mascot-stage-m"
        aria-label={label}
        onPointerDown={press}
        onPointerLeave={release}
        onPointerCancel={release}
        onClick={hop}
      >
        <span ref={shadowRef} className="maito-mascot-stage-shadow" aria-hidden="true" />
        <span ref={bodyRef} className="maito-mascot-stage-body" aria-hidden="true">
          <span ref={auroraRef} className="maito-mascot-stage-aurora" />
          <span ref={eyesRef} className="maito-mascot-stage-eyes">
            <span className="maito-mascot-stage-eye"><span className="maito-mascot-stage-pupil" /></span>
            <span className="maito-mascot-stage-eye"><span className="maito-mascot-stage-pupil" /></span>
          </span>
        </span>
      </button>
    </div>
  );
}

export default MascotStage;
