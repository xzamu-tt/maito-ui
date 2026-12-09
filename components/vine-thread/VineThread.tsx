// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import "./VineThread.css";
import "../../tokens.css";

export type VineThreadProps = {
  /** How many leaves grow on the stem. */
  leaves?: number;
  /** The selected leaf, counted from the root. */
  value?: number;
};

const P = "maito-vine-thread";
const W = 240, BASE = 40, GAP = 72, TOP = 64, LEAF = 44;
const STIFF = 170, DAMP = 18, KICK = 260;
const stemX = (d: number) => W / 2 + 22 * Math.sin(d / 70 + 0.4);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(v) || lo));

export function VineThread({ leaves = 5, value = 3 }: VineThreadProps) {
  const n = clamp(leaves, 2, 7);
  const H = BASE + (n - 1) * GAP + TOP;
  const dOf = (i: number) => BASE + i * GAP;
  const gid = useId().replace(/:/g, "");

  const first = clamp(value, 1, n) - 1;
  const [sel, setSel] = useState(first);
  const [lit, setLit] = useState<number | null>(first);

  const clip = useRef<HTMLDivElement>(null);
  const inner = useRef<SVGSVGElement>(null);
  const group = useRef<HTMLDivElement>(null);
  /* spring state of the trace: p = lit height from the root, v = velocity */
  const sim = useRef({ p: dOf(first), v: 0, to: dOf(first), raf: 0, t: 0, target: first, H });
  sim.current.H = H;

  const paint = useCallback(() => {
    const s = sim.current, off = s.H - Math.max(0, s.p);
    if (clip.current) clip.current.style.transform = `translateY(${off.toFixed(2)}px)`;
    if (inner.current) inner.current.style.transform = `translateY(${(-off).toFixed(2)}px)`;
  }, []);

  const nod = useCallback((i: number, dir: number) => {
    const el = group.current?.querySelector<HTMLElement>(`[data-nod="${i}"]`);
    el?.animate?.(
      [{ transform: "rotate(0deg)" }, { transform: `rotate(${-7 * dir}deg)`, offset: 0.3 }, { transform: `rotate(${3 * dir}deg)`, offset: 0.65 }, { transform: "rotate(0deg)" }],
      { duration: 520, easing: "cubic-bezier(.22,1,.36,1)" },
    );
  }, []);

  const go = useCallback((i: number) => {
    const s = sim.current;
    s.target = i;
    s.to = BASE + i * GAP;
    setSel(i);
    if (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(s.raf); s.raf = 0;
      s.p = s.to; s.v = 0;
      paint(); setLit(i);
      return;
    }
    if (Math.abs(s.to - s.p) < 1 && !s.raf) { setLit(i); return; }
    setLit(null);
    /* anticipation: a short pull the other way before the climb */
    s.v -= Math.sign(s.to - s.p) * KICK;
    if (s.raf) return;
    s.t = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.032, s.t ? (now - s.t) / 1000 : 0.016);
      s.t = now;
      const before = s.p;
      s.v += (STIFF * (s.to - s.p) - DAMP * s.v) * dt;
      s.p += s.v * dt;
      /* leaves the trace passes nod; the chosen one lights on arrival */
      const lo = Math.min(before, s.p), hi = Math.max(before, s.p);
      for (let d = BASE, k = 0; d <= hi; d += GAP, k++) {
        if (d <= lo) continue;
        if (k === s.target) setLit(k); else nod(k, Math.sign(s.v));
      }
      if (Math.abs(s.to - s.p) < 0.3 && Math.abs(s.v) < 4) {
        s.p = s.to; s.v = 0; s.raf = 0;
        paint(); setLit(s.target);
        return;
      }
      paint();
      s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  }, [nod, paint]);

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);
  const seen = useRef(first);
  useEffect(() => {
    if (first === seen.current && sim.current.target < n) return;
    seen.current = first;
    go(Math.min(first, n - 1));
  }, [first, n, go]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = e.key;
    const to = k === "ArrowUp" || k === "ArrowRight" ? Math.min(n - 1, sel + 1)
      : k === "ArrowDown" || k === "ArrowLeft" ? Math.max(0, sel - 1)
      : k === "Home" ? 0 : k === "End" ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    if (to !== sel) go(to);
    group.current?.querySelector<HTMLElement>(`[data-leaf="${to}"]`)?.focus();
  };

  let path = "";
  for (let d = 0; d <= dOf(n - 1) + 28; d += 4) path += (path ? "L" : "M") + stemX(d).toFixed(1) + " " + (H - d);
  const off = H - dOf(first);

  return (
    <div className={P} style={{ height: H }}>
      <svg className={`${P}-svg`} width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <path className={`${P}-stem`} d={path} />
      </svg>
      <div className={`${P}-clip`} ref={clip} style={{ transform: `translateY(${off}px)` }} aria-hidden="true">
        <svg className={`${P}-svg`} ref={inner} width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ transform: `translateY(${-off}px)` }}>
          <defs>
            <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1="0" y1={H} x2="0" y2="0">
              <stop className={`${P}-stop-a`} offset="0" />
              <stop className={`${P}-stop-b`} offset=".2" />
              <stop className={`${P}-stop-c`} offset="1" />
            </linearGradient>
          </defs>
          <path className={`${P}-trace`} d={path} stroke={`url(#${gid})`} />
        </svg>
      </div>
      <div className={`${P}-leaves`} ref={group} role="radiogroup" aria-label="Vine leaves" onKeyDown={onKey}>
        {Array.from({ length: n }, (_, i) => {
          const d = dOf(i), side = i % 2 ? -1 : 1;
          const tilt = (-6 + ((i * 7) % 5) * 3).toFixed(0);
          return (
            <div key={i} className={`${P}-node`} style={{ left: `${stemX(d).toFixed(1)}px`, top: H - d, transform: `scaleX(${side}) rotate(${tilt}deg)` }}>
              <div className={`${P}-nod`} data-nod={i}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={sel === i}
                  aria-label={`Leaf ${i + 1}`}
                  tabIndex={sel === i ? 0 : -1}
                  data-leaf={i}
                  className={`${P}-leaf${lit === i ? ` ${P}-lit` : ""}`}
                  onClick={() => { if (i !== sel) go(i); }}
                >
                  <span className={`${P}-aurora`} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <div className={`${P}-live`} aria-live="polite">{`Leaf ${sel + 1} of ${n}`}</div>
    </div>
  );
}
