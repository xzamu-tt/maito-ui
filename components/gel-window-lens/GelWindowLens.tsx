// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import "./GelWindowLens.css";
import "../../tokens.css";

export type GelRow = { name: string; value: string; match?: boolean };
export type GelWindowLensSize = "s" | "l";

export interface GelWindowLensProps {
  rows?: GelRow[];
  /** Small or large lens. */
  size?: GelWindowLensSize;
  className?: string;
}

export const DEFAULT_ROWS: GelRow[] = [
  { name: "Studio rent", value: "$2,400" },
  { name: "Stock photos", value: "$180", match: true },
  { name: "Font license", value: "$96" },
  { name: "Cloud servers", value: "$640", match: true },
  { name: "Contractor", value: "$3,200" },
  { name: "Team trip", value: "$1,150", match: true },
];

const SIZES: Record<GelWindowLensSize, [number, number]> = { s: [156, 96], l: [220, 136] };
const START = { x: 8, y: 28 };
const EDGE = 6;
const DIGIT = 20;

function List({ rows }: { rows: GelRow[] }) {
  return (
    <ol className="maito-gel-window-lens-list">
      {rows.map((r, i) => (
        <li key={i} className={r.match ? "maito-gel-window-lens-row maito-gel-window-lens-hit" : "maito-gel-window-lens-row"}>
          <span className="maito-gel-window-lens-dot" />
          <span className="maito-gel-window-lens-name">{r.name}</span>
          <span className="maito-gel-window-lens-value">{r.value}</span>
        </li>
      ))}
    </ol>
  );
}

