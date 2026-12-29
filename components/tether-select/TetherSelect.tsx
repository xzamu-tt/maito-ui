// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./TetherSelect.css";
import "../../tokens.css";

const P = "maito-tether-select-";

export interface TetherSelectProps {
  /** Number of selected items, 0 to 8. Selecting inside the piece changes it too. */
  selected?: number;
  className?: string;
}

/* center x %, center y %, width px, height px, radius px */
const TILES: [number, number, number, number, number][] = [
  [18, 16, 72, 36, 18], [50, 13, 48, 48, 24], [82, 18, 52, 52, 14], [88, 54, 40, 64, 12],
  [76, 86, 76, 36, 18], [46, 88, 44, 44, 22], [16, 82, 48, 48, 14], [11, 48, 64, 44, 12],
];
const ORDER = [0, 3, 5, 7, 2, 6, 1, 4];
const KR = 22;
/* a touch target is never under 44px, even around a smaller shape */
const hit = (px: number) => Math.max(44, px);
const pick = (n: number) => new Set(ORDER.slice(0, Math.max(0, Math.min(TILES.length, Math.round(n) || 0))));

interface Thread { p: number; v: number; wait: number; on: boolean; landed: boolean }
interface Engine {
  w: number; h: number; x: number; y: number; vx: number; vy: number; s: number; vs: number;
  fx: number; fy: number; drag: boolean; raf: number; last: number; shown: number; t: Thread[];
}
interface Api { sync(sel: Set<number>): void; wake(): void }

