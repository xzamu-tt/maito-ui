// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./HoopFilters.css";
import "../../tokens.css";

const p = "maito-hoop-filters";

export type HoopFiltersCatalog = "events" | "jobs";

export type HoopFiltersProps = {
  /** Which sample tag set to show. */
  catalog?: HoopFiltersCatalog;
  /** Your own tags; replaces the sample catalog. */
  tags?: string[];
  /** Tags that start hooped. Defaults to the catalog's opening pair. */
  defaultSelected?: string[];
  /** Change this number to take every hoop off. */
  clear?: number;
  /** Called with the active tags after every change. */
  onChange?: (tags: string[]) => void;
  className?: string;
};

export const CATALOGS: Record<HoopFiltersCatalog, string[]> = {
  events: ["Free", "Today", "Nearby", "Outdoor", "Live music", "Family", "Late night", "Food", "Art", "Workshop", "Weekend", "Accessible", "Jazz", "Dance"],
  jobs: ["Remote", "Senior", "Full-time", "Design", "Frontend", "Visa", "Equity", "4-day week", "Part-time", "Junior", "Backend", "On-site"],
};
export const OPENING: Record<HoopFiltersCatalog, string[]> = { events: ["Today", "Live music"], jobs: ["Remote", "Design"] };

/* one hanging hoop: offset and swing angle, each on its own spring */
type Body = { x: number; y: number; vx: number; vy: number; a: number; va: number; free: boolean; held: boolean };
type Drag = { t: string; sx: number; sy: number; lx: number; ly: number; lt: number; vx: number; vy: number; moved: boolean };

const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
const PULL = 56; /* drag farther than this to take the hoop off */
const LIMIT = 84; /* past this the drag rubber-bands */

