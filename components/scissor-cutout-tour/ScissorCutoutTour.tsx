// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import "./ScissorCutoutTour.css";
import "../../tokens.css";

const p = "maito-scissor-cutout-tour";
const clamp = (v: number) => Math.max(0, Math.min(1, v));

export type ScissorCutoutTourProps = {
  /** Change this number to cut the piece out, or press it back. */
  start?: number;
  /** Scissors trace the outline before the piece lifts. */
  scissors?: boolean;
  /** Text on the piece. */
  title?: string;
  className?: string;
};

type Geo = { cx: number; cy: number; ax: number; ay: number; L: number };

export function ScissorCutoutTour({
  start = 0,
  scissors = true,
  title = "Cut out",
  className,
}: ScissorCutoutTourProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const root = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLSpanElement>(null);
  const hole = useRef<HTMLSpanElement>(null);
  const piece = useRef<HTMLSpanElement>(null);
  const paper = useRef<HTMLSpanElement>(null);
  const svg = useRef<Record<string, SVGElement | null>>({});
  const sim = useRef({ on: false, cut: 0, lift: 0, v: 0, kicked: false, raf: 0, last: 0, geo: null as Geo | null });
  const scissorsRef = useRef(scissors);
  scissorsRef.current = scissors;
  const [on, setOn] = useState(false);
  const [say, setSay] = useState("");

  const sv = (k: string) => (el: SVGElement | null) => { svg.current[k] = el; };
  const attr = (k: string, a: string, v: string | number) => svg.current[k]?.setAttribute(a, String(v));

  /* outline of the piece, and the corner that folds back */
  const measure = () => {
    const el = slot.current, cut = svg.current.cut as SVGPathElement | null;
    if (!el || !cut) return;
    const x = el.offsetLeft, y = el.offsetTop, w = el.offsetWidth, h = el.offsetHeight, r = Math.min(w, h) / 2, x2 = x + w, y2 = y + h;
    const d = `M${x + r} ${y} H${x2 - r} A${r} ${r} 0 0 1 ${x2} ${y + r} V${y2 - r} A${r} ${r} 0 0 1 ${x2 - r} ${y2} H${x + r} A${r} ${r} 0 0 1 ${x} ${y2 - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`;
    const dd = r - Math.min(13, r * 0.45), hh = Math.sqrt(r * r - dd * dd), s = Math.SQRT1_2;
    const mx = x2 - r + dd * s, my = y2 - r + dd * s;
    const corner = `M${mx + hh * s} ${my - hh * s} A${r} ${r} 0 0 1 ${mx - hh * s} ${my + hh * s} Z`;
    cut.setAttribute("d", d); attr("reveal", "d", d); attr("under", "d", corner); attr("fold", "d", corner);
    const L = cut.getTotalLength();
    (svg.current.reveal as SVGPathElement).style.strokeDasharray = `${L} ${L}`;
    sim.current.geo = { cx: x + w / 2, cy: y + h / 2, ax: mx + hh * s, ay: my - hh * s, L };
  };

  const apply = () => {
    const s = sim.current, g = s.geo;
    const cut = svg.current.cut as SVGPathElement | null, rev = svg.current.reveal as SVGPathElement | null;
    if (!g || !cut || !rev) return;
    const c = s.cut * s.cut * (3 - 2 * s.cut), at = g.L * c, lift = s.lift, up = Math.max(0, lift);
    rev.style.strokeDashoffset = String(g.L - at);
    cut.style.opacity = String(s.cut > 0 ? clamp(1 - lift * 3) : 0);
    const show = s.on && s.cut > 0 && s.cut < 1 ? Math.min(1, s.cut * 12, (1 - s.cut) * 12) : 0;
    attr("sc", "opacity", show);
    if (show) {
      const a0 = cut.getPointAtLength(at), a1 = cut.getPointAtLength(Math.min(g.L, at + 1));
      const open = 16 * Math.abs(Math.sin(c * Math.PI * 7));
      attr("sc", "transform", `translate(${a0.x} ${a0.y}) rotate(${(Math.atan2(a1.y - a0.y, a1.x - a0.x) * 180) / Math.PI})`);
      attr("bA", "transform", `rotate(${-open})`);
      attr("bB", "transform", `rotate(${open})`);
    }
    const ty = -6 * lift, rot = -2 * lift;
    if (piece.current) piece.current.style.transform = lift ? `translateY(${ty}px) rotate(${rot}deg)` : "";
    if (paper.current) paper.current.style.opacity = String(clamp(lift * 4));
    if (hole.current) hole.current.style.opacity = String(clamp(lift * 3));
    attr("foldG", "opacity", up > 0.02 ? 1 : 0);
    attr("foldG", "transform", `translate(0 ${ty}) rotate(${rot} ${g.cx} ${g.cy})`);
    attr("fold", "transform", `translate(${g.ax} ${g.ay}) rotate(-45) scale(1 ${-up}) rotate(45) translate(${-g.ax} ${-g.ay})`);
  };

  /* one loop: the scissors run the outline, then a spring lifts the piece; it stops at rest */
  const tick = (now: number) => {
    const s = sim.current, dt = Math.min(32, now - s.last) / 1000;
    s.last = now;
    s.cut = s.on ? (scissorsRef.current ? Math.min(1, s.cut + dt / 0.56) : 1) : Math.max(0, s.cut - dt / 0.18);
    const target = s.on && s.cut >= 1 ? 1 : 0;
    if (target && !s.kicked) { s.kicked = true; s.v -= 6; } /* dips before it lifts */
    if (!s.on) s.kicked = false;
    for (let k = 0; k < 4; k++) {
      s.v += (260 * (target - s.lift) - 18 * s.v) * (dt / 4);
      s.lift += s.v * (dt / 4);
    }
    const rest = s.cut === (s.on ? 1 : 0) && Math.abs(target - s.lift) < 0.001 && Math.abs(s.v) < 0.01;
    if (rest) { s.lift = target; s.v = 0; }
    apply();
    s.raf = rest ? 0 : requestAnimationFrame(tick);
  };

  const toggle = () => {
    const s = sim.current;
    s.on = !s.on;
    setOn(s.on);
    setSay(s.on ? "Cut out" : "Pressed back");
    measure();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(s.raf);
      s.raf = 0; s.v = 0; s.cut = s.lift = s.on ? 1 : 0; s.kicked = s.on;
      apply();
    } else if (!s.raf) {
      s.last = performance.now();
      s.raf = requestAnimationFrame(tick);
    }
  };

  useEffect(() => {
    const s = sim.current, el = root.current;
    const sync = () => { measure(); apply(); };
    sync();
    const ro = typeof ResizeObserver === "undefined" || !el ? null : new ResizeObserver(sync);
    if (ro && el) ro.observe(el);
    return () => { ro?.disconnect(); cancelAnimationFrame(s.raf); s.raf = 0; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    toggle();
  }, [start]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={root} className={className ? `${p} ${className}` : p}>
      <span ref={slot} className={`${p}-slot`}>
        <span ref={hole} className={`${p}-hole`} aria-hidden="true" />
        <span ref={piece} className={`${p}-piece`}>
          <span ref={paper} className={`${p}-paper`} aria-hidden="true" />
          <button type="button" className={`${p}-button`} aria-pressed={on} onClick={toggle}>{title}</button>
        </span>
      </span>
      <svg className={`${p}-over`} aria-hidden="true">
        <defs>
          <mask id={`${uid}m`} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <path ref={sv("reveal")} fill="none" stroke="#fff" strokeWidth="10" />
          </mask>
          <linearGradient id={`${uid}a`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" className={`${p}-a0`} />
            <stop offset=".35" className={`${p}-a1`} />
            <stop offset=".7" className={`${p}-a2`} />
            <stop offset="1" className={`${p}-a3`} />
          </linearGradient>
        </defs>
        <path ref={sv("cut")} className={`${p}-cut`} mask={`url(#${uid}m)`} />
        <g ref={sv("foldG")} opacity="0">
          <path ref={sv("under")} className={`${p}-under`} />
          <path ref={sv("fold")} className={`${p}-fold`} fill={`url(#${uid}a)`} />
        </g>
        <g ref={sv("sc")} opacity="0">
          <g ref={sv("bA")}><line className={`${p}-blade`} x1="0" y1="0" x2="18" y2="0" /><circle className={`${p}-handle`} cx="-8" cy="0" r="4.5" /></g>
          <g ref={sv("bB")}><line className={`${p}-blade`} x1="0" y1="0" x2="18" y2="0" /><circle className={`${p}-handle`} cx="-8" cy="0" r="4.5" /></g>
        </g>
      </svg>
      <p className={`${p}-sr`} aria-live="polite">{say}</p>
    </div>
  );
}