export function TetherSelect({ selected = 3, className = "" }: TetherSelectProps) {
  const [sel, setSel] = useState(() => pick(selected));
  const [shown, setShown] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const knotRef = useRef<HTMLButtonElement>(null);
  const threadEls = useRef<(HTMLSpanElement | null)[]>([]);
  const tileEls = useRef<(HTMLButtonElement | null)[]>([]);
  const api = useRef<Api | null>(null);
  const first = useRef(true);
  const grab = useRef({ ox: 0, oy: 0, sx: 0, sy: 0, t: 0, moved: false });
  const eng = useRef<Engine>({
    w: 0, h: 0, x: 0, y: 0, vx: 0, vy: 0, s: 0, vs: 0, fx: 0.5, fy: 0.5, drag: false, raf: 0, last: 0, shown: 0,
    t: TILES.map(() => ({ p: 0, v: 0, wait: 0, on: false, landed: false })),
  });

  /* The engine: one rAF loop that springs the knot and the threads, and stops when they rest. */
  useEffect(() => {
    const root = rootRef.current!, knot = knotRef.current!, e = eng.current;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

    /* Rest spot: the center, leaning a quarter of the way toward the selected group. */
    const rest = () => {
      let n = 0, cx = 0, cy = 0;
      e.t.forEach((t, i) => { if (t.on) { n++; cx += TILES[i][0]; cy += TILES[i][1]; } });
      if (n) { e.fx = 0.5 + 0.25 * (cx / n / 100 - 0.5); e.fy = 0.5 + 0.25 * (cy / n / 100 - 0.5); }
      return { rx: e.fx * e.w, ry: e.fy * e.h, n };
    };
    const write = () => {
      knot.style.transform = `translate3d(${e.x}px,${e.y}px,0) scale(${e.s})`;
      knot.style.opacity = String(Math.min(1, e.s * 1.8));
      e.t.forEach((t, i) => {
        const el = threadEls.current[i];
        if (!el) return;
        const tx = (TILES[i][0] / 100) * e.w, ty = (TILES[i][1] / 100) * e.h, dx = e.x - tx, dy = e.y - ty;
        el.style.transform = `translate3d(${tx}px,${ty}px,0) rotate(${Math.atan2(dy, dx)}rad) scaleX(${Math.hypot(dx, dy) * t.p})`;
        el.style.opacity = t.p > 0.005 ? "0.7" : "0";
      });
      const c = e.t.filter(t => t.on && t.landed).length;
      if (c !== e.shown) { e.shown = c; setShown(c); }
    };
    const snap = () => {
      const { rx, ry, n } = rest();
      if (!e.drag) { e.x = rx; e.y = ry; }
      e.vx = e.vy = e.vs = 0; e.s = n ? 1 : 0;
      e.t.forEach(t => { t.p = t.on ? 1 : 0; t.v = 0; t.wait = 0; t.landed = t.on; });
      write();
    };
    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - e.last) / 1000)); e.last = now;
      const { rx, ry, n } = rest();
      let busy = e.drag;
      if (!e.drag) {
        e.vx += (170 * (rx - e.x) - 15 * e.vx) * dt; e.vy += (170 * (ry - e.y) - 15 * e.vy) * dt;
        e.x += e.vx * dt; e.y += e.vy * dt;
        if (Math.abs(e.vx) + Math.abs(e.vy) > 2 || Math.hypot(rx - e.x, ry - e.y) > 0.2) busy = true; else { e.x = rx; e.y = ry; e.vx = e.vy = 0; }
      }
      const st = n ? (e.drag ? 0.94 : 1) : 0;
      e.vs += (320 * (st - e.s) - 22 * e.vs) * dt; e.s = Math.max(0, e.s + e.vs * dt);
      if (Math.abs(e.vs) > 0.01 || Math.abs(st - e.s) > 0.002) busy = true; else { e.s = st; e.vs = 0; }
      e.t.forEach((t, i) => {
        const tg = t.on ? 1 : 0;
        if (t.wait > 0) { t.wait -= dt; busy = true; return; }
        if (t.p === tg && t.v === 0) return;
        t.v += (300 * (tg - t.p) - 26 * t.v) * dt; t.p += t.v * dt;
        if ((tg === 1 && t.p >= 1) || (tg === 0 && t.p <= 0) || (Math.abs(t.v) < 0.01 && Math.abs(tg - t.p) < 0.002)) { t.p = tg; t.v = 0; } else busy = true;
        if (t.on && t.p === 1 && !t.landed) {
          /* The thread lands: it nudges the knot along its own line and the count rolls. */
          t.landed = true; busy = true;
          const dx = e.x - (TILES[i][0] / 100) * e.w, dy = e.y - (TILES[i][1] / 100) * e.h, d = Math.hypot(dx, dy) || 1;
          if (!e.drag) { e.vx += (dx / d) * 110; e.vy += (dy / d) * 110; }
          e.vs += 1.6;
        }
      });
      write();
      e.raf = busy ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (mq.matches) return snap();
      if (!e.raf) { e.last = performance.now(); e.raf = requestAnimationFrame(step); }
    };
    const sync = (next: Set<number>) => {
      let k = 0, added = -1, adds = 0;
      ORDER.forEach(i => {
        const t = e.t[i], on = next.has(i);
        if (t.on === on) return;
        t.on = on; t.wait = k++ * 0.04;
        if (on) { added = i; adds++; } else t.landed = false;
      });
      const { rx, ry } = rest();
      if (e.s < 0.05 && !e.drag) { e.x = rx; e.y = ry; e.vx = e.vy = 0; }
      else if (adds === 1 && !e.drag) {
        /* Anticipation: the knot leans toward the new item and dips before the thread lands. */
        const dx = (TILES[added][0] / 100) * e.w - e.x, dy = (TILES[added][1] / 100) * e.h - e.y, d = Math.hypot(dx, dy) || 1;
        e.vx += (dx / d) * 70; e.vy += (dy / d) * 70; e.vs -= 1.2;
      }
      wake();
    };
    const ro = new ResizeObserver(() => {
      e.w = root.clientWidth; e.h = root.clientHeight;
      if (!e.raf && !e.drag) { const { rx, ry } = rest(); e.x = rx; e.y = ry; write(); }
    });
    e.w = root.clientWidth; e.h = root.clientHeight;
    ro.observe(root);
    api.current = { sync, wake };
    return () => { ro.disconnect(); cancelAnimationFrame(e.raf); e.raf = 0; api.current = null; };
  }, []);

  useEffect(() => { api.current?.sync(sel); }, [sel]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setSel(pick(selected));
  }, [selected]);

  const toggle = (i: number) => setSel(prev => {
    const next = new Set(prev);
    if (!next.delete(i)) next.add(i);
    return next;
  });
  const clear = () => {
    if (document.activeElement === knotRef.current) tileEls.current[0]?.focus();
    setSel(new Set());
  };
  const onKey = (ev: KeyboardEvent) => { if (ev.key === "Escape" && sel.size) clear(); };

  /* Knot drag: follows the pointer 1:1, rubber-bands at the edges, keeps its velocity on release. */
  const local = (ev: PointerEvent) => {
    const r = rootRef.current!.getBoundingClientRect();
    return { px: ev.clientX - r.left, py: ev.clientY - r.top };
  };
  const band = (v: number, max: number) => (v < KR ? KR + (v - KR) * 0.35 : v > max - KR ? max - KR + (v - max + KR) * 0.35 : v);
  const onDown = (ev: PointerEvent<HTMLButtonElement>) => {
    if (ev.button !== 0) return;
    const e = eng.current, { px, py } = local(ev);
    ev.currentTarget.setPointerCapture(ev.pointerId);
    grab.current = { ox: px - e.x, oy: py - e.y, sx: px, sy: py, t: ev.timeStamp, moved: false };
    e.drag = true; e.vx = e.vy = 0;
    api.current?.wake();
  };
  const onMove = (ev: PointerEvent) => {
    const e = eng.current, g = grab.current;
    if (!e.drag) return;
    const { px, py } = local(ev), nx = band(px - g.ox, e.w), ny = band(py - g.oy, e.h), dt = (ev.timeStamp - g.t) / 1000;
    if (dt > 0) { e.vx = 0.6 * ((nx - e.x) / dt) + 0.4 * e.vx; e.vy = 0.6 * ((ny - e.y) / dt) + 0.4 * e.vy; g.t = ev.timeStamp; }
    e.x = nx; e.y = ny;
    if (Math.hypot(px - g.sx, py - g.sy) > 4) g.moved = true;
    api.current?.wake();
  };
  const onUp = (ev: PointerEvent) => {
    const e = eng.current;
    if (!e.drag) return;
    e.drag = false;
    const sp = Math.hypot(e.vx, e.vy);
    if (ev.timeStamp - grab.current.t > 80) e.vx = e.vy = 0;
    else if (sp > 2400) { e.vx *= 2400 / sp; e.vy *= 2400 / sp; }
    api.current?.wake();
  };
  const onClick = () => {
    if (grab.current.moved) { grab.current.moved = false; return; }
    clear();
  };

  const n = sel.size;
  return (
    <div ref={rootRef} className={`${P}root ${className}`.trim()} role="group" aria-label="Items" onKeyDown={onKey}>
      {TILES.map((_, i) => (
        <span key={i} ref={el => { threadEls.current[i] = el; }} className={`${P}thread`} aria-hidden="true" />
      ))}
      {TILES.map(([x, y, w, h, r], i) => (
        <button
          key={i}
          ref={el => { tileEls.current[i] = el; }}
          type="button"
          className={`${P}tile${sel.has(i) ? ` ${P}on` : ""}`}
          style={{ left: `${x}%`, top: `${y}%`, width: hit(w), height: hit(h), marginLeft: -hit(w) / 2, marginTop: -hit(h) / 2 }}
          aria-pressed={sel.has(i)}
          aria-label={`Item ${i + 1}`}
          onClick={() => toggle(i)}
        >
          <span className={`${P}face`} style={{ borderRadius: r, inset: `${(hit(h) - h) / 2}px ${(hit(w) - w) / 2}px` }} />
        </button>
      ))}
      <button
        ref={knotRef}
        type="button"
        className={`${P}knot`}
        disabled={n === 0}
        aria-label={`Clear ${n} selected`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onClick={onClick}
      >
        <span className={`${P}disc`}>
          <span className={`${P}core`}>
            <span className={`${P}count`} aria-hidden="true">
              <span className={`${P}strip`} style={{ transform: `translateY(${(-shown * 100) / (TILES.length + 1)}%)` }}>
                {Array.from({ length: TILES.length + 1 }, (_, d) => <span key={d} className={`${P}digit`}>{d}</span>)}
              </span>
            </span>
          </span>
        </span>
      </button>
      <span className={`${P}sr`} aria-live="polite">{n} selected</span>
    </div>
  );
}
export default TetherSelect;
