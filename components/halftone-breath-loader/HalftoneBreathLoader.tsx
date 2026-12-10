// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { forwardRef, useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import "./HalftoneBreathLoader.css";
import "../../tokens.css";

const s = {
  root: "maito-halftone-breath-loader",
  plate: "maito-halftone-breath-loader-plate",
  canvas: "maito-halftone-breath-loader-canvas",
  sr: "maito-halftone-breath-loader-sr",
};

/* A token as a colour the canvas accepts: color-mix() is computed by the browser first. */
function tokenColor(host: Element, name: string): string {
  const probe = document.createElement("i");
  probe.style.cssText = "position:absolute;width:0;height:0;visibility:hidden";
  probe.style.color = `var(${name})`;
  host.appendChild(probe);
  const c = getComputedStyle(probe).color;
  probe.remove();
  return c;
}

export type HalftoneBreathLoaderProps = {
  /** 40px inline, 64px standard, 120px for a loading screen. */
  size?: "inline" | "standard" | "large";
  /** Square plate with a diagonal breath, or a disc that breathes from the center. */
  shape?: "square" | "circle";
  /** 0 to 1. Zero waits without a known end. */
  progress?: number;
  status?: "loading" | "done";
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
};

const PLATE = { inline: 40, standard: 64, large: 120 } as const;
const GRID = { inline: 5, standard: 7, large: 11 } as const;
const REST = 0.5; // dot scale of the part not loaded yet
const SPREAD_MS = 520; // time the breath takes to cross the plate
const PULSE_MS = 620; // one dot: dip, swell, back
const STIFF = 210;
const DAMP = 17;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Anticipation dip, then the swell. 0 outside 0..1. */
function pulse(u: number) {
  if (u <= 0 || u >= 1) return 0;
  return u < 0.25 ? -0.16 * Math.sin((Math.PI * u) / 0.25) : 0.22 * Math.sin((Math.PI * (u - 0.25)) / 0.75);
}

type Dot = { x: number; y: number; d: number; k: number; v: number };

function layout(n: number, shape: "square" | "circle", cell: number): Dot[] {
  const c = (n - 1) / 2;
  const dots: Dot[] = [];
  for (let r = 0; r < n; r++)
    for (let col = 0; col < n; col++) {
      const d = shape === "square" ? (r + col) / (2 * (n - 1)) : Math.hypot(r - c, col - c) / c;
      if (d > 1.04) continue;
      dots.push({ x: col * cell + cell / 2, y: r * cell + cell / 2, d: Math.min(d, 1), k: REST, v: 0 });
    }
  return dots;
}

export const HalftoneBreathLoader = forwardRef<HTMLSpanElement, HalftoneBreathLoaderProps>(function HalftoneBreathLoader(
  {
    size = "standard",
    shape = "square",
    progress = 0,
    status = "loading",
    ariaLabel = "Loading",
    className = "",
    style = {},
  },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const done = status === "done";
  const goal = done ? 1 : clamp01(progress);
  const goalRef = useRef({ goal, done });
  goalRef.current = { goal, done };
  const kickRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const px = Math.round(PLATE[size] * 0.72);
    const n = GRID[size];
    const cell = px / n;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(px * dpr);
    canvas.height = Math.round(px * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const host = canvas.parentElement ?? canvas;
    const token = (name: string) => tokenColor(host, name);
    const haze = token("--hbl-haze");
    const accent = token("--hbl-accent");
    const aurora = ctx.createLinearGradient(-px * 0.2, -px * 0.2, px, px);
    aurora.addColorStop(0, token("--hbl-bg"));
    aurora.addColorStop(0.3, haze);
    aurora.addColorStop(0.65, token("--hbl-orchid"));
    aurora.addColorStop(1, token("--hbl-indigo"));

    const dots = layout(n, shape, cell);
    let shown = goalRef.current.goal;
    let shownV = 0;
    let mix = goalRef.current.done ? 1 : 0;
    let waveAt = -1;
    let last = 0;
    let raf = 0;

    const restOf = (d: number) => REST + (1 - REST) * clamp01((shown * 1.08 - d) / 0.08);

    const draw = () => {
      ctx.clearRect(0, 0, px, px);
      const fill = (color: string | CanvasGradient, alphaOf: (dot: Dot) => number) => {
        ctx.fillStyle = color;
        for (const dot of dots) {
          const a = alphaOf(dot);
          const r = dot.k * cell * 0.4;
          if (a <= 0.01 || r <= 0.1) continue;
          ctx.globalAlpha = a;
          ctx.beginPath();
          ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      };
      fill(haze, () => 1 - mix);
      fill(accent, (dot) => clamp01((dot.k - REST) / (1 - REST)) * (1 - mix));
      fill(aurora, () => mix);
    };

    const settle = () => {
      shown = goalRef.current.goal;
      mix = goalRef.current.done ? 1 : 0;
      for (const dot of dots) {
        dot.k = restOf(dot.d);
        dot.v = 0;
      }
      draw();
    };

    const frame = (now: number) => {
      const dt = Math.min((now - (last || now)) / 1000, 1 / 30);
      last = now;
      if (waveAt < 0) waveAt = now;
      const t = now - waveAt;
      const { goal: g, done: d } = goalRef.current;
      // the loaded front glides to the new share
      shownV += ((g - shown) * 90 - shownV * 19) * dt;
      shown += shownV * dt;
      mix += ((d ? 1 : 0) - mix) * Math.min(1, dt * 7);
      let moving = Math.abs(g - shown) > 0.002 || Math.abs((d ? 1 : 0) - mix) > 0.01 || t < SPREAD_MS + PULSE_MS;
      for (const dot of dots) {
        const target = restOf(dot.d) + pulse((t - dot.d * SPREAD_MS) / PULSE_MS);
        dot.v += ((target - dot.k) * STIFF - dot.v * DAMP) * dt;
        dot.k += dot.v * dt;
        if (Math.abs(dot.v) > 0.01 || Math.abs(target - dot.k) > 0.004) moving = true;
      }
      if (!moving) {
        raf = 0;
        settle();
        return;
      }
      draw();
      raf = requestAnimationFrame(frame);
    };

    kickRef.current = () => {
      if (reduced) return settle();
      waveAt = -1; // one new breath; every dot goes on from where it is
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    settle();
    kickRef.current();
    return () => {
      cancelAnimationFrame(raf);
      kickRef.current = () => {};
    };
  }, [size, shape]);

  useEffect(() => {
    kickRef.current();
  }, [goal, done]);

  const determinate = goal > 0 && !done;
  return (
    <span
      ref={ref}
      className={[s.root, className].filter(Boolean).join(" ")}
      style={style}
      data-shape={shape}
      data-size={size}
      data-status={status}
    >
      <span
        className={s.plate}
        role="progressbar"
        aria-label={ariaLabel}
        aria-busy={!done}
        aria-valuemin={determinate ? 0 : undefined}
        aria-valuemax={determinate ? 100 : undefined}
        aria-valuenow={determinate ? Math.round(goal * 100) : undefined}
      >
        <canvas ref={canvasRef} className={s.canvas} aria-hidden="true" />
      </span>
      <span className={s.sr} aria-live="polite">{done ? "Done" : ""}</span>
    </span>
  );
});

export default HalftoneBreathLoader;
