// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import "./ShoreInbox.css";
import "../../tokens.css";

export type ShoreInboxProps = {
  /** Increase by one to bring in a new notification. */
  wave?: number;
  /** Increase by one to sweep the oldest notification away. */
  tide?: number;
  /** Most notifications in the stack before the oldest is pushed out. */
  max?: number;
  /** Notification texts; the first three start in the stack, the rest arrive in turn. */
  notices?: string[];
  className?: string;
};

const P = "maito-shore-inbox-";
const ROW = 52;
export const DEFAULT_NOTICES = [
  "New comment", "Deploy finished", "Storage 90% full", "Reply in #launch", "Payment received",
  "Invoice due", "You were mentioned", "Backup complete", "File shared",
];

type Item = {
  id: number;
  text: string;
  fresh: boolean;
  /** enter = mounted above the stack, in = resting, leave = pushed off the end, out = thrown sideways */
  state: "enter" | "in" | "leave" | "out";
  x: number;
  y: number;
  ms: number;
};

const START_COUNT = 3;
const startOf = (pool: string[]): Item[] =>
  pool.slice(0, START_COUNT).map((text, i) => ({ id: i + 1, text, fresh: false, state: "in", x: 0, y: 0, ms: 0 }));
const isLive = (it: Item) => it.state === "in" || it.state === "enter";

/* everything past the limit is pushed off the end of the stack */
function sweep(list: Item[], max: number): Item[] {
  let n = 0;
  return list.map((it) => {
    if (!isLive(it)) return it;
    const i = n++;
    return i < max ? it : { ...it, state: "leave", y: i * ROW + 18, ms: 200 };
  });
}

