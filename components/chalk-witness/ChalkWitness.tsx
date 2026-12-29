// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { memo, useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import "./ChalkWitness.css";
import "../../tokens.css";

export interface ChalkWitnessProps {
  /** How many earlier versions a rub can dig down to (2 to 6). */
  depth?: number;
  /** Diameter of the rubbing lens in pixels. */
  eraser?: number;
  /** Versions of the line, oldest first; the last one is shown. */
  history?: string[];
  className?: string;
}

type Cell = { x: number; y: number; w: number; n: number };
type Point = { x: number; y: number };

export const DEFAULT_HISTORY = [
  "Ship the beta to ten teams next month.",
  "Ship the beta to twenty teams next month.",
  "Ship the beta to twenty teams on May 3.",
  "Open the beta to every team on May 3, free for 30 days.",
  "Open the beta to every team on May 10, free for 30 days.",
  "Open the beta to every team on May 10, free for 60 days.",
  "Open the beta to every team on May 10. Free for 60 days, then $8 per seat.",
];
const STEP = 150; // rubbed pixels per level
const HOLD = 450; // rest before the patches heal
const HEAL = 1200; // longest stagger + fade

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
/** Rubber-band a coordinate past the limits of [0, max]. */
const band = (v: number, max: number) => {
  const over = v < 0 ? -v : v > max ? v - max : 0;
  if (!over) return v;
  const soft = (1 - 1 / (over / 110 + 1)) * 60;
  return v < 0 ? -soft : max + soft;
};

const Hole = memo(function Hole({ x, y, r, level, text, width, delay }: { x: number; y: number; r: number; level: number; text: string; width: number; delay: number }) {
  return (
    <span className="maito-chalk-witness-hole" style={{ left: x - r, top: y - r, width: r * 2, height: r * 2, "--d": level, "--t": `${delay}ms` } as CSSProperties}>
      <span key={level} className="maito-chalk-witness-text maito-chalk-witness-past" style={{ left: r - x, top: r - y, width }}>
        {text}
      </span>
    </span>
  );
});

/* how far above the finger the rub shows, in px */
const LIFT = 36;

