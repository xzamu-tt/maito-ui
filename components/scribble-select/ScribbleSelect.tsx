// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import "./ScribbleSelect.css";
import "../../tokens.css";

export type ScribbleSelectVariant = "loop" | "line";

export const DEFAULT_OPTIONS = ["Day", "Week", "Month", "Year"];

type Box = { x: number; y: number; w: number; h: number };
type Pt = [number, number];

const NS = "http://www.w3.org/2000/svg";
const PEN = "cubic-bezier(.65,0,.35,1)";
const FEEDBACK = "cubic-bezier(.22,1,.36,1)";
const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (i: number, n: number) => Math.min(n - 1, Math.max(0, Math.round(i)));

/* Catmull-Rom through the points, as cubic Béziers */
function smooth(p: Pt[]) {
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return d;
}

/* loose, uneven ovals: each turn shifts its center, tilt and size; ends in a flick */
function loop(r: Box, turns: number, seed: number) {
  const rnd = seeded(seed);
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  const pts: Pt[] = [];
  const steps = Math.round(turns * 22);
  const start = -2.2 + rnd() * 0.6;
  let dx = 0, dy = 0, tilt = 0, ex = 1, ey = 1;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, ang = start + t * turns * Math.PI * 2;
    if (i % 22 === 0) { dx = (rnd() - 0.5) * 6; dy = (rnd() - 0.5) * 4; tilt = (rnd() - 0.5) * 0.3; ex = 0.94 + rnd() * 0.14; ey = 0.84 + rnd() * 0.3; }
    const rx = (r.w / 2 + 1) * ex, ry = (r.h / 2) * ey;
    const x0 = Math.cos(ang) * rx, y0 = Math.sin(ang) * ry;
    pts.push([cx + dx * t + x0 * Math.cos(tilt) - y0 * Math.sin(tilt), cy + dy * t + x0 * Math.sin(tilt) + y0 * Math.cos(tilt)]);
  }
  const u = pts[pts.length - 1], v = pts[pts.length - 2];
  pts.push([u[0] + (u[0] - v[0]) * 1.6, u[1] + (u[1] - v[1]) * 1.6 + 2]);
  return smooth(pts);
}

/* a tight back-and-forth under the word */
function line(r: Box, _turns: number, seed: number) {
  const rnd = seeded(seed);
  const y = r.y + r.h - 10, x0 = r.x + 9, x1 = r.x + r.w - 9;
  const ends: Pt[] = [];
  for (let i = 0; i <= 4; i++) {
    const yy = y + i * 2.3 + (rnd() - 0.5) * 1.8;
    ends.push(i % 2 ? [x1 + rnd() * 3, yy] : [x0 - rnd() * 3, yy]);
  }
  const p: Pt[] = [];
  for (let i = 0; i < ends.length - 1; i++) {
    const a = ends[i], b = ends[i + 1];
    for (let k = 0; k < 6; k++) { const t = k / 6; p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * (rnd() - 0.5) * 2.4]); }
  }
  p.push(ends[ends.length - 1]);
  return smooth(p);
}

const DRAW = { loop, line };

/* pen touches down, pulls back a hair, sweeps the stroke, then the ink relaxes */
function stroke(svg: SVGSVGElement, d: string, cls: string, dur: number, settle: boolean) {
  const p = document.createElementNS(NS, "path");
  p.setAttribute("d", d);
  p.setAttribute("pathLength", "1");
  p.setAttribute("class", cls);
  p.style.strokeDasharray = "1 1";
  svg.append(p);
  if (dur <= 0 || reduced()) return p;
  p.animate(
    [
      { strokeDashoffset: 1, easing: FEEDBACK },
      { strokeDashoffset: 0.955, offset: 0.12, easing: "ease-in-out" },
      { strokeDashoffset: 0.975, offset: 0.2, easing: PEN },
      { strokeDashoffset: 0 },
    ],
    { duration: dur, fill: "both" },
  );
  if (settle)
    p.animate(
      [{ transform: "none" }, { transform: "rotate(-1.4deg) scale(1.035)" }, { transform: "none" }],
      { duration: 720, delay: dur * 0.8, easing: "ease-in-out" },
    );
  return p;
}