export function HoopFilters({
  catalog = "events",
  tags: tagsProp,
  defaultSelected,
  clear = 0,
  onChange,
  className,
}: HoopFiltersProps) {
  const tags = tagsProp ?? CATALOGS[catalog];
  const opening = defaultSelected ?? OPENING[catalog].filter((t) => tags.includes(t));
  const [sel, setSel] = useState<string[]>(opening);
  const [say, setSay] = useState("");
  const selRef = useRef(sel);
  const hangs = useRef(new Map<string, HTMLSpanElement>());
  const chips = useRef<(HTMLButtonElement | null)[]>([]);
  const bodies = useRef(new Map<string, Body>());
  const raf = useRef(0);
  const last = useRef(0);
  const timers = useRef<number[]>([]);
  const reduce = useRef(false);
  const drag = useRef<Drag | null>(null);

  const body = (t: string) => {
    let b = bodies.current.get(t);
    if (!b) { b = { x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, free: false, held: false }; bodies.current.set(t, b); }
    return b;
  };
  const paint = (t: string, b: Body) => {
    const el = hangs.current.get(t);
    if (el) el.style.transform = b.x || b.y || b.a ? `translate(${b.x.toFixed(2)}px,${b.y.toFixed(2)}px) rotate(${b.a.toFixed(2)}deg)` : "";
  };

  /* the loop runs only while a hoop is moving */
  const tick = (now: number) => {
    const dt = Math.min(0.032, (now - last.current) / 1000);
    last.current = now;
    let busy = false;
    bodies.current.forEach((b, t) => {
      if (b.held) return;
      if (b.free) {
        b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.9; b.vy *= 0.9;
        busy = true;
      } else {
        b.vx += (-260 * b.x - 20 * b.vx) * dt; b.vy += (-260 * b.y - 20 * b.vy) * dt;
        b.va += (-120 * b.a - 7 * b.va) * dt;
        b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
        if (Math.abs(b.x) + Math.abs(b.y) + Math.abs(b.a) < 0.15 && Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.va) < 2) {
          b.x = b.y = b.a = b.vx = b.vy = b.va = 0;
        } else busy = true;
      }
      paint(t, b);
    });
    raf.current = busy ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (raf.current || reduce.current) return;
    last.current = performance.now();
    raf.current = requestAnimationFrame(tick);
  };
  const rest = (t: string) => {
    const b = body(t);
    b.x = b.y = b.a = b.vx = b.vy = b.va = 0; b.free = false;
    paint(t, b);
  };

  const commit = (next: string[], note: string) => {
    selRef.current = next;
    setSel(next);
    setSay(note);
    onChange?.(next);
  };

  const hang = (t: string) => {
    if (selRef.current.includes(t)) return;
    const b = body(t);
    b.free = false;
    /* a small counter-swing, then the kick: it continues from wherever the hoop is */
    b.a -= 5; b.va += 230;
    commit([...selRef.current, t], `${t} on`);
    if (reduce.current) rest(t); else wake();
  };

  const unhang = (t: string, fling?: { vx: number; vy: number }) => {
    if (!selRef.current.includes(t)) return;
    const b = body(t);
    commit(selRef.current.filter(x => x !== t), `${t} off`);
    if (reduce.current) { rest(t); return; }
    if (fling) {
      /* pulled off: it keeps the throw while it fades, then goes home */
      b.free = true; b.vx = fling.vx; b.vy = fling.vy;
      timers.current.push(window.setTimeout(() => { if (b.free) rest(t); }, 240));
    }
    wake();
  };

  const toggle = (t: string) => (selRef.current.includes(t) ? unhang(t) : hang(t));

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const list = timers.current;
    return () => { cancelAnimationFrame(raf.current); raf.current = 0; list.forEach(t => window.clearTimeout(t)); };
  }, []);

  /* a new catalog starts with its two opening hoops at rest */
  const shownCat = useRef(catalog);
  useEffect(() => {
    if (shownCat.current === catalog) return;
    shownCat.current = catalog;
    bodies.current.clear();
    selRef.current = opening;
    setSel(opening);
  }, [catalog]);

  const firstClear = useRef(true);
  useEffect(() => {
    if (firstClear.current) { firstClear.current = false; return; }
    selRef.current.forEach((t, i) => {
      if (reduce.current || i === 0) unhang(t);
      else timers.current.push(window.setTimeout(() => unhang(t), i * 35));
    });
  }, [clear]); // eslint-disable-line react-hooks/exhaustive-deps

  const onKey = (i: number) => (e: KeyboardEvent<HTMLButtonElement>) => {
    let j = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") j = Math.min(tags.length - 1, i + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = Math.max(0, i - 1);
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = tags.length - 1;
    if (j < 0) return;
    e.preventDefault();
    chips.current[j]?.focus();
  };

  /* drag a hoop: it follows the pointer, springs back, or comes off past the limit */
  const onDown = (t: string) => (e: PointerEvent<HTMLSpanElement>) => {
    const b = body(t);
    b.held = true; b.vx = b.vy = b.va = 0;
    drag.current = { t, sx: e.clientX - b.x, sy: e.clientY - b.y, lx: e.clientX, ly: e.clientY, lt: e.timeStamp, vx: 0, vy: 0, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLSpanElement>) => {
    const d = drag.current;
    if (!d) return;
    const b = body(d.t);
    let dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) d.moved = true;
    if (dist > LIMIT) { const k = (LIMIT + (dist - LIMIT) * 0.3) / dist; dx *= k; dy *= k; }
    const dt = Math.max(1, e.timeStamp - d.lt) / 1000;
    d.vx = d.vx * 0.4 + ((e.clientX - d.lx) / dt) * 0.6; d.vy = d.vy * 0.4 + ((e.clientY - d.ly) / dt) * 0.6;
    d.lx = e.clientX; d.ly = e.clientY; d.lt = e.timeStamp;
    b.x = dx; b.y = dy; b.a = clamp(-dx / 4, 24);
    paint(d.t, b);
  };
  const onUp = (e: PointerEvent<HTMLSpanElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const b = body(d.t);
    b.held = false;
    const still = e.timeStamp - d.lt > 80;
    const vx = still ? 0 : clamp(d.vx, 1400), vy = still ? 0 : clamp(d.vy, 1400);
    if (!d.moved) { unhang(d.t); return; }
    if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > PULL) { unhang(d.t, { vx, vy }); return; }
    b.vx = vx; b.vy = vy; b.va = clamp(-vx * 0.4, 400);
    if (reduce.current) rest(d.t); else wake();
  };

  return (
    <div className={className ? `${p} ${className}` : p} role="group" aria-label="Filters">
      {tags.map((t, i) => {
        const on = sel.includes(t);
        return (
          <span key={`${catalog}-${t}`} className={on ? `${p}-item ${p}-on` : `${p}-item`}>
            <button
              type="button"
              ref={el => { chips.current[i] = el; }}
              className={`${p}-chip`}
              aria-pressed={on}
              onClick={() => toggle(t)}
              onKeyDown={onKey(i)}
            >
              {t}
            </button>
            <span
              ref={el => { if (el) hangs.current.set(t, el); else hangs.current.delete(t); }}
              className={`${p}-hang`}
              aria-hidden="true"
            >
              <span className={`${p}-drop`}>
                <i className={`${p}-hook`} />
                <span
                  className={`${p}-ring`}
                  onPointerDown={onDown(t)}
                  onPointerMove={onMove}
                  onPointerUp={onUp}
                  onPointerCancel={onUp}
                />
              </span>
            </span>
          </span>
        );
      })}
      <div className={`${p}-sr`} aria-live="polite">{say}</div>
    </div>
  );
}