export function ChalkWitness({ depth = 4, eraser = 56, history = DEFAULT_HISTORY, className }: ChalkWitnessProps) {
  const HISTORY = history;
  const LAST = HISTORY.length - 1;
  const [pressed, setPressed] = useState(false);
  const [lens, setLens] = useState(false);
  const [healing, setHealing] = useState(false);
  const [hover, setHover] = useState(0);
  const [peek, setPeek] = useState(0);
  const [width, setWidth] = useState(0);
  const [live, setLive] = useState("");
  const [, setTick] = useState(0);
  const cells = useRef<Record<string, Cell>>({});
  const count = useRef(0);
  const boardRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ id: number; raw: Point; pos: Point; v: Point; t: number } | null>(null);
  const raf = useRef(0);
  const timer = useRef(0);

  const reach = Math.min(clamp(Math.round(depth), 2, 6), LAST);
  const size = clamp(Math.round(eraser), 32, 96);
  const r = size / 2;
  const cell = Math.max(12, size / 3);
  const hr = cell * 0.95;
  const levelOf = (w: number) => Math.min(reach, 1 + Math.floor(w / STEP));

  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      cancelAnimationFrame(raf.current);
    },
    [],
  );

  useEffect(() => {
    if (hover) setLive(`Version ${LAST - hover + 1}`);
  }, [hover]);

  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const out = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setPeek(0);
    };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, []);

  /** Pointer position in board pixels, corrected for the press scale. */
  const local = (e: { clientX: number; clientY: number }): Point => {
    const el = boardRef.current!;
    const b = el.getBoundingClientRect();
    const k = b.width ? el.offsetWidth / b.width : 1;
    return { x: (e.clientX - b.left) * k, y: (e.clientY - b.top) * k };
  };

  const place = (p: Point) => {
    if (lensRef.current) lensRef.current.style.transform = `translate3d(${p.x - r}px,${p.y - r}px,0)`;
  };

  const levelAt = (p: Point) => {
    let best = 0;
    for (const c of Object.values(cells.current)) {
      if (Math.hypot(c.x - p.x, c.y - p.y) <= hr) best = Math.max(best, levelOf(c.w));
    }
    return best;
  };

  const rub = (a: Point, b: Point) => {
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const steps = Math.max(1, Math.ceil(len / 6));
    const reachR = r - hr * 0.45;
    const gain = Math.max(len / steps, 4);
    for (let s = 1; s <= steps; s++) {
      const px = a.x + ((b.x - a.x) * s) / steps;
      const py = a.y + ((b.y - a.y) * s) / steps;
      const i0 = Math.floor((px - reachR) / cell), i1 = Math.floor((px + reachR) / cell);
      const j0 = Math.floor((py - reachR) / cell), j1 = Math.floor((py + reachR) / cell);
      for (let i = i0; i <= i1; i++) {
        for (let j = j0; j <= j1; j++) {
          const cx = (i + 0.5) * cell, cy = (j + 0.5) * cell;
          if (Math.hypot(cx - px, cy - py) > reachR) continue;
          const k = `${i},${j}`;
          const c = cells.current[k];
          if (c) c.w += gain;
          else cells.current[k] = { x: cx, y: cy, w: 0, n: count.current++ };
        }
      }
    }
    setTick((t) => t + 1);
  };

  const rest = useCallback(() => {
    drag.current = null;
    setLens(false);
    setHover(0);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setHealing(true);
      timer.current = window.setTimeout(() => {
        cells.current = {};
        count.current = 0;
        setHealing(false);
      }, HEAL);
    }, HOLD);
  }, []);

  const move = (d: NonNullable<typeof drag.current>, to: Point) => {
    rub(d.pos, to);
    d.pos = to;
    place(to);
    setHover(levelAt(to));
  };

  /* a finger rubs sideways (up and down stays the page's scroll); the rub lands above it */
  const finger = useRef<null | { id: number; x: number; y: number }>(null);
  const under = (e: ReactPointerEvent<HTMLDivElement>): Point => {
    const p = local(e);
    return e.pointerType === "mouse" ? p : { x: p.x, y: Math.max(hr * 0.5, p.y - LIFT) };
  };

  const begin = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    cancelAnimationFrame(raf.current);
    window.clearTimeout(timer.current);
    setHealing(false);
    setPeek(0);
    setPressed(true);
    setLens(true);
    const p = under(e);
    const d = { id: e.pointerId, raw: p, pos: p, v: { x: 0, y: 0 }, t: e.timeStamp };
    drag.current = d;
    move(d, p);
  };

  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if (e.pointerType === "mouse") begin(e);
    else finger.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const f = finger.current;
    if (f && f.id === e.pointerId) {
      const dx = Math.abs(e.clientX - f.x);
      if (dx < 8 || dx < Math.abs(e.clientY - f.y)) return;
      finger.current = null;
      begin(e);
      return;
    }
    const d = drag.current;
    const el = boardRef.current;
    if (!d || d.id !== e.pointerId || !el) return;
    const p = under(e);
    const dt = Math.max(1, e.timeStamp - d.t);
    d.v = { x: d.v.x * 0.4 + ((p.x - d.raw.x) / dt) * 0.6, y: d.v.y * 0.4 + ((p.y - d.raw.y) / dt) * 0.6 };
    d.raw = p;
    d.t = e.timeStamp;
    move(d, { x: band(p.x, el.offsetWidth), y: band(p.y, el.offsetHeight) });
  };

  const onUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const f = finger.current;
    if (f && f.id === e.pointerId) {
      finger.current = null;
      /* one tap goes one version back, then returns to the latest */
      if (e.type === "pointerup" && Math.hypot(e.clientX - f.x, e.clientY - f.y) <= 10) setPeek((n) => (n < reach ? n + 1 : 0));
      return;
    }
    const d = drag.current;
    const el = boardRef.current;
    if (!d || d.id !== e.pointerId || !pressed) return;
    setPressed(false);
    const still = e.timeStamp - d.t > 80 || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el || e.type === "pointercancel" || still) d.v = { x: 0, y: 0 };
    const v = { x: clamp(d.v.x, -2.4, 2.4), y: clamp(d.v.y, -2.4, 2.4) };
    let prev = 0;
    // Keep the velocity, coast with friction, spring back inside the limits, then rest.
    const glide = (now: number) => {
      const dt = prev ? Math.min(32, now - prev) : 16;
      prev = now;
      const w = el ? el.offsetWidth : 0, h = el ? el.offsetHeight : 0;
      const f = Math.exp(-dt / 190);
      const pull = 1 - Math.exp(-dt / 80);
      let x = d.pos.x + v.x * dt, y = d.pos.y + v.y * dt;
      const tx = clamp(x, 0, w), ty = clamp(y, 0, h);
      if (tx !== x) { x += (tx - x) * pull; v.x *= 0.7; }
      if (ty !== y) { y += (ty - y) * pull; v.y *= 0.7; }
      v.x *= f;
      v.y *= f;
      move(d, { x, y });
      if (Math.hypot(v.x, v.y) < 0.02 && Math.hypot(tx - x, ty - y) < 0.5) rest();
      else raf.current = requestAnimationFrame(glide);
    };
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(glide);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const next =
      e.key === "ArrowLeft" || e.key === "ArrowDown" ? peek + 1
      : e.key === "ArrowRight" || e.key === "ArrowUp" ? peek - 1
      : e.key === "Home" ? reach
      : e.key === "End" || e.key === "Escape" ? 0
      : -1;
    if (next < 0 && e.key !== "ArrowRight" && e.key !== "ArrowUp") return;
    e.preventDefault();
    setPeek(clamp(next, 0, reach));
  };

  const view = peek || hover;
  const shown = LAST - view;
  const longest = HISTORY.slice(LAST - reach).reduce((a, b) => (b.length > a.length ? b : a), "");
  const list = Object.entries(cells.current).sort((a, b) => a[1].w - b[1].w);

  return (
    <div
      ref={rootRef}
      className={`maito-chalk-witness-root${pressed ? " maito-chalk-witness-is-pressed" : ""}${view ? " maito-chalk-witness-is-past" : ""}${className ? ` ${className}` : ""}`}
      role="slider"
      tabIndex={0}
      aria-label="Version history"
      aria-valuemin={LAST - reach + 1}
      aria-valuemax={LAST + 1}
      aria-valuenow={shown + 1}
      aria-valuetext={`Version ${shown + 1}: ${HISTORY[shown]}`}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onKeyDown={onKey}
      onBlur={() => setPeek(0)}
    >
      <div ref={boardRef} className="maito-chalk-witness-board">
        <div className="maito-chalk-witness-text maito-chalk-witness-sizer" aria-hidden="true">
          {longest}
        </div>
        <div className="maito-chalk-witness-text maito-chalk-witness-now">{HISTORY[LAST]}</div>
        <div className={`maito-chalk-witness-dig${healing ? " maito-chalk-witness-is-healing" : ""}`} aria-hidden="true">
          {width > 0 &&
            list.map(([k, c]) => {
              const lv = levelOf(c.w);
              return <Hole key={k} x={c.x} y={c.y} r={hr} level={lv} text={HISTORY[LAST - lv]} width={width} delay={Math.min(c.n * 5, 420)} />;
            })}
        </div>
        {Array.from({ length: reach }, (_, n) => (
          <div
            key={n}
            className={`maito-chalk-witness-layer${peek > n ? " maito-chalk-witness-is-on" : ""}`}
            style={{ "--d": n + 1 } as CSSProperties}
            aria-hidden="true"
          >
            <div className="maito-chalk-witness-text maito-chalk-witness-past">{HISTORY[LAST - 1 - n]}</div>
          </div>
        ))}
        <span ref={lensRef} className="maito-chalk-witness-lens" style={{ width: size, height: size }} aria-hidden="true">
          <span className={`maito-chalk-witness-ring${lens ? " maito-chalk-witness-is-on" : ""}`} />
        </span>
      </div>

      <span className="maito-chalk-witness-count" aria-hidden="true">
        v
        <span className="maito-chalk-witness-window">
          <span className="maito-chalk-witness-roll" style={{ "--n": shown } as CSSProperties}>
            {HISTORY.map((_, n) => (
              <span key={n} className="maito-chalk-witness-digit">
                {n + 1}
              </span>
            ))}
          </span>
        </span>
      </span>

      <p className="maito-chalk-witness-sr" aria-live="polite">
        {live}
      </p>
    </div>
  );
}
