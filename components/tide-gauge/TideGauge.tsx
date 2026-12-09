// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import "./TideGauge.css";
import "../../tokens.css";

/* class names are prefixed so the stylesheet can be global */
const P = "maito-tide-gauge-";
const c = (names: string) => names.split(" ").map((n) => P + n).join(" ");

export interface TideGaugeProps {
  /** Amount used, from 0 to `max`. Changing it raises or lowers the water. */
  value?: number;
  /** Capacity. */
  max?: number;
  className?: string;
}

/* Fixed geometry, shared with the stylesheet */
const W = 132, H = 208, A = 5, LAM = 66, LW = W + LAM, PILL = 26;
const REST = 0.5, SETTLE = 1500, DIP = 0.035, DIP_MS = 110;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const frac = (value: number, max: number) => clamp(value / (max > 0 ? max : 1), 0, 1);
const levelY = (p: number) => H + A - p * (H + 2 * A);
const wave = (phase: number) => {
  const pts: string[] = [];
  for (let x = 0; x <= LW; x += 3) pts.push(`${x} ${(A - A * Math.sin((2 * Math.PI * x) / LAM + phase)).toFixed(2)}`);
  return `M${pts.join("L")}L${LW} ${2 * A}L0 ${2 * A}Z`;
};
const FRONT = { path: wave(0), phase: 0, dir: 1, speed: 0.6, k: 170, d: 17, mul: 1 };
const BACK = { path: wave(2.4), phase: 2.4, dir: -1, speed: 0.4, k: 120, d: 15, mul: 0.85 };

const layerT = (lvl: number, shift: number, dir: number) =>
  `translate(${(dir > 0 ? -shift : shift - LAM).toFixed(2)}px, ${(levelY(lvl) - A).toFixed(2)}px)`;
const pillT = (lvl: number, k: number, shift: number, tiltOn: number) => {
  const arg = (2 * Math.PI * (W / 2 + shift)) / LAM + FRONT.phase;
  const y = clamp(levelY(lvl) - k * A * Math.sin(arg) - 6, PILL / 2 + 4, H - PILL / 2 - 4);
  const tilt = Math.atan(-k * A * ((2 * Math.PI) / LAM) * Math.cos(arg)) * (180 / Math.PI) * 0.5 * tiltOn;
  return `translate(${W / 2}px, ${y.toFixed(2)}px) rotate(${tilt.toFixed(2)}deg) translate(-50%, -50%)`;
};

interface Api { setLevel(to: number): void; slosh(): void; destroy(): void }

function createTide(root: HTMLElement, start: number): Api {
  const $ = <T extends Element = HTMLElement>(n: string) => root.querySelector("." + P + n) as T;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const liquid = $("liquid"), aurora = $("aurora"), pill = $("pill"), pct = $("pct");
  const layers = [BACK, FRONT].map((cfg, i) => ({
    cfg, el: $(i ? "front" : "back"), strips: [...$(i ? "front" : "back").querySelectorAll("svg")],
    x: start, v: 0, shift: 0,
  }));
  const front = layers[1];
  let from = start, to = start, dipUntil = 0, agitateAt = -1e9, mag = 1, raf = 0, last = 0, shownPct = "";

  const paint = (boost: number) => {
    const k = REST + 1.5 * boost * boost * mag;
    for (const l of layers) {
      l.el.style.transform = layerT(clamp(l.x, 0, 1), l.shift, l.cfg.dir);
      const sy = `scaleY(${(k * l.cfg.mul).toFixed(3)})`;
      for (const s of l.strips) s.style.transform = sy;
    }
    const lvl = clamp(front.x, 0, 1);
    liquid.style.opacity = String(Math.min(1, lvl * 40));
    aurora.style.opacity = Math.min(1, boost * 1.6).toFixed(3);
    pill.style.transform = pillT(lvl, k, front.shift, Math.min(1, boost * 3));
    /* the number rolls with the water but never passes the target */
    const text = Math.round(clamp(front.x, Math.min(from, to), Math.max(from, to)) * 100) + "%";
    if (text !== shownPct) { shownPct = text; pct.textContent = text; }
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(32, now - last) / 1000;
    last = now;
    const boost = clamp(1 - (now - agitateAt) / SETTLE, 0, 1);
    const dipping = now < dipUntil;
    const goal = dipping ? from - Math.sign(to - from) * DIP : to;
    let still = !dipping && boost === 0;
    for (const l of layers) {
      for (let i = 0; i < 2; i++) {
        l.v += (l.cfg.k * (goal - l.x) - l.cfg.d * l.v) * (dt / 2);
        l.x += l.v * (dt / 2);
      }
      l.shift = (l.shift + dt * l.cfg.speed * LAM * boost) % LAM;
      if (Math.abs(to - l.x) > 0.0005 || Math.abs(l.v) > 0.002) still = false;
    }
    if (still) for (const l of layers) { l.x = to; l.v = 0; }
    paint(boost);
    if (!still) raf = requestAnimationFrame(frame);
  };
  const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  return {
    setLevel(next) {
      if (next === to) return;
      from = clamp(front.x, 0, 1);
      to = next;
      if (reduced.matches) {
        cancelAnimationFrame(raf); raf = 0;
        for (const l of layers) { l.x = to; l.v = 0; }
        from = to;
        paint(0);
        return;
      }
      const now = performance.now();
      mag = clamp(Math.abs(to - from) / 0.1, 0.4, 1);
      agitateAt = now;
      dipUntil = now + DIP_MS;
      run();
    },
    slosh() {
      if (reduced.matches) return;
      mag = 0.7;
      agitateAt = performance.now();
      front.v -= 0.25;
      layers[0].v -= 0.18;
      run();
    },
    destroy() { cancelAnimationFrame(raf); },
  };
}

