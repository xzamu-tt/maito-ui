// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "./AttentiveDrop.css";
import "../../tokens.css";

const s = {
  root: "maito-attentive-drop",
  drop: "maito-attentive-drop-drop",
  tilt: "maito-attentive-drop-tilt",
  body: "maito-attentive-drop-body",
  eye: "maito-attentive-drop-eye",
  iris: "maito-attentive-drop-iris",
  pupil: "maito-attentive-drop-pupil",
  lid: "maito-attentive-drop-lid",
  status: "maito-attentive-drop-status",
};

export type AttentiveDropState = "idle" | "private";

export type AttentiveDropProps = {
  /** 48px next to a field, 96px in a card, 240px as a hero. */
  size?: "inline" | "card" | "hero";
  /** "private" starts the drop paused; pressing it toggles. */
  state?: AttentiveDropState;
  /** Element the drop looks at instead of the pointer. */
  target?: HTMLElement | null;
  /** Announced status in words; empty uses the built-in one. */
  status?: string;
  className?: string;
  style?: CSSProperties;
};

const SIZES = { inline: 48, card: 96, hero: 240 };
/** Pointer still for this long: the gaze drifts back to the middle. */
const REST_AFTER = 4000;
const STEP = 1 / 120;

type Spring = { x: number; v: number };

/** Semi-implicit Euler step; returns true while the spring is still moving. */
function step(sp: Spring, goal: number, k: number, c: number) {
  sp.v += (k * (goal - sp.x) - c * sp.v) * STEP;
  sp.x += sp.v * STEP;
  return Math.abs(goal - sp.x) > 0.0015 || Math.abs(sp.v) > 0.01;
}

export function AttentiveDrop({
  size = "hero",
  state = "idle",
  target = null,
  status = "",
  className,
  style,
}: AttentiveDropProps) {
  const dropRef = useRef<HTMLButtonElement>(null);
  const [paused, setPaused] = useState(state === "private");
  const targetRef = useRef(target);
  const pausedRef = useRef(paused);
  const kick = useRef<() => void>(() => {});
  targetRef.current = target;
  pausedRef.current = paused;

  useEffect(() => setPaused(state === "private"), [state]);

  useEffect(() => {
    const el = dropRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // gaze (pupil), body (lags behind the gaze), attention (iris bloom)
    const gx: Spring = { x: 0, v: 0 };
    const gy: Spring = { x: 0, v: 0 };
    const bx: Spring = { x: 0, v: 0 };
    const by: Spring = { x: 0, v: 0 };
    const at: Spring = { x: 0, v: 0 };
    let pointer: { x: number; y: number } | null = null;
    let pointerAt = 0;
    let focusMode = false;
    let awake = false;
    let visible = true;
    let raf = 0;
    let last = 0;
    let acc = 0;
    let restTimer = 0;

    const center = (node: Element) => {
      const r = node.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };

    const aim = () => {
      if (pausedRef.current) return null;
      const t = targetRef.current;
      if (t?.isConnected) return center(t);
      const active = document.activeElement;
      if (focusMode && active && active !== document.body && !el.contains(active)) return center(active);
      if (pointer && performance.now() - pointerAt < REST_AFTER) return pointer;
      return null;
    };

    const frame = (now: number) => {
      acc += last ? Math.min(0.05, (now - last) / 1000) : STEP;
      last = now;
      const point = aim();
      let tx = 0;
      let ty = 0;
      if (point) {
        const c = center(el);
        const dx = point.x - c.x;
        const dy = point.y - c.y;
        const dist = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, dist / 280);
        tx = (dx / dist) * reach;
        ty = (dy / dist) * reach;
        if (!awake) {
          // anticipation: the pupil recoils and tightens before it darts over
          gx.v -= (dx / dist) * 4;
          gy.v -= (dy / dist) * 4;
          at.v -= 5;
        }
      }
      awake = !!point;
      // attending: lively spring with overshoot; resting: slow, no bounce
      const k = awake ? 170 : 38;
      const c = awake ? 19 : 12.5;
      let moving = acc < STEP;
      while (acc >= STEP) {
        acc -= STEP;
        const a = step(gx, tx, k, c);
        const b = step(gy, ty, k, c);
        const d = step(bx, gx.x, 60, 10);
        const e = step(by, gy.x, 60, 10);
        const f = step(at, awake ? 1 : 0, awake ? 210 : 38, awake ? 17 : 12.5);
        moving = a || b || d || e || f;
      }
      if (!moving) {
        gx.x = bx.x = tx;
        gy.x = by.x = ty;
        at.x = awake ? 1 : 0;
        gx.v = gy.v = bx.v = by.v = at.v = 0;
      }
      el.style.setProperty("--ad-lx", gx.x.toFixed(4));
      el.style.setProperty("--ad-ly", gy.x.toFixed(4));
      el.style.setProperty("--ad-bx", bx.x.toFixed(4));
      el.style.setProperty("--ad-by", by.x.toFixed(4));
      el.style.setProperty("--ad-at", at.x.toFixed(4));
      el.style.setProperty("--ad-glow", Math.max(0, Math.min(1, at.x * 1.4)).toFixed(3));
      raf = moving && visible ? requestAnimationFrame(frame) : 0;
      if (!raf) last = 0;
    };

    kick.current = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };

    const onPointer = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      pointerAt = performance.now();
      focusMode = false;
      clearTimeout(restTimer);
      restTimer = window.setTimeout(kick.current, REST_AFTER + 20);
      kick.current();
    };
    const onFocus = () => {
      focusMode = true;
      kick.current();
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick.current();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
    });
    io.observe(el);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    document.addEventListener("focusin", onFocus);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(restTimer);
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("focusin", onFocus);
      kick.current = () => {};
    };
  }, []);

  useEffect(() => kick.current(), [paused, target]);

  const rootStyle = { ...style, "--ad-size": `${SIZES[size]}px` } as CSSProperties;

  return (
    <div className={className ? `${s.root} ${className}` : s.root} data-size={size} style={rootStyle}>
      <button
        ref={dropRef}
        type="button"
        className={s.drop}
        aria-label="Pause attention"
        aria-pressed={paused}
        data-paused={paused || undefined}
        onClick={() => setPaused((p) => !p)}
      >
        <span className={s.tilt}>
          <span className={s.body}>
            <span className={s.eye}>
              <span className={s.iris} />
              <span className={s.pupil} />
            </span>
            <span className={s.lid} />
          </span>
        </span>
      </button>
      <span className={s.status} role="status">
        {status || (paused ? "Paused" : "Watching")}
      </span>
    </div>
  );
}

export default AttentiveDrop;
