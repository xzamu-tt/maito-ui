// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useMemo, useRef } from "react";
import "./GhostFrameLoader.css";
import "../../tokens.css";

const p = "maito-ghost-frame-loader";
const STIFFNESS = 150;
const DAMPING = 15;
const WINDUP = 28;

export type GhostFrameLoaderSize = "inline" | "button" | "card" | "page";
export type GhostFrameLoaderShape = "square" | "circle";

export type GhostFrameLoaderProps = {
  progress?: number;
  size?: GhostFrameLoaderSize;
  shape?: GhostFrameLoaderShape;
  label?: string;
  className?: string;
};

const PX: Record<GhostFrameLoaderSize, number> = { inline: 16, button: 20, card: 36, page: 64 };
const STROKE: Record<GhostFrameLoaderSize, number> = { inline: 2, button: 2, card: 3, page: 4 };

function outline(px: number, sw: number, shape: GhostFrameLoaderShape, size: GhostFrameLoaderSize) {
  const i = sw / 2;
  const w = px - sw;
  if (shape === "circle") {
    const R = w / 2, c = px / 2;
    return `M${c} ${i}A${R} ${R} 0 1 1 ${c} ${i + w}A${R} ${R} 0 1 1 ${c} ${i}`;
  }
  const r = Math.min(size === "page" ? 12 : 6, w / 4);
  const a = i + r, b = i + w - r, e = i + w;
  return `M${a} ${i}H${b}A${r} ${r} 0 0 1 ${e} ${a}V${b}A${r} ${r} 0 0 1 ${b} ${e}H${a}A${r} ${r} 0 0 1 ${i} ${b}V${a}A${r} ${r} 0 0 1 ${a} ${i}Z`;
}

export function GhostFrameLoader({
  progress = 60,
  size = "card",
  shape = "square",
  label = "Loading",
  className,
}: GhostFrameLoaderProps) {
  const px = PX[size];
  const sw = STROKE[size];
  const d = useMemo(() => outline(px, sw, shape, size), [px, sw, shape, size]);
  const target = Math.min(100, Math.max(0, Number.isFinite(progress) ? progress : 0));
  const done = target >= 100;
  const gradId = `${p}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const rootRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<SVGPathElement>(null);
  const auroraRef = useRef<SVGPathElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const spring = useRef({ pos: 0, vel: 0, target: -1 });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const s = spring.current;

    const draw = () => {
      const v = Math.min(100, Math.max(0, s.pos));
      const dash = `${v} ${100 - v}`;
      for (const el of [fillRef.current, auroraRef.current]) {
        if (!el) continue;
        el.setAttribute("stroke-dasharray", dash);
        el.style.visibility = v > 0.05 ? "" : "hidden";
      }
      if (pctRef.current) pctRef.current.textContent = `${Math.round(v)}%`;
      if (target >= 100 && s.pos >= 100) root.dataset.done = "";
      else if (target < 100) delete root.dataset.done;
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      s.pos = target;
      s.vel = 0;
      s.target = target;
      draw();
      return;
    }

    // Anticipation: a new target first pulls the ribbon a little the other way.
    if (s.target !== target) {
      if (s.target >= 0) s.vel -= Math.sign(target - s.pos) * WINDUP;
      s.target = target;
    }

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      let dt = Math.min(0.064, (now - last) / 1000);
      last = now;
      while (dt > 0) {
        const h = Math.min(dt, 0.008);
        s.vel += (STIFFNESS * (target - s.pos) - DAMPING * s.vel) * h;
        s.pos += s.vel * h;
        dt -= h;
      }
      if (Math.abs(target - s.pos) < 0.05 && Math.abs(s.vel) < 0.5) {
        s.pos = target;
        s.vel = 0;
        draw();
        return;
      }
      draw();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return (
    <div
      ref={rootRef}
      className={[p, className].filter(Boolean).join(" ")}
      data-size={size}
      data-shape={shape}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(target)}
    >
      <span className={`${p}-frame`} style={{ width: px, height: px }} aria-hidden="true">
        <svg className={`${p}-svg`} width={px} height={px} viewBox={`0 0 ${px} ${px}`}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
              <stop className={`${p}-stop-a`} offset="0" />
              <stop className={`${p}-stop-b`} offset="0.5" />
              <stop className={`${p}-stop-c`} offset="1" />
            </linearGradient>
          </defs>
          <path className={`${p}-track`} d={d} />
          <path ref={fillRef} className={`${p}-fill`} d={d} pathLength={100} strokeWidth={sw} strokeDasharray="0 100" />
          <path
            ref={auroraRef}
            className={`${p}-aurora`}
            d={d}
            pathLength={100}
            strokeWidth={sw}
            strokeDasharray="0 100"
            stroke={`url(#${gradId})`}
          />
        </svg>
      </span>
      <span ref={pctRef} className={`${p}-pct`} aria-hidden="true">0%</span>
      <span className={`${p}-sr`} aria-live="polite">{done ? "Loaded" : ""}</span>
    </div>
  );
}

export default GhostFrameLoader;