/* continues from wherever the pen is: a finished stroke runs off its end, a half-drawn one retracts */
function erase(p: SVGPathElement | null, dur: number) {
  if (!p) return;
  if (dur <= 0 || reduced()) { p.remove(); return; }
  const cs = getComputedStyle(p);
  const at = parseFloat(cs.strokeDashoffset) || 0;
  const tf = cs.transform;
  p.getAnimations().forEach(a => a.cancel());
  const partial = at > 0.02;
  p.animate(
    [{ strokeDashoffset: at, transform: tf }, { strokeDashoffset: partial ? 1 : -1, transform: "none" }],
    { duration: partial ? Math.max(140, dur * (1 - at)) : dur, easing: partial ? FEEDBACK : PEN, fill: "forwards" },
  ).finished.then(() => p.remove(), () => p.remove());
}

export function ScribbleSelect({
  variant = "loop",
  selected = 1,
  options = DEFAULT_OPTIONS,
}: {
  variant?: ScribbleSelectVariant;
  selected?: number;
  /** The option labels, in order. */
  options?: string[];
}) {
  const OPTIONS = options;
  const [index, setIndex] = useState(clamp(selected, OPTIONS.length));
  const [hover, setHover] = useState(-1);
  const gid = `maito-scribble-select-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const group = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const radios = useRef<(HTMLButtonElement | null)[]>([]);
  const mark = useRef<SVGPathElement | null>(null);
  const ghost = useRef<SVGPathElement | null>(null);
  const seed = useRef(7);

  useEffect(() => setIndex(clamp(selected, OPTIONS.length)), [selected, OPTIONS.length]);

  const box = (i: number): Box => {
    const g = group.current!.getBoundingClientRect(), r = radios.current[i]!.getBoundingClientRect();
    return { x: r.left - g.left, y: r.top - g.top, w: r.width, h: r.height };
  };

  const drawMark = (animate: boolean) => {
    if (!svg.current || !group.current) return;
    erase(mark.current, animate ? 320 : 0);
    seed.current = (seed.current * 48271) % 2147483647 || 3;
    const d = DRAW[variant](box(index), 2.2, seed.current);
    mark.current = stroke(svg.current, d, "maito-scribble-select-mark", animate ? (variant === "line" ? 640 : 960) : 0, true);
    mark.current.setAttribute("stroke", `url(#${gid})`);
  };

  /* selection or variant changed: erase the old stroke, draw the new one */
  useLayoutEffect(() => {
    erase(ghost.current, 160);
    ghost.current = null;
    drawMark(true);
  }, [index, variant]);

  /* hovering another option sketches one faint turn around it */
  useLayoutEffect(() => {
    erase(ghost.current, 200);
    ghost.current = null;
    if (hover < 0 || hover === index || !svg.current) return;
    ghost.current = stroke(svg.current, DRAW[variant](box(hover), 1.1, 91 + hover * 13), "maito-scribble-select-ghost", 460, false);
  }, [hover]);

  /* width changed: redraw in place without animating */
  useEffect(() => {
    const el = group.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let width = 0;
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      if (!width || w === width) { width = w; return; }
      width = w;
      drawMark(false);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [index, variant]);

  const go = (i: number) => {
    const n = (i + OPTIONS.length) % OPTIONS.length;
    setIndex(n);
    radios.current[n]?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
    if (e.key === "Home" || e.key === "End") { e.preventDefault(); go(e.key === "Home" ? 0 : OPTIONS.length - 1); return; }
    if (!step) return;
    e.preventDefault();
    go(index + step);
  };

  return (
    <div className="maito-scribble-select">
      <div className="maito-scribble-select-group" ref={group} role="radiogroup" aria-label="Period" onKeyDown={onKey}>
        <svg className="maito-scribble-select-strokes" ref={svg} aria-hidden="true">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" className="maito-scribble-select-stop-a" />
              <stop offset=".5" className="maito-scribble-select-stop-b" />
              <stop offset="1" className="maito-scribble-select-stop-c" />
            </linearGradient>
          </defs>
        </svg>
        {OPTIONS.map((opt, i) => (
          <button
            key={opt}
            ref={el => { radios.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={i === index}
            tabIndex={i === index ? 0 : -1}
            className="maito-scribble-select-radio"
            onClick={() => setIndex(i)}
            onPointerEnter={e => { if (e.pointerType === "mouse") setHover(i); }}
            onPointerLeave={() => setHover(-1)}
          >
            {opt}
          </button>
        ))}
      </div>
      <span className="maito-scribble-select-status" role="status" aria-live="polite">{OPTIONS[index]} selected</span>
    </div>
  );
}
