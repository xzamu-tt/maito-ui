// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent as RKeyboardEvent, PointerEvent as RPointerEvent } from "react";
import "./SuspendedQuota.css";
import "../../tokens.css";

export interface SuspendedQuotaProps {
  /** Capacity in GB. */
  capacity?: number;
  /** Increment to drop a new file into the meter. */
  add?: number;
  /** Increment to pull the focused or last file out. */
  remove?: number;
  /** Files in the meter at the start, sizes in GB. */
  files?: QuotaFile[];
  /** Files dropped in by `add`, reused in order. */
  pool?: QuotaFile[];
  className?: string;
}

export type QuotaFile = { name: string; size: number };

const P = "maito-suspended-quota";

interface Item { id: number; name: string; size: number; out: boolean; at: number }
interface Body { x: number; y: number; vx: number; vy: number; s: number; o: number; tx: number; ty: number; mode: "rest" | "drag" | "fly" }
interface Drag { id: number; ox: number; oy: number; lx: number; ly: number; lt: number; vx: number; vy: number; free: boolean }

/* simulated data: 6 files, 4.6 GB */
export const DEFAULT_FILES: QuotaFile[] = [
  { name: "Launch cut", size: 1.3 }, { name: "Archive", size: 1 }, { name: "Photos", size: 0.8 },
  { name: "Stems", size: 0.6 }, { name: "Pitch deck", size: 0.5 }, { name: "Notes", size: 0.4 },
];
export const DEFAULT_POOL: QuotaFile[] = [{ name: "Clip", size: 0.8 }, { name: "Backup", size: 1.1 }, { name: "Draft", size: 0.5 }, { name: "Take", size: 0.7 }];
const seedItems = (files: QuotaFile[]): Item[] => files.map(({ name, size }, id) => ({ id, name, size, out: false, at: 0 }));
const PULL = 44; /* px of vertical pull before a file lets go */
const DRAG_GAIN = 0.35; /* resistance while the file is still held by the meter */

const used = (items: Item[]) => Math.round(items.reduce((a, i) => a + (i.out ? 0 : i.size), 0) * 10) / 10;

