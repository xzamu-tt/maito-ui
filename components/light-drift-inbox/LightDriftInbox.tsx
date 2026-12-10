// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import "./LightDriftInbox.css";
import "../../tokens.css";

export type InboxItem = {
  /** One or two words. */
  title: string;
  /** Short detail on the right. */
  meta?: string;
};

export interface LightDriftInboxProps {
  /** How many items the stack starts with, from 2 to 6. */
  count?: number;
  /** Change this number to make a new item arrive. */
  arrive?: number;
  /** Items in arrival order; new arrivals cycle through them. */
  items?: InboxItem[];
  /** Called with the title of a card thrown off the stack. */
  onRest?: (title: string) => void;
  className?: string;
}

export const DEFAULT_ITEMS: InboxItem[] = [
  { title: "Invoice due", meta: "Fri" },
  { title: "Build failed", meta: "main" },
  { title: "New comment", meta: "2" },
  { title: "Deploy done", meta: "v2.4" },
  { title: "Weekly report", meta: "4 pages" },
  { title: "Disk 90%", meta: "db-1" },
  { title: "Mention", meta: "#design" },
  { title: "Payment sent", meta: "$120" },
  { title: "Review asked", meta: "PR 18" },
  { title: "Low stock", meta: "3 left" },
];

const SLOTS = 6;
const THROW = 96;

type Leave = { x: number; y: number; r: number; ms: number };
type Card = { id: number; src: number; fresh: boolean; leave: Leave | null };
type Stack = { cards: Card[]; nextId: number; nextSrc: number };
type Drag = { id: number; dx: number; dy: number };

function start(count: number, nextId: number): Stack {
  const n = Math.max(2, Math.min(SLOTS, Math.round(count)));
  /* Newest first: the last source item sits on top. */
  const cards = Array.from({ length: n }, (_, i) => ({ id: nextId + i, src: n - 1 - i, fresh: false, leave: null }));
  return { cards, nextId: nextId + n, nextSrc: n };
}

