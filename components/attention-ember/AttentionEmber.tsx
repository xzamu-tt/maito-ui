// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import "./AttentionEmber.css";
import "../../tokens.css";

export type WaitingItem = {
  title: string;
  /** Minutes this item has been waiting. */
  minutes: number;
};

export interface AttentionEmberProps {
  items?: WaitingItem[];
  /** How many items are waiting, from 1 to 5. */
  count?: number;
  /** Change this number to bring every item back. */
  reset?: number;
  /** Called with the title of an item when it is marked done. */
  onResolve?: (title: string) => void;
  className?: string;
}

export const DEFAULT_ITEMS: WaitingItem[] = [
  { title: "Refund #4821", minutes: 14 },
  { title: "Theme fix", minutes: 6 },
  { title: "Sign NDA", minutes: 3 },
  { title: "Review PR #312", minutes: 1 },
  { title: "Drop old table", minutes: 0 },
];

const ROW = 48;
const MAX = 5;
const DOT_X = 20;
const K = 260; // spring stiffness
const C = 22; // spring damping: one small overshoot, then rest
const HOLD = 90; // ms of counter-move before the flight

type Item = WaitingItem & { id: number };

const clampCount = (n: number) => Math.max(1, Math.min(MAX, Math.round(n)));
const seed = (items: WaitingItem[], count: number): Item[] =>
  items.slice(0, clampCount(count)).map((it, i) => ({ ...it, id: i + 1 }));
const mostUrgent = (list: Item[]) => (list.length ? list.reduce((a, b) => (a.minutes >= b.minutes ? a : b)).id : null);
const waited = (m: number) => (m < 1 ? "now" : m < 60 ? `${m}m` : `${Math.floor(m / 60)}h`);
const rowY = (i: number) => i * ROW + ROW / 2;