export function SuspendedQuota({ capacity = 10, add = 0, remove = 0, files = DEFAULT_FILES, pool = DEFAULT_POOL, className }: SuspendedQuotaProps) {
  const [SEED] = useState(() => seedItems(files));
  const [items, setItems] = useState<Item[]>(SEED);
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(-1);
  const [note, setNote] = useState("");

  /* touch: the bar is one surface, the nearest file is picked and removed with a button */
  const [picked, setPicked] = useState(-1);
  const scrub = useRef<null | { was: number }>(null);
  const finger = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const out = (e: globalThis.PointerEvent) => { if (!rootRef.current?.contains(e.target as Node)) setPicked(-1); };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, []);

  const trackRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const els = useRef(new Map<number, HTMLButtonElement>());
  const bodies = useRef(new Map<number, Body>());
  const lefts = useRef(new Map<number, number>());
  const drag = useRef<Drag | null>(null);
  const latest = useRef({ items, active, cap: capacity });
  const sim = useRef({ raf: 0, shown: used(SEED), target: used(SEED), nextId: SEED.length, reduced: false, mounted: false, add, remove });
  const kick = useRef<() => void>(() => {});

  const cap = Math.max(1, capacity);
  const total = used(items);
  const span = Math.max(cap, total);

  const paint = (id: number, b: Body) => {
    const el = els.current.get(id);
    if (!el) return;
    const still = b.x === 0 && b.y === 0 && b.s === 1;
    el.style.transform = still ? "" : `translate3d(${b.x.toFixed(2)}px,${b.y.toFixed(2)}px,0) scale(${b.s.toFixed(3)})`;
    el.style.opacity = b.o >= 1 ? "" : Math.max(0, b.o).toFixed(3);
  };

  /* one loop for every spring; it stops when everything rests */
  useEffect(() => {
    const s = sim.current;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = () => { s.reduced = mq.matches; };
    onMq();
    mq.addEventListener("change", onMq);
    let last = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.032, last ? (now - last) / 1000 : 0.016);
      last = now;
      let busy = false;
      const gone: number[] = [];
      bodies.current.forEach((b, id) => {
        if (b.mode === "fly") {
          const f = Math.pow(0.04, dt);
          b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= f; b.vy *= f;
          b.s += (0.72 - b.s) * Math.min(1, dt * 10);
          b.o -= dt / 0.34;
          if (b.o <= 0 || s.reduced) { b.o = 0; gone.push(id); } else busy = true;
        } else {
          const dragging = b.mode === "drag";
          const tx = dragging ? b.tx : 0, ty = dragging ? b.ty : 0;
          const k = dragging ? 1400 : 230, c = dragging ? 75 : 19;
          b.vx += (k * (tx - b.x) - c * b.vx) * dt; b.x += b.vx * dt;
          b.vy += (k * (ty - b.y) - c * b.vy) * dt; b.y += b.vy * dt;
          b.s += (1 - b.s) * Math.min(1, dt * 14);
          b.o += (1 - b.o) * Math.min(1, dt * 12);
          const near = Math.abs(tx - b.x) < 0.05 && Math.abs(ty - b.y) < 0.05 && Math.abs(b.vx) < 2 && Math.abs(b.vy) < 2 && Math.abs(1 - b.s) < 0.002 && b.o > 0.995;
          if (near || s.reduced) { b.x = tx; b.y = ty; b.vx = b.vy = 0; b.s = 1; b.o = 1; } else busy = true;
        }
        paint(id, b);
      });
      const d = s.target - s.shown;
      if (Math.abs(d) < 0.005 || s.reduced) s.shown = s.target;
      else { s.shown += d * Math.min(1, dt * 9); busy = true; }
      if (numRef.current) numRef.current.textContent = s.shown.toFixed(1);
      if (gone.length) setItems(cur => cur.filter(i => !gone.includes(i.id)));
      if (busy) s.raf = requestAnimationFrame(frame);
      else { s.raf = 0; last = 0; }
    };
    kick.current = () => { if (!s.raf) s.raf = requestAnimationFrame(frame); };
    return () => { cancelAnimationFrame(s.raf); s.raf = 0; mq.removeEventListener("change", onMq); };
  }, []);

  /* layout changed: keep every file where it visually is, then let it spring home */
  useLayoutEffect(() => {
    const s = sim.current;
    latest.current = { items, active, cap };
    const w = railRef.current?.clientWidth ?? 0;
    const seen = new Set<number>();
    let cum = 0;
    for (const it of items) {
      const f = it.out ? it.at : cum / span;
      if (!it.out) cum += it.size;
      seen.add(it.id);
      const prev = lefts.current.get(it.id);
      let b = bodies.current.get(it.id);
      if (!b) {
        const fresh = s.mounted && !s.reduced;
        b = { x: 0, y: fresh ? -34 : 0, vx: 0, vy: 0, s: fresh ? 0.6 : 1, o: fresh ? 0 : 1, tx: 0, ty: 0, mode: "rest" };
        bodies.current.set(it.id, b);
        paint(it.id, b);
      } else if (prev !== undefined && prev !== f && b.mode !== "fly") {
        b.x += (prev - f) * w;
        paint(it.id, b);
      }
      lefts.current.set(it.id, f);
    }
    bodies.current.forEach((_, id) => { if (!seen.has(id)) { bodies.current.delete(id); lefts.current.delete(id); } });
    s.mounted = true;
    s.target = total;
    kick.current();
  }, [items, active, cap, span, total]);

  const release = (id: number, vx: number, vy: number) => {
    const { items: cur, active: act } = latest.current;
    const it = cur.find(i => i.id === id);
    const b = bodies.current.get(id);
    if (!it || !b) return;
    b.mode = "fly"; b.vx = vx; b.vy = vy;
    const rest = cur.filter(i => !i.out && i.id !== id);
    const at = lefts.current.get(id) ?? 0;
    setItems(list => list.map(i => (i.id === id ? { ...i, out: true, at: i.out ? i.at : at } : i)));
    setNote(`Removed ${it.name}`);
    if (act === id && rest.length) {
      const idx = cur.filter(i => !i.out).findIndex(i => i.id === id);
      const next = rest[Math.min(Math.max(idx, 0), rest.length - 1)];
      setActive(next.id);
      if (document.activeElement === els.current.get(id)) els.current.get(next.id)?.focus({ preventScroll: true });
    }
    kick.current();
  };

  useEffect(() => {
    const s = sim.current;
    if (add === s.add) return;
    s.add = add;
    const { items: cur, cap: c } = latest.current;
    const { name, size } = pool[s.nextId % pool.length];
    if (used(cur) + size > c + 1e-6) {
      const t = trackRef.current;
      if (t) { t.classList.remove(`${P}-full`); void t.offsetWidth; t.classList.add(`${P}-full`); }
      setNote("Storage full");
      return;
    }
    const id = s.nextId++;
    setItems(list => [...list, { id, name: `${name} ${id}`, size, out: false, at: 0 }]);
    setNote(`Added ${name} ${id}`);
  }, [add]);

  useEffect(() => {
    const s = sim.current;
    if (remove === s.remove) return;
    s.remove = remove;
    const { items: cur, active: act } = latest.current;
    const live = cur.filter(i => !i.out);
    const pick = live.find(i => i.id === act) ?? live[live.length - 1];
    if (pick) release(pick.id, 0, -520);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remove]);

  const pickAt = (x: number) => {
    let best = -1, min = Infinity;
    for (const it of latest.current.items) {
      const r = it.out ? null : els.current.get(it.id)?.getBoundingClientRect();
      if (!r) continue;
      const d = Math.max(r.left - x, 0, x - r.right);
      if (d < min) { min = d; best = it.id; }
    }
    setPicked(best);
    if (best >= 0) setActive(best);
  };
  const trackDown = (e: RPointerEvent<HTMLDivElement>) => {
    finger.current = e.pointerType !== "mouse";
    if (!finger.current) { setPicked(-1); return; }
    scrub.current = { was: picked };
    pickAt(e.clientX);
  };

  const onDown = (e: RPointerEvent<HTMLButtonElement>, it: Item) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || it.out || drag.current) return;
    const b = bodies.current.get(it.id);
    if (!b) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    /* grab from wherever the file is right now, even mid-spring */
    drag.current = { id: it.id, ox: e.clientX - b.x / DRAG_GAIN, oy: e.clientY - b.y / DRAG_GAIN, lx: e.clientX, ly: e.clientY, lt: e.timeStamp, vx: 0, vy: 0, free: false };
    b.mode = "drag"; b.tx = b.x; b.ty = b.y;
    setHeld(it.id);
    setActive(it.id);
  };
  const onMove = (e: RPointerEvent<HTMLButtonElement>, it: Item) => {
    const d = drag.current;
    const b = bodies.current.get(it.id);
    if (!d || d.id !== it.id || !b) return;
    const dx = e.clientX - d.ox, dy = e.clientY - d.oy;
    const dt = (e.timeStamp - d.lt) / 1000;
    if (dt > 0) {
      d.vx = d.vx * 0.6 + ((e.clientX - d.lx) / dt) * 0.4;
      d.vy = d.vy * 0.6 + ((e.clientY - d.ly) / dt) * 0.4;
      d.lx = e.clientX; d.ly = e.clientY; d.lt = e.timeStamp;
    }
    if (!d.free && Math.abs(dy) > PULL) {
      d.free = true;
      const at = lefts.current.get(it.id) ?? 0;
      setItems(list => list.map(i => (i.id === it.id ? { ...i, out: true, at } : i)));
    }
    const g = d.free ? 1 : DRAG_GAIN;
    b.tx = dx * g; b.ty = dy * g;
    kick.current();
  };
  const onUp = (e: RPointerEvent<HTMLButtonElement>, it: Item, cancelled: boolean) => {
    const d = drag.current;
    const b = bodies.current.get(it.id);
    if (!d || d.id !== it.id) return;
    drag.current = null;
    setHeld(-1);
    if (!b) return;
    const dy = e.clientY - d.oy;
    if (!d.free) b.mode = "rest";
    else if (cancelled || Math.abs(dy) < PULL * 0.6) {
      b.mode = "rest";
      setItems(list => list.map(i => (i.id === it.id ? { ...i, out: false } : i)));
    } else {
      const slow = Math.hypot(d.vx, d.vy) < 160 || e.timeStamp - d.lt > 80;
      release(it.id, slow ? 0 : d.vx, slow ? Math.sign(dy) * 260 : d.vy);
    }
    kick.current();
  };
  const onKey = (e: RKeyboardEvent<HTMLButtonElement>, it: Item) => {
    const live = items.filter(i => !i.out);
    const i = live.findIndex(x => x.id === it.id);
    let to = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") to = Math.min(live.length - 1, i + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") to = Math.max(0, i - 1);
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = live.length - 1;
    else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); if (i >= 0) release(it.id, 0, -520); return; }
    if (to < 0 || !live[to]) return;
    e.preventDefault();
    setActive(live[to].id);
    els.current.get(live[to].id)?.focus({ preventScroll: true });
  };

  const chosen = items.find(i => !i.out && i.id === picked);
  const tabStop = items.some(i => !i.out && i.id === active) ? active : items.find(i => !i.out)?.id;
  let cum = 0;

  return (
    <div className={className ? `${P} ${className}` : P} ref={rootRef}>
      <div className={`${P}-read`} role="meter" aria-label="Storage used" aria-valuemin={0} aria-valuemax={cap} aria-valuenow={total} aria-valuetext={`${total.toFixed(1)} of ${cap} GB`}>
        <span className={`${P}-num`} ref={numRef}>{used(SEED).toFixed(1)}</span>
        <span className={`${P}-of`}>/ {cap} GB</span>
        {chosen && <span className={`${P}-picked`}>{chosen.name} · {chosen.size.toFixed(1)}</span>}
      </div>
      <div className={`${P}-track`} ref={trackRef} role="group" aria-label="Stored files" onAnimationEnd={e => e.currentTarget.classList.remove(`${P}-full`)}
        onPointerDown={trackDown}
        onPointerMove={e => { if (scrub.current) pickAt(e.clientX); }}
        onPointerUp={() => { scrub.current = null; }}
        onPointerCancel={() => { if (scrub.current) setPicked(scrub.current.was); scrub.current = null; }}
      >
        <div className={`${P}-rail`} ref={railRef}>
          {items.map(it => {
            const f = it.out ? it.at : cum / span;
            if (!it.out) cum += it.size;
            return (
              <button
                key={it.id}
                type="button"
                ref={el => { if (el) els.current.set(it.id, el); else els.current.delete(it.id); }}
                className={`${P}-seg`}
                style={{ left: `${(f * 100).toFixed(3)}%`, width: `${((it.size / span) * 100).toFixed(3)}%` }}
                data-out={it.out ? "" : undefined}
                data-picked={picked === it.id && !it.out ? "" : undefined}
                data-held={held === it.id ? "" : undefined}
                tabIndex={it.id === tabStop ? 0 : -1}
                aria-hidden={it.out && held !== it.id ? true : undefined}
                aria-label={`${it.name}, ${it.size.toFixed(1)} GB`}
                aria-keyshortcuts="Delete"
                onFocus={() => { if (!it.out) setActive(it.id); }}
                onKeyDown={e => onKey(e, it)}
                onClick={e => { if (e.detail === 0) setPicked(it.id); }}
                onPointerDown={e => onDown(e, it)}
                onPointerMove={e => onMove(e, it)}
                onPointerUp={e => onUp(e, it, false)}
                onPointerCancel={e => onUp(e, it, true)}
              >
                <span className={`${P}-fill`} />
              </button>
            );
          })}
        </div>
      </div>
      <div className={`${P}-actions`}>
        {chosen && (
          <button type="button" className={`${P}-remove`} aria-label={`Remove ${chosen.name}`} onClick={() => { release(chosen.id, 0, -520); setPicked(-1); }}>
            Remove
          </button>
        )}
      </div>
      <div className={`${P}-sr`} aria-live="polite">{note}</div>
    </div>
  );
}