export function ShoreInbox({ wave = 0, tide = 0, max = 5, notices = DEFAULT_NOTICES, className = "" }: ShoreInboxProps) {
  const POOL = notices.length ? notices : DEFAULT_NOTICES;
  const limit = Math.max(1, Math.round(max));
  const [items, setItems] = useState<Item[]>(() => startOf(POOL));
  const [dip, setDip] = useState(false);
  const [arriving, setArriving] = useState(false);
  const [drag, setDrag] = useState<{ id: number; dx: number } | null>(null);
  const [focusId, setFocusId] = useState(1);
  const [said, setSaid] = useState("");

  const startLen = Math.min(START_COUNT, POOL.length);
  const uid = useRef(startLen);
  const pool = useRef(startLen);
  const limitRef = useRef(limit);
  limitRef.current = limit;
  const seen = useRef({ wave, tide });
  const timers = useRef(new Set<number>());
  const going = useRef(new Set<number>());
  const nodes = useRef(new Map<number, HTMLLIElement>());
  const wantFocus = useRef(false);
  const grab = useRef<{ id: number; x0: number; px: number; pt: number; v: number; moved: boolean } | null>(null);

  const later = (fn: () => void, ms: number) => {
    const t = window.setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
  };

  useEffect(() => {
    const set = timers.current;
    return () => set.forEach((t) => clearTimeout(t));
  }, []);

  /* anticipation: the stack rises to meet the newcomer, then springs down under it */
  const arrive = () => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setDip(true);
    later(() => {
      const id = ++uid.current;
      const text = POOL[pool.current++ % POOL.length];
      setDip(false);
      setArriving(true);
      setItems((prev) => sweep([{ id, text, fresh: true, state: "enter", x: 0, y: 0, ms: 0 }, ...prev], limitRef.current));
      setSaid(`New: ${text}`);
      later(() => setItems((prev) => prev.map((it) => (it.id === id && it.state === "enter" ? { ...it, state: "in" } : it))), 30);
      later(() => setArriving(false), 700);
    }, still ? 0 : 140);
  };

  const sweepOldest = () => {
    setItems((prev) => {
      const n = prev.filter(isLive).length;
      return n ? sweep(prev, n - 1) : prev;
    });
    setSaid("Oldest swept away");
  };

  useEffect(() => {
    if (wave !== seen.current.wave) arrive();
    if (tide !== seen.current.tide) sweepOldest();
    seen.current = { wave, tide };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wave, tide]);

  useEffect(() => {
    setItems((prev) => (prev.filter(isLive).length > limit ? sweep(prev, limit) : prev));
  }, [limit]);

  /* departed items are removed once their exit has played */
  useEffect(() => {
    items.forEach((it) => {
      if (isLive(it) || going.current.has(it.id)) return;
      going.current.add(it.id);
      later(() => {
        going.current.delete(it.id);
        setItems((prev) => prev.filter((x) => x.id !== it.id));
      }, it.ms + 40);
    });
  });

  const live = items.filter(isLive);
  const focused = live.some((it) => it.id === focusId) ? focusId : live[0]?.id;

  useEffect(() => {
    if (!wantFocus.current) return;
    wantFocus.current = false;
    if (focused != null) nodes.current.get(focused)?.focus();
  }, [focused]);

  const read = (id: number) => setItems((prev) => prev.map((it) => (it.id === id && it.fresh ? { ...it, fresh: false } : it)));

  const throwOut = (id: number, from: number, dir: number, v: number) => {
    const i = live.findIndex((it) => it.id === id);
    if (i < 0) return;
    const width = nodes.current.get(id)?.offsetWidth ?? 320;
    const x = dir * (width + 60);
    const ms = Math.round(Math.min(360, Math.max(160, Math.abs(x - from) / Math.max(Math.abs(v), 0.9))));
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, state: "out", x, y: i * ROW, ms } : it)));
    setSaid(`Dismissed: ${live[i].text}`);
    const next = live[i + 1] ?? live[i - 1];
    if (next) setFocusId(next.id);
  };

  const onDown = (ev: ReactPointerEvent<HTMLLIElement>, id: number) => {
    if (ev.button !== 0) return;
    grab.current = { id, x0: ev.clientX, px: ev.clientX, pt: ev.timeStamp, v: 0, moved: false };
    ev.currentTarget.setPointerCapture(ev.pointerId);
  };
  const onMove = (ev: ReactPointerEvent<HTMLLIElement>) => {
    const g = grab.current;
    if (!g) return;
    const dx = ev.clientX - g.x0;
    if (!g.moved && Math.abs(dx) < 6) return;
    g.moved = true;
    const dt = ev.timeStamp - g.pt;
    if (dt > 0) g.v = 0.6 * ((ev.clientX - g.px) / dt) + 0.4 * g.v;
    g.px = ev.clientX;
    g.pt = ev.timeStamp;
    setDrag({ id: g.id, dx });
  };
  const onUp = (ev: ReactPointerEvent<HTMLLIElement>) => {
    const g = grab.current;
    if (!g) return;
    grab.current = null;
    setDrag(null);
    if (!g.moved) {
      read(g.id);
      setFocusId(g.id);
      return;
    }
    const dx = ev.clientX - g.x0;
    const v = ev.timeStamp - g.pt > 80 ? 0 : g.v;
    const flick = Math.abs(v) > 0.5 && v * dx > 0;
    if (ev.type === "pointerup" && (Math.abs(dx) > 96 || flick)) throwOut(g.id, dx, dx > 0 ? 1 : -1, v);
  };

  const onKey = (ev: ReactKeyboardEvent<HTMLUListElement>) => {
    const i = live.findIndex((it) => it.id === focused);
    if (i < 0) return;
    const go = (to: number) => {
      ev.preventDefault();
      wantFocus.current = true;
      setFocusId(live[Math.max(0, Math.min(live.length - 1, to))].id);
    };
    if (ev.key === "ArrowDown" || ev.key === "ArrowRight") go(i + 1);
    else if (ev.key === "ArrowUp" || ev.key === "ArrowLeft") go(i - 1);
    else if (ev.key === "Home") go(0);
    else if (ev.key === "End") go(live.length - 1);
    else if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      read(live[i].id);
    } else if (ev.key === "Delete" || ev.key === "Backspace") {
      ev.preventDefault();
      wantFocus.current = true;
      throwOut(live[i].id, 0, 1, 0);
    }
  };

  let slot = 0;
  return (
    <section className={`maito-shore-inbox ${className}`} aria-label="Notifications">
      <ul className={P + "items"} style={{ height: limit * ROW - 8 }} onKeyDown={onKey}>
        {items.map((it) => {
          const i = isLive(it) ? slot++ : 0;
          const held = drag?.id === it.id && it.state === "in";
          const x = held ? drag.dx : it.state === "out" ? it.x : 0;
          const y = it.state === "enter" ? -36 : isLive(it) ? i * ROW - (dip ? 4 : 0) : it.y;
          const scale = it.state === "enter" || it.state === "leave" ? 0.94 : 1;
          const mode = held ? "held" : it.state === "in" && dip ? "dip" : it.state;
          return (
            <li
              key={it.id}
              ref={(el) => {
                if (el) nodes.current.set(it.id, el);
                else nodes.current.delete(it.id);
              }}
              className={`${P}item ${P}${mode}`}
              style={{
                transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
                opacity: it.state === "in" ? Math.max(0.35, 1 - Math.abs(x) / 320) : 0,
                transitionDuration: it.state === "out" ? `${it.ms}ms` : undefined,
                transitionDelay: arriving && it.state === "in" && !held ? `${i * 30}ms` : undefined,
              }}
              tabIndex={it.id === focused ? 0 : -1}
              aria-hidden={isLive(it) ? undefined : true}
              onFocus={() => setFocusId(it.id)}
              onPointerDown={(ev) => onDown(ev, it.id)}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            >
              {it.id > startLen && <span className={P + "glow"} aria-hidden="true" />}
              <span className={P + "pill"}>
                <span className={`${P}dot${it.fresh ? ` ${P}fresh` : ""}`} aria-hidden="true" />
                <span className={P + "txt"}>{it.text}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <p className={P + "sr"} aria-live="polite">
        {said}
      </p>
    </section>
  );
}