export function AttentionEmber({
  items = DEFAULT_ITEMS,
  count = 4,
  reset = 0,
  onResolve,
  className,
}: AttentionEmberProps) {
  const [list, setList] = useState<Item[]>(() => seed(items, count));
  const [hot, setHot] = useState<number | null>(() => mostUrgent(seed(items, count)));
  const [roving, setRoving] = useState<number | null>(null);
  const [leaving, setLeaving] = useState<(Item & { at: number })[]>([]);
  const [dropAt, setDropAt] = useState<number | null>(null);
  const [say, setSay] = useState("");

  const hotIndex = list.findIndex(it => it.id === hot);
  const out = hot === null;

  /* first paint position; later the spring owns the transform */
  const [firstTransform] = useState(() => `translate(${DOT_X}px,${rowY(Math.max(0, hotIndex))}px)`);

  const emberRef = useRef<HTMLLIElement>(null);
  const rowRefs = useRef(new Map<number, HTMLLIElement>());
  const eng = useRef({
    y: rowY(Math.max(0, hotIndex)), vy: 0, ox: 0, vx: 0, ty: rowY(Math.max(0, hotIndex)),
    hy: 0, holdUntil: 0, arc: false, placed: false, raf: 0, last: 0, reduce: false,
    drag: null as null | { y0: number; ey: number; py: number; pt: number; v: number },
  });

  const place = () => {
    const e = eng.current, el = emberRef.current;
    if (!el) return;
    const s = Math.min(.45, Math.abs(e.vy) / 1800);
    el.style.transform = `translate(${DOT_X + e.ox}px,${e.y}px) scale(${1 - s * .5},${1 + s})`;
  };

  const frame = (now: number) => {
    const e = eng.current;
    e.raf = 0;
    if (e.drag) { e.last = 0; return; }
    const dt = Math.min(.032, (now - (e.last || now)) / 1000);
    e.last = now;
    const holding = now < e.holdUntil;
    if (!holding && e.arc) { e.arc = false; e.vx += 240; }
    const ty = holding ? e.hy : e.ty;
    const h = dt / 4;
    for (let n = 0; n < 4; n++) {
      e.vy += (K * (ty - e.y) - C * e.vy) * h; e.y += e.vy * h;
      e.vx += (-K * e.ox - C * e.vx) * h; e.ox += e.vx * h;
    }
    const rest = !holding && Math.abs(e.ty - e.y) < .1 && Math.abs(e.vy) < 2 && Math.abs(e.ox) < .1 && Math.abs(e.vx) < 2;
    if (rest) { e.y = e.ty; e.vy = 0; e.ox = 0; e.vx = 0; e.last = 0; place(); return; }
    place();
    e.raf = requestAnimationFrame(frame);
  };
  const kick = () => { const e = eng.current; if (!e.raf) e.raf = requestAnimationFrame(frame); };

  /* send the ember to a row: small counter-move, flight, overshoot, rest */
  const flyTo = (i: number) => {
    const e = eng.current, ty = rowY(i);
    e.ty = ty;
    if (e.reduce || !e.placed) {
      e.placed = true; e.y = ty; e.vy = 0; e.ox = 0; e.vx = 0; e.holdUntil = 0; e.arc = false;
      place();
      return;
    }
    const far = Math.abs(ty - e.y) > ROW / 2;
    if (far && !e.drag && Math.abs(e.vy) < 60) {
      e.hy = e.y - Math.sign(ty - e.y) * 5;
      e.holdUntil = performance.now() + HOLD;
      e.arc = true;
    } else { e.holdUntil = 0; e.arc = false; }
    kick();
  };

  useEffect(() => {
    const e = eng.current;
    e.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(e.raf);
  }, []);

  /* reseed when the count or reset changes */
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const next = seed(items, count);
    setList(next); setHot(mostUrgent(next)); setLeaving([]); setRoving(null);
    eng.current.placed = false;
  }, [count, reset]); // eslint-disable-line react-hooks/exhaustive-deps

  /* the ember follows the most urgent row */
  useEffect(() => {
    if (hotIndex >= 0) flyTo(hotIndex);
  }, [hot, hotIndex, list]); // eslint-disable-line react-hooks/exhaustive-deps

  const announce = (next: Item[], h: number | null) => {
    const it = next.find(x => x.id === h);
    setSay(it ? `Next: ${it.title}` : "Nothing is waiting");
  };

  const resolve = (id: number) => {
    const idx = list.findIndex(it => it.id === id);
    if (idx < 0) return;
    const it = list[idx];
    const next = list.filter(x => x.id !== id);
    const h = id === hot ? mostUrgent(next) : hot;
    const hadFocus = !!rowRefs.current.get(id)?.contains(document.activeElement);
    setLeaving(l => [...l, { ...it, at: idx }]);
    window.setTimeout(() => setLeaving(l => l.filter(x => x.id !== id)), 260);
    setList(next); setHot(h);
    onResolve?.(it.title);
    announce(next, h);
    if (hadFocus && next.length) {
      const target = next[Math.min(idx, next.length - 1)].id;
      setRoving(target);
      requestAnimationFrame(() => rowRefs.current.get(target)?.focus());
    }
  };

  const moveHot = (id: number) => {
    if (id === hot) return;
    setHot(id);
    announce(list, id);
  };

  const rove = roving !== null && list.some(it => it.id === roving) ? roving : hot ?? list[0]?.id ?? null;

  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const i = list.findIndex(it => it.id === rove);
    if (i < 0) return;
    const go = (j: number) => {
      const it = list[Math.max(0, Math.min(list.length - 1, j))];
      setRoving(it.id);
      rowRefs.current.get(it.id)?.focus();
      return it;
    };
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const it = go(i + (e.key === "ArrowDown" ? 1 : -1));
      if (e.shiftKey) moveHot(it.id);
    } else if (e.key === "Home") { e.preventDefault(); go(0); }
    else if (e.key === "End") { e.preventDefault(); go(list.length - 1); }
    else if (e.key === "Enter" && (e.target as HTMLElement).tagName === "LI") { e.preventDefault(); resolve(list[i].id); }
  };

  /* drag the ember onto another row: 1:1, rubber band past the ends, velocity kept */
  const onEmberDown = (ev: ReactPointerEvent<HTMLLIElement>) => {
    if (out) return;
    ev.preventDefault();
    ev.currentTarget.setPointerCapture(ev.pointerId);
    const e = eng.current;
    e.holdUntil = 0; e.arc = false; e.vy = 0;
    e.drag = { y0: ev.clientY, ey: e.y, py: ev.clientY, pt: ev.timeStamp, v: 0 };
  };
  const onEmberMove = (ev: ReactPointerEvent<HTMLLIElement>) => {
    const e = eng.current, d = e.drag;
    if (!d) return;
    const top = rowY(0), bot = rowY(list.length - 1);
    let y = d.ey + ev.clientY - d.y0;
    if (y < top) y = top - (top - y) * .3;
    if (y > bot) y = bot + (y - bot) * .3;
    const dt = ev.timeStamp - d.pt;
    if (dt > 0) { d.v = d.v * .4 + ((ev.clientY - d.py) / dt) * 600; d.py = ev.clientY; d.pt = ev.timeStamp; }
    e.y = y; e.vy = 0;
    place();
    setDropAt(Math.max(0, Math.min(list.length - 1, Math.round((y - top) / ROW))));
  };
  const onEmberUp = () => {
    const e = eng.current, d = e.drag;
    if (!d) return;
    e.drag = null;
    setDropAt(null);
    e.vy = e.reduce ? 0 : Math.max(-1600, Math.min(1600, d.v));
    const j = Math.max(0, Math.min(list.length - 1, Math.round((e.y + e.vy * .12 - rowY(0)) / ROW)));
    const id = list[j].id;
    if (id === hot) flyTo(j); else moveHot(id);
  };

  const rows: { it: Item; i: number; gone: boolean }[] = [
    ...list.map((it, i) => ({ it, i, gone: false })),
    ...leaving.map(it => ({ it, i: it.at, gone: true })),
  ];

  return (
    <div className={className ? `maito-attention-ember-root ${className}` : "maito-attention-ember-root"}>
      <ul className="maito-attention-ember-list" aria-label="Waiting queue" onKeyDown={onKey} style={{ height: clampCount(count) * ROW }}>
        {rows.map(({ it, i, gone }) => {
          const isHot = !gone && it.id === hot;
          const cls = ["maito-attention-ember-row"];
          if (isHot) cls.push("maito-attention-ember-hot");
          if (gone) cls.push("maito-attention-ember-gone");
          if (dropAt === i && !gone) cls.push("maito-attention-ember-target");
          return (
            <li
              key={it.id}
              ref={el => { if (el && !gone) rowRefs.current.set(it.id, el); else if (!gone) rowRefs.current.delete(it.id); }}
              className={cls.join(" ")}
              tabIndex={gone ? undefined : it.id === rove ? 0 : -1}
              aria-hidden={gone || undefined}
              aria-current={isHot || undefined}
              aria-label={gone ? undefined : `${it.title}, waiting ${waited(it.minutes)}`}
              style={{ transform: `translate(${gone ? -10 : 0}px,${i * ROW}px)`, transitionDelay: gone ? "0ms" : `${i * 30}ms` } as CSSProperties}
              onFocus={() => !gone && setRoving(it.id)}
              onClick={() => { if (!gone) moveHot(it.id); }}
            >
              <span className="maito-attention-ember-seat" aria-hidden="true" />
              <span className="maito-attention-ember-title" aria-hidden="true">{it.title}</span>
              <span className="maito-attention-ember-timer" aria-hidden="true">{waited(it.minutes)}</span>
              <button
                type="button"
                className="maito-attention-ember-done"
                tabIndex={!gone && it.id === rove ? 0 : -1}
                aria-label={`Mark ${it.title} done`}
                onClick={ev => { ev.stopPropagation(); if (!gone) resolve(it.id); }}
              >Done</button>
            </li>
          );
        })}
        <li
          ref={emberRef}
          className={out ? "maito-attention-ember-ember maito-attention-ember-out" : "maito-attention-ember-ember"}
          aria-hidden="true"
          style={{ transform: firstTransform }}
          onPointerDown={onEmberDown}
          onPointerMove={onEmberMove}
          onPointerUp={onEmberUp}
          onPointerCancel={onEmberUp}
        >
          <span className="maito-attention-ember-halo" />
          <span className="maito-attention-ember-core" />
          <span className="maito-attention-ember-hit" />
        </li>
      </ul>
      <p className={out ? "maito-attention-ember-clear maito-attention-ember-shown" : "maito-attention-ember-clear"} aria-hidden="true">All clear</p>
      <p className="maito-attention-ember-sr" aria-live="polite">{say}</p>
    </div>
  );
}