export function LightDriftInbox({
  count = 5,
  arrive = 0,
  items = DEFAULT_ITEMS,
  onRest,
  className,
}: LightDriftInboxProps) {
  const [stack, setStack] = useState<Stack>(() => start(count, 0));
  const [drag, setDrag] = useState<Drag | null>(null);
  const [give, setGive] = useState(0);
  const [say, setSay] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);
  const swallowClick = useRef(false);
  const timers = useRef<number[]>([]);
  const ptr = useRef<{ id: number; x0: number; y0: number; moved: boolean; lx: number; lt: number; vx: number } | null>(null);

  const pool = items.length ? items : DEFAULT_ITEMS;
  const itemOf = (c: Card) => pool[c.src % pool.length];
  const live = stack.cards.filter(c => !c.leave);
  const topId = live[0]?.id ?? null;

  useEffect(() => () => { timers.current.forEach(t => window.clearTimeout(t)); }, []);

  /* Arrival: the stack steps back first, then the new card lands on top. */
  const lastArrive = useRef(arrive);
  useEffect(() => {
    if (arrive === lastArrive.current) return;
    lastArrive.current = arrive;
    setStack(s => {
      const card: Card = { id: s.nextId, src: s.nextSrc, fresh: true, leave: null };
      const kept = s.cards.filter(c => !c.leave).slice(0, SLOTS - 1).map(c => c.id);
      return { cards: [card, ...s.cards.filter(c => c.leave || kept.includes(c.id))], nextId: s.nextId + 1, nextSrc: s.nextSrc + 1 };
    });
    setGive(g => g + 1);
    setSay(`New: ${pool[stack.nextSrc % pool.length].title}`);
  }, [arrive]); // eslint-disable-line react-hooks/exhaustive-deps

  /* A fresh card paints once off the stack, then transitions in. */
  const hasFresh = stack.cards.some(c => c.fresh);
  useEffect(() => {
    if (!hasFresh) return;
    let b = 0;
    const a = requestAnimationFrame(() => {
      b = requestAnimationFrame(() => setStack(s => ({ ...s, cards: s.cards.map(c => (c.fresh ? { ...c, fresh: false } : c)) })));
    });
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); };
  }, [hasFresh]);

  const lastCount = useRef(count);
  useEffect(() => {
    if (count === lastCount.current) return;
    lastCount.current = count;
    setStack(s => start(count, s.nextId));
  }, [count]);

  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    (topRef.current ?? rootRef.current)?.focus();
  });

  /* Throw the top card off: it keeps the release speed, the stack rises behind it. */
  const rest = (id: number, dir: 1 | -1, from = { dx: 0, dy: 0 }, speed = 0) => {
    const c = stack.cards.find(k => k.id === id);
    if (!c || c.leave) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const w = rootRef.current?.offsetWidth ?? 320;
    const x = dir * (w + 80);
    const ms = Math.round(Math.max(180, Math.min(460, Math.abs(x - from.dx) / Math.max(speed, 1.1))));
    const leave: Leave = { x, y: from.dy * 1.6, r: dir * 9, ms };
    if (rootRef.current?.contains(document.activeElement)) refocus.current = true;
    setStack(s => ({ ...s, cards: still ? s.cards.filter(k => k.id !== id) : s.cards.map(k => (k.id === id ? { ...k, leave } : k)) }));
    if (!still) timers.current.push(window.setTimeout(() => setStack(s => ({ ...s, cards: s.cards.filter(k => k.id !== id) })), ms + 40));
    const t = itemOf(c).title;
    setSay(`${t} cleared`);
    onRest?.(t);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>, id: number) => {
    if (e.button !== 0) return;
    swallowClick.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    ptr.current = { id, x0: e.clientX, y0: e.clientY, moved: false, lx: e.clientX, lt: e.timeStamp, vx: 0 };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = ptr.current;
    if (!d) return;
    const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    d.moved = true;
    const dt = Math.max(1, e.timeStamp - d.lt);
    d.vx = d.vx * 0.4 + ((e.clientX - d.lx) / dt) * 0.6;
    d.lx = e.clientX; d.lt = e.timeStamp;
    /* Sideways follows 1:1; up and down is the limit, so it rubber-bands. */
    setDrag({ id: d.id, dx, dy: dy * 0.18 });
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = ptr.current;
    ptr.current = null;
    const g = drag;
    setDrag(null);
    if (!d || !d.moved || !g) return;
    swallowClick.current = true;
    if (e.type === "pointercancel") return;
    const stale = e.timeStamp - d.lt > 90;
    const vx = stale ? 0 : d.vx;
    const dir = g.dx >= 0 ? 1 : -1;
    const flung = Math.abs(vx) > 0.55 && Math.sign(vx) === dir && Math.abs(g.dx) > 12;
    if (Math.abs(g.dx) > THROW || flung) rest(d.id, dir, g, Math.abs(vx));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, id: number) => {
    if (e.key === "ArrowRight" || e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); rest(id, 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); rest(id, -1); }
  };

  const pull = drag ? Math.min(1, Math.abs(drag.dx) / THROW) : 0;
  const rootCls = ["maito-light-drift-inbox-root", className ?? ""].filter(Boolean).join(" ");
  const pileCls = ["maito-light-drift-inbox-pile", give ? `maito-light-drift-inbox-give-${give % 2 ? "a" : "b"}` : ""].filter(Boolean).join(" ");

  return (
    <div ref={rootRef} className={rootCls} role="group" aria-label="Notification stack" tabIndex={-1}>
      <span className={`maito-light-drift-inbox-empty${live.length ? "" : " maito-light-drift-inbox-shown"}`} aria-hidden={live.length > 0}>All clear</span>
      <ul className={pileCls} role="list">
        {stack.cards.map(c => {
          const it = itemOf(c);
          const depth = live.findIndex(k => k.id === c.id);
          const top = c.id === topId;
          const dragging = drag?.id === c.id;
          /* Cards behind rise 1:1 with the pull on the top card. */
          const d = c.leave ? 0 : dragging || depth === 0 ? 0 : Math.max(0, depth - pull);
          const x = c.leave ? c.leave.x : dragging ? drag.dx : 0;
          const y = c.leave ? c.leave.y : dragging ? drag.dy : c.fresh ? -30 : d * 10;
          const r = c.leave ? c.leave.r : dragging ? drag.dx * 0.035 : 0;
          const s = c.leave ? 1 : c.fresh ? 0.9 : 1 - d * 0.055;
          const o = c.leave || c.fresh ? 0 : d > 2 ? Math.max(0, 3 - d) : 1;
          const cls = [
            "maito-light-drift-inbox-card",
            top ? "maito-light-drift-inbox-top" : "",
            c.fresh ? "maito-light-drift-inbox-fresh" : "",
            dragging || (drag && !c.leave) ? "maito-light-drift-inbox-held" : "",
            c.leave ? "maito-light-drift-inbox-leaving" : "",
          ].filter(Boolean).join(" ");
          const style = {
            "--ldi-x": `${x.toFixed(1)}px`, "--ldi-y": `${y.toFixed(1)}px`, "--ldi-r": `${r.toFixed(2)}deg`, "--ldi-s": s.toFixed(3),
            "--ldi-o": o.toFixed(2), "--ldi-wait": `${c.leave ? 0 : top ? 70 : Math.min(depth, 3) * 35}ms`, "--ldi-ms": `${c.leave?.ms ?? 0}ms`,
            zIndex: c.leave ? 30 : 20 - Math.max(depth, 0),
          } as CSSProperties;
          return (
            <li key={c.id} className={cls} style={style} aria-hidden={!top || undefined}>
              <button
                ref={top ? topRef : undefined}
                type="button"
                className="maito-light-drift-inbox-face"
                tabIndex={top ? 0 : -1}
                aria-label={`Clear ${it.title}`}
                aria-keyshortcuts="ArrowRight ArrowLeft Delete"
                onPointerDown={top ? e => onPointerDown(e, c.id) : undefined}
                onPointerMove={top ? onPointerMove : undefined}
                onPointerUp={top ? onPointerUp : undefined}
                onPointerCancel={top ? onPointerUp : undefined}
                onKeyDown={top ? e => onKeyDown(e, c.id) : undefined}
                onClick={top ? () => {
                  if (swallowClick.current) { swallowClick.current = false; return; }
                  rest(c.id, 1);
                } : undefined}
              >
                <span className="maito-light-drift-inbox-dot" aria-hidden="true" />
                <span className="maito-light-drift-inbox-title">{it.title}</span>
                <span className="maito-light-drift-inbox-meta">{it.meta ?? ""}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <span className="maito-light-drift-inbox-sr" aria-live="polite">{say}</span>
    </div>
  );
}
