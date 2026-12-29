// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { FocusEvent, KeyboardEvent, MouseEvent, PointerEvent } from "react";
import "./SnapFitKanban.css";
import "../../tokens.css";

const PFX = "maito-snap-fit-kanban-";
const c = (name: string) => PFX + name;

export type SnapFitKanbanDensity = "comfort" | "compact";

export interface SnapFitKanbanProps {
  /** Card height: roomy cards with the owner, or slim title-only cards. */
  density?: SnapFitKanbanDensity;
  /** Cards in their starting order. */
  cards?: KanbanCard[];
  /** Action counter: each increase puts the cards back in their starting order. */
  reset?: number;
  className?: string;
}

export type KanbanCard = { id: string; title: string; who: string };

export const DEFAULT_CARDS: KanbanCard[] = [
  { id: "a", title: "Review contract", who: "Ana" },
  { id: "b", title: "Draft roadmap", who: "Leo" },
  { id: "c", title: "Fix login timeout", who: "Mia" },
  { id: "d", title: "Write release notes", who: "Sam" },
];

const STIFF = 420, DAMP = 32, VMAX = 2400, RUBBER = 56, KEY_SHIFT = 10;
const pitchOf = (d: SnapFitKanbanDensity) => (d === "compact" ? 54 : 76);
const heightOf = (d: SnapFitKanbanDensity) => (d === "compact" ? 44 : 64);
const slotT = (y: number) => `translateY(${y}px)`;
const rubber = (d: number) => Math.sign(d) * RUBBER * (1 - 1 / ((Math.abs(d) * 0.55) / RUBBER + 1));
const clampV = (v: number) => Math.max(-VMAX, Math.min(VMAX, v));
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* A card under direct control: held by the pointer, or flying to its socket on a spring. */
interface Body { x: number; y: number; vx: number; vy: number; tx: number; ty: number; pointer: boolean; held: boolean; click: boolean }
interface Drag { id: string; from: number; to: number; key: boolean; tap?: boolean }
interface Press { id: string; pid: number; sx: number; sy: number; bx: number; by: number; lt: number }