export function GelWindowLens({ rows = DEFAULT_ROWS, size = "l", className }: GelWindowLensProps) {
  const [count, setCount] = useState(0);
  const [say, setSay] = useState("");
  const [held, setHeld] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const total = rows.filter(r => r.match).length;

  const eng = useRef({
    x: START.x, y: START.y, s: 1, vx: 0, vy: 0, vs: 0, tx: START.x, ty: START.y,
    w: SIZES[size][0], h: SIZES[size][1], W: 0, H: 0, mids: [] as number[],
    held: false, raf: 0, last: 0, reduce: false, n: -1, rows,
  });
  eng.current.rows = rows;

  const measure = () => {
    const root = rootRef.current, e = eng.current;
    if (!root) return;
    e.W = root.clientWidth; e.H = root.clientHeight;
    e.mids = Array.from(root.querySelectorAll<HTMLElement>(":scope > .maito-gel-window-lens-list > .maito-gel-window-lens-row")).map(li => li.offsetTop + li.offsetHeight / 2);
  };
  const maxX = () => Math.max(EDGE, eng.current.W - eng.current.w - EDGE);
  const maxY = () => Math.max(EDGE, eng.current.H - eng.current.h - EDGE);
  const clamp = (v: number, hi: number) => Math.max(EDGE, Math.min(hi, v));
  /* past a limit the lens follows at a fraction that flattens out */
  const band = (v: number, hi: number) => {
    const over = v < EDGE ? v - EDGE : v > hi ? v - hi : 0;
    return over ? clamp(v, hi) + Math.sign(over) * 36 * (1 - 1 / (Math.abs(over) / 72 + 1)) : v;
  };

  const frame = (t: number) => {
    const e = eng.current;
    e.raf = 0;
    const dt = e.last ? Math.min(.032, (t - e.last) / 1000) : 1 / 60;
    e.last = t;
    const ts = e.held ? .97 : 1;
    if (e.reduce) { if (!e.held) { e.x = e.tx; e.y = e.ty; } e.s = 1; e.vx = e.vy = e.vs = 0; }
    else {
      if (e.held) { e.vx *= .82; e.vy *= .82; }
      else {
        e.vx += (-230 * (e.x - e.tx) - 22 * e.vx) * dt; e.vy += (-230 * (e.y - e.ty) - 22 * e.vy) * dt;
        e.x += e.vx * dt; e.y += e.vy * dt;
      }
      e.vs += (-420 * (e.s - ts) - 21 * e.vs) * dt;
      e.s += e.vs * dt;
    }
    const still = Math.abs(e.vx) + Math.abs(e.vy) < 3 && Math.abs(e.s - ts) < .001 && Math.abs(e.vs) < .01;
    const rest = still && (e.held || (Math.abs(e.x - e.tx) < .3 && Math.abs(e.y - e.ty) < .3));
    if (rest) { e.vx = e.vy = e.vs = 0; e.s = e.reduce ? 1 : ts; if (!e.held) { e.x = e.tx; e.y = e.ty; } }
    const skew = Math.max(-9, Math.min(9, -e.vx * .011));
    if (lensRef.current) lensRef.current.style.transform = `translate3d(${e.x}px, ${e.y}px, 0) skewX(${skew}deg) scale(${e.s})`;
    if (copyRef.current) copyRef.current.style.transform = `translate(${-e.x}px, ${-e.y}px)`;
    const n = e.mids.filter((m, i) => e.rows[i]?.match && m > e.y && m < e.y + e.h).length;
    if (n !== e.n) { e.n = n; setCount(n); }
    if (rest) { e.last = 0; if (!e.held) setSay(`${n} ${n === 1 ? "match" : "matches"} in view`); }
    else e.raf = requestAnimationFrame(frame);
  };
  const kick = () => { const e = eng.current; if (!e.raf) e.raf = requestAnimationFrame(frame); };

  const onDown = (ev: ReactPointerEvent<HTMLDivElement>) => {
    moved.current = false;
    if (ev.button) return;
    const e = eng.current, el = ev.currentTarget;
    const gx = ev.clientX - e.x, gy = ev.clientY - e.y, y0 = e.y;
    // a finger on the glass slides sideways and leaves vertical swipes to the page; the grip moves both ways
    const free = ev.pointerType === "mouse" || !!(ev.target as Element).closest(".maito-gel-window-lens-grip");
    const sx = ev.clientX, sy = ev.clientY;
    let lt = ev.timeStamp, lx = ev.clientX, ly = ev.clientY;
    el.setPointerCapture(ev.pointerId);
    e.held = true; e.vx = e.vy = 0; setHeld(true);
    const move = (m: PointerEvent) => {
      const dt = Math.max(1, m.timeStamp - lt) / 1000;
      e.vx = e.vx * .4 + ((m.clientX - lx) / dt) * .6; e.vy = e.vy * .4 + ((m.clientY - ly) / dt) * .6;
      lt = m.timeStamp; lx = m.clientX; ly = m.clientY;
      if (Math.hypot(m.clientX - sx, m.clientY - sy) > 6) moved.current = true;
      e.x = band(m.clientX - gx, maxX());
      if (free) e.y = band(m.clientY - gy, maxY());
      else e.vy = 0;
      kick();
    };
    const up = (u: PointerEvent) => {
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
      e.held = false; setHeld(false);
      if (!free) e.y = y0;
      if (u.type === "pointercancel" || u.timeStamp - lt > 80) e.vx = e.vy = 0;
      e.tx = clamp(e.x + e.vx * .16, maxX()); e.ty = clamp(e.y + e.vy * .16, maxY());
      kick();
    };
    el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    kick();
  };

  const onTap = (ev: MouseEvent<HTMLDivElement>) => {
    if (moved.current) { moved.current = false; return; }
    const e = eng.current;
    e.ty = clamp(ev.clientY - ev.currentTarget.getBoundingClientRect().top - e.h / 2, maxY());
    kick();
  };

  const onKey = (ev: KeyboardEvent<HTMLDivElement>) => {
    const e = eng.current, step = ev.shiftKey ? 88 : 22;
    const d: Record<string, [number, number]> = { ArrowRight: [step, 0], ArrowLeft: [-step, 0], ArrowDown: [0, step], ArrowUp: [0, -step] };
    const m = d[ev.key];
    if (!m) return;
    ev.preventDefault();
    e.tx = clamp(e.tx + m[0], maxX()); e.ty = clamp(e.ty + m[1], maxY());
    kick();
  };

  useEffect(() => {
    const e = eng.current, root = rootRef.current;
    e.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fit = () => { measure(); e.tx = clamp(e.tx, maxX()); e.ty = clamp(e.ty, maxY()); kick(); };
    fit();
    let ro: ResizeObserver | null = null;
    if (root && typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(fit); ro.observe(root); }
    return () => { ro?.disconnect(); cancelAnimationFrame(e.raf); e.raf = 0; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const e = eng.current;
    [e.w, e.h] = SIZES[size];
    measure();
    e.tx = clamp(e.tx, maxX()); e.ty = clamp(e.ty, maxY());
    kick();
  }, [size, rows]); // eslint-disable-line react-hooks/exhaustive-deps

  const cls = ["maito-gel-window-lens-root", size === "s" ? "maito-gel-window-lens-small" : "", className ?? ""].filter(Boolean).join(" ");
  const nums = Array.from({ length: total + 1 }, (_, i) => i);

  return (
    <div ref={rootRef} className={cls} onClick={onTap}>
      <List rows={rows} />
      <div
        ref={lensRef}
        className={held ? "maito-gel-window-lens-lens maito-gel-window-lens-held" : "maito-gel-window-lens-lens"}
        style={{ transform: `translate3d(${START.x}px, ${START.y}px, 0)` }}
        role="button"
        tabIndex={0}
        aria-label="Filter lens, arrows move"
        onPointerDown={onDown}
        onKeyDown={onKey}
      >
        <div className="maito-gel-window-lens-pane" aria-hidden="true">
          <div ref={copyRef} className="maito-gel-window-lens-copy" style={{ transform: `translate(${-START.x}px, ${-START.y}px)` }}>
            <List rows={rows} />
          </div>
        </div>
        <span className="maito-gel-window-lens-grip" aria-hidden="true" />
        <span className="maito-gel-window-lens-count" aria-hidden="true">
          <span className="maito-gel-window-lens-roll" style={{ transform: `translateY(${-count * DIGIT}px)` }}>
            {nums.map(n => <span key={n}>{n}</span>)}
          </span>
        </span>
      </div>
      <div className="maito-gel-window-lens-sr" aria-live="polite">{say}</div>
    </div>
  );
}