export function TideGauge({ value = 14, max = 20, className }: TideGaugeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLParagraphElement>(null);
  const api = useRef<Api | null>(null);
  const level = frac(value, max);
  const [first] = useState(level);
  const latest = useRef(level);
  latest.current = level;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const a = createTide(root, first);
    api.current = a;
    a.setLevel(latest.current);
    return () => { a.destroy(); api.current = null; };
  }, [first]);

  const mounted = useRef(false);
  useEffect(() => {
    api.current?.setLevel(level);
    if (mounted.current && liveRef.current) liveRef.current.textContent = `Level ${Math.round(level * 100)}%`;
    mounted.current = true;
  }, [level]);

  const press = (on: boolean) => {
    const tank = rootRef.current?.querySelector("." + P + "tank");
    if (!tank) return;
    const was = tank.classList.contains(P + "pressed");
    tank.classList.toggle(P + "pressed", on);
    if (was && !on) api.current?.slosh();
  };
  const isKey = (key: string) => key === "Enter" || key === " ";

  return (
    <div ref={rootRef} className={c("stage") + (className ? " " + className : "")}>
      <div
        className={c("tank")}
        role="meter"
        tabIndex={0}
        aria-label="Level"
        aria-valuemin={0}
        aria-valuemax={max > 0 ? max : 1}
        aria-valuenow={level * (max > 0 ? max : 1)}
        aria-valuetext={`${Math.round(level * 100)}%`}
        onPointerDown={() => press(true)}
        onPointerUp={() => press(false)}
        onPointerLeave={() => press(false)}
        onPointerCancel={() => press(false)}
        onBlur={() => press(false)}
        onKeyDown={(e) => { if (isKey(e.key)) { e.preventDefault(); press(true); } }}
        onKeyUp={(e) => { if (isKey(e.key)) press(false); }}
      >
        <div className={c("well")}>
          <div className={c("liquid")} style={{ opacity: Math.min(1, first * 40) }}>
            {[BACK, FRONT].map((l, i) => (
              <div key={i} className={c(i ? "layer front" : "layer back")} style={{ transform: layerT(first, 0, l.dir) }}>
                <div className={c("fill")}>
                  <svg width={LW} height={2 * A} viewBox={`0 0 ${LW} ${2 * A}`} aria-hidden="true" style={{ transform: `scaleY(${(REST * l.mul).toFixed(3)})` }}>
                    <path d={l.path} fill="currentColor" />
                  </svg>
                  <div className={c("body")} />
                </div>
                {i === 1 && (
                  <div className={c("fill aurora")} style={{ opacity: 0 }}>
                    <svg width={LW} height={2 * A} viewBox={`0 0 ${LW} ${2 * A}`} aria-hidden="true" style={{ transform: `scaleY(${REST.toFixed(3)})` }}>
                      <path d={l.path} fill="currentColor" />
                    </svg>
                    <div className={c("body")} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className={c("pill")} aria-hidden="true" style={{ transform: pillT(first, REST, 0, 0) }}>
          <span className={c("pct")}>{Math.round(first * 100) + "%"}</span>
        </div>
      </div>
      <p ref={liveRef} className={c("sr")} aria-live="polite" />
    </div>
  );
}