export function SnapFitKanban({ density = "comfort", reset = 0, cards = DEFAULT_CARDS, className }: SnapFitKanbanProps) {
  const CARDS: Record<string, KanbanCard> = Object.fromEntries(cards.map((card) => [card.id, card]));
  const INITIAL = cards.map((card) => card.id);
  const [order, setOrder] = useState(INITIAL);
  const P = pitchOf(density), H = heightOf(density);
  const listRef = useRef<HTMLOListElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);
  const m = useRef({
    order: INITIAL, P, reset, raf: 0, last: 0,
    bodies: new Map<string, Body>(), drag: null as Drag | null, press: null as Press | null, refocus: null as string | null, tappable: false,
  }).current;
  m.P = P;

  const node = (id: string) => listRef.current?.querySelector<HTMLElement>(`[data-id="${id}"]`) ?? null;
  const say = (text: string) => { if (liveRef.current) liveRef.current.textContent = text; };
  const paint = (id: string, b: Body) => { const n = node(id); if (n) n.style.transform = `translate(${b.x}px, ${b.y}px)`; };
  const slotOf = (id: string) => {
    const d = m.drag, i = m.order.filter((x) => !d || x !== d.id).indexOf(id);
    return d && i >= d.to ? i + 1 : i;
  };

  /* Seats every free card on its socket; the lifted card's slot stays open. */
  const layout = (stagger = false) => {
    const d = m.drag;
    m.order.forEach((id, i) => {
      if (d && id === d.id) return;
      const slot = slotOf(id), b = m.bodies.get(id);
      if (b) { b.ty = slot * m.P; return; }
      const n = node(id);
      if (!n) return;
      n.style.setProperty("--sfk-d", (d ? Math.min(Math.abs(slot - d.to), 3) * 30 : stagger ? i * 35 : 0) + "ms");
      n.style.transform = slotT(slot * m.P);
    });
    Array.from(railRef.current?.children ?? []).forEach((k, i) => {
      if (d && i === d.to) k.setAttribute("data-on", ""); else k.removeAttribute("data-on");
    });
    if (m.bodies.size) run();
  };

  /* The click: the hole takes the socket, the card dips, the peg lights. */
  const snap = (id: string) => {
    listRef.current?.querySelectorAll("[data-snap]").forEach((n) => n.removeAttribute("data-snap"));
    const n = node(id);
    if (!n) return;
    n.dataset.state = "land";
    void n.offsetWidth;
    n.dataset.snap = "";
  };
  const finish = (id: string) => {
    m.bodies.delete(id);
    const n = node(id);
    if (!n) return;
    delete n.dataset.state;
    n.style.setProperty("--sfk-d", "0ms");
    n.style.transform = slotT(slotOf(id) * m.P);
  };

  const step = (now: number) => {
    m.raf = 0;
    const h = Math.min(0.032, Math.max(0.001, (now - m.last) / 1000)) / 2;
    m.last = now;
    let alive = false;
    m.bodies.forEach((b, id) => {
      if (b.pointer) return;
      for (let i = 0; i < 2; i++) {
        b.vx += (-STIFF * (b.x - b.tx) - DAMP * b.vx) * h;
        b.vy += (-STIFF * (b.y - b.ty) - DAMP * b.vy) * h;
        b.x += b.vx * h;
        b.y += b.vy * h;
      }
      const dist = Math.hypot(b.x - b.tx, b.y - b.ty);
      if (b.click && dist < 3) { b.click = false; snap(id); }
      if (dist < 0.3 && Math.hypot(b.vx, b.vy) < 6) {
        b.x = b.tx; b.y = b.ty; b.vx = b.vy = 0;
        paint(id, b);
        if (!b.held) finish(id);
      } else {
        alive = true;
        paint(id, b);
      }
    });
    if (alive) m.raf = requestAnimationFrame(step);
  };
  function run() {
    if (reduced()) {
      m.bodies.forEach((b, id) => {
        if (b.pointer) return;
        b.x = b.tx; b.y = b.ty; b.vx = b.vy = 0;
        paint(id, b);
        if (b.click) { b.click = false; snap(id); }
        if (!b.held) finish(id);
      });
      return;
    }
    if (!m.raf) { m.last = performance.now(); m.raf = requestAnimationFrame(step); }
  }

  const lift = (id: string, key: boolean) => {
    const n = node(id);
    if (!n) return;
    const idx = m.order.indexOf(id);
    let b = m.bodies.get(id);
    if (!b) {
      b = { x: 0, y: idx * m.P, vx: 0, vy: 0, tx: 0, ty: idx * m.P, pointer: false, held: true, click: false };
      m.bodies.set(id, b);
    }
    b.held = true; b.click = false; b.pointer = !key;
    if (key) { b.tx = KEY_SHIFT; b.ty = idx * m.P; }
    m.drag = { id, from: idx, to: idx, key };
    n.removeAttribute("data-snap");
    n.dataset.state = "drag";
    paint(id, b);
    layout();
  };

  const drop = (cancel = false, refocus = true) => {
    const d = m.drag;
    if (!d) return;
    const to = cancel ? d.from : d.to, b = m.bodies.get(d.id), n = node(d.id);
    m.drag = null;
    const next = m.order.filter((x) => x !== d.id);
    next.splice(to, 0, d.id);
    m.order = next;
    if (b) { b.pointer = false; b.held = false; b.click = true; b.tx = 0; b.ty = to * m.P; }
    if (n) n.dataset.state = "fly";
    if (d.key && refocus) m.refocus = d.id;
    layout();
    setOrder(next);
    const title = CARDS[d.id].title;
    say(cancel ? `${title} returned.` : `${title}, position ${to + 1} of ${next.length}.`);
  };

  /* Pointer: the card follows 1:1, rubber-bands past the rail, and keeps its speed on release. */
  const grab = (p: Press, cx: number, cy: number) => {
    lift(p.id, false);
    const b = m.bodies.get(p.id);
    if (!b) return;
    p.sx = cx; p.sy = cy; p.bx = b.x; p.by = b.y;
    b.vx = b.vy = 0;
  };
  const onPointerDown = (e: PointerEvent<HTMLOListElement>) => {
    const n = (e.target as Element).closest<HTMLElement>("[data-id]");
    /* only a finger on the card body may tap to move */
    m.tappable = !!n && e.pointerType !== "mouse" && !(e.target as Element).closest(`.${c("grip")}`);
    if (!n || e.button !== 0 || m.press) return;
    /* a finger drags only from the grip; anywhere else it scrolls the page or taps */
    if (e.pointerType !== "mouse" && !(e.target as Element).closest(`.${c("grip")}`)) return;
    if (m.drag?.tap) drop(true, false);
    if (m.drag) return;
    const id = n.dataset.id as string;
    m.press = { id, pid: e.pointerId, sx: e.clientX, sy: e.clientY, bx: 0, by: 0, lt: e.timeStamp };
    n.setPointerCapture(e.pointerId);
    if (m.bodies.has(id)) grab(m.press, e.clientX, e.clientY); else n.dataset.state = "press";
  };
  const onPointerMove = (e: PointerEvent<HTMLOListElement>) => {
    const p = m.press;
    if (!p || e.pointerId !== p.pid) return;
    if (!m.drag) {
      if (Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 4) return;
      grab(p, e.clientX, e.clientY);
    }
    const d = m.drag, b = m.bodies.get(p.id);
    if (!d || !b) return;
    const max = (m.order.length - 1) * m.P;
    const ry = p.by + e.clientY - p.sy;
    const x = rubber(p.bx + e.clientX - p.sx);
    const y = ry < 0 ? rubber(ry) : ry > max ? max + rubber(ry - max) : ry;
    const dt = Math.max(1, e.timeStamp - p.lt) / 1000;
    b.vx = clampV(0.5 * b.vx + (0.5 * (x - b.x)) / dt);
    b.vy = clampV(0.5 * b.vy + (0.5 * (y - b.y)) / dt);
    b.x = x; b.y = y; p.lt = e.timeStamp;
    paint(p.id, b);
    const to = Math.max(0, Math.min(m.order.length - 1, Math.round(y / m.P)));
    if (to !== d.to) { d.to = to; layout(); }
  };
  const onPointerUp = (e: PointerEvent<HTMLOListElement>) => {
    const p = m.press;
    if (!p || e.pointerId !== p.pid) return;
    m.press = null;
    if (!m.drag) { const n = node(p.id); if (n) delete n.dataset.state; return; }
    const b = m.bodies.get(p.id);
    if (b && e.timeStamp - p.lt > 80) b.vx = b.vy = 0;
    drop(e.type === "pointercancel");
  };

  /* Touch: tap a card to pick it up, tap another card to put it there. */
  const onClick = (e: MouseEvent<HTMLOListElement>) => {
    const n = (e.target as Element).closest<HTMLElement>("[data-id]");
    if (!n || !m.tappable || !e.detail) return;
    const id = n.dataset.id as string, d = m.drag;
    if (!d) {
      lift(id, true);
      if (m.drag) (m.drag as Drag).tap = true;
      say(`Picked up ${CARDS[id].title}. Tap a card to drop it there.`);
      return;
    }
    if (!d.tap) return;
    if (id === d.id) { drop(true, false); return; }
    d.to = m.order.indexOf(id);
    drop(false, false);
  };

  useEffect(() => {
    const outside = (e: globalThis.PointerEvent) => {
      if (m.drag?.tap && !listRef.current?.contains(e.target as Node)) drop(true, false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  });

  /* Keyboard: Space picks up and drops, arrows move, Escape cancels. */
  const onKeyDown = (e: KeyboardEvent<HTMLOListElement>) => {
    const n = (e.target as Element).closest<HTMLElement>("[data-id]");
    const d = m.drag;
    if (!n || ![" ", "ArrowUp", "ArrowDown", "Escape"].includes(e.key) || (d && !d.key) || (!d && e.key === "Escape")) return;
    e.preventDefault();
    const id = n.dataset.id as string, last = m.order.length - 1, dir = e.key === "ArrowDown" ? 1 : -1;
    if (!d) {
      if (m.press) return;
      if (e.key === " ") {
        lift(id, true);
        say(`Picked up ${CARDS[id].title}. Position ${m.order.indexOf(id) + 1} of ${last + 1}.`);
        return;
      }
      const i = m.order.indexOf(id) + dir;
      if (i >= 0 && i <= last) node(m.order[i])?.focus();
      return;
    }
    if (e.key === " ") { drop(); return; }
    if (e.key === "Escape") { drop(true); return; }
    const to = Math.max(0, Math.min(last, d.to + dir));
    if (to === d.to) return;
    d.to = to;
    const b = m.bodies.get(d.id);
    if (b) b.ty = to * m.P;
    layout();
    say(`Position ${to + 1} of ${last + 1}.`);
  };
  const onBlur = (e: FocusEvent<HTMLOListElement>) => {
    const d = m.drag;
    if (d && d.key && !d.tap && (e.target as HTMLElement).dataset.id === d.id) drop(true, false);
  };

  /* After React commits a new order or density, hand the moving cards back to the spring. */
  useEffect(() => {
    const d = m.drag, held = d && d.key ? m.bodies.get(d.id) : undefined;
    if (d && held) held.ty = d.to * m.P;
    layout();
    m.bodies.forEach((b, id) => paint(id, b));
    if (m.refocus) { node(m.refocus)?.focus({ preventScroll: true }); m.refocus = null; }
  }, [order, density]);

  useEffect(() => {
    if (reset === m.reset) return;
    m.reset = reset;
    cancelAnimationFrame(m.raf);
    m.raf = 0; m.bodies.clear(); m.drag = null; m.press = null; m.order = INITIAL;
    listRef.current?.querySelectorAll<HTMLElement>("[data-id]").forEach((n) => { delete n.dataset.state; delete n.dataset.snap; });
    layout(true);
    setOrder(INITIAL);
    say("Order reset.");
  }, [reset]);

  useEffect(() => () => { cancelAnimationFrame(m.raf); m.raf = 0; }, []);

  return (
    <div className={[c("kb"), className].filter(Boolean).join(" ")} data-density={density}>
      <div ref={railRef} className={c("rail")} aria-hidden="true">
        {order.map((_, i) => <i key={i} className={c("socket")} style={{ top: i * P + H / 2 }} />)}
      </div>
      <ol
        ref={listRef}
        className={c("list")}
        role="list"
        aria-label="Tasks"
        style={{ height: order.length * P - (P - H) }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={onClick}
        onKeyDown={onKeyDown}
        onBlur={onBlur}
      >
        {order.map((id, i) => (
          <li key={id} data-id={id} className={c("card")} tabIndex={0} aria-label={`${CARDS[id].title}, ${CARDS[id].who}`} style={{ transform: slotT(i * P) }}>
            <div className={c("face")}>
              <span className={c("hole")} aria-hidden="true" />
              <span className={c("title")}>{CARDS[id].title}</span>
              {density === "comfort" && <span className={c("meta")}>{CARDS[id].who}</span>}
              <span className={c("grip")} aria-hidden="true" />
            </div>
          </li>
        ))}
      </ol>
      <div ref={liveRef} className={c("sr")} aria-live="assertive" />
    </div>
  );
}

export default SnapFitKanban;
