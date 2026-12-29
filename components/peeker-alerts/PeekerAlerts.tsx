// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import "./PeekerAlerts.css";
import "../../tokens.css";

export type PeekerAlertLevel = "urgent" | "action" | "info";
type Level = PeekerAlertLevel;

export type PeekerAlert = { level: PeekerAlertLevel; title: string; detail: string };

const WORD: Record<Level, string> = { urgent: "Urgent", action: "Action", info: "Info" };

export const DEFAULT_ALERTS: PeekerAlert[] = [
  { level: "urgent", title: "Payment failed", detail: "Card •• 4021 · 2 min" },
  { level: "action", title: "You were mentioned", detail: "Design review · 8 min" },
  { level: "action", title: "Review requested", detail: "Pricing page · 12 min" },
  { level: "info", title: "Backup finished", detail: "12.4 GB · 20 min" },
  { level: "info", title: "New sign-in", detail: "Laptop · 1 h" },
  { level: "urgent", title: "Build broke", detail: "3 tests failing" },
  { level: "action", title: "Approve timesheet", detail: "38.5 h · Friday" },
];

type Item = { id: number; level: Level; title: string; detail: string; gone: "" | "read" | "dismiss"; fresh: boolean; dur: number };

function seed(n: number, POOL: PeekerAlert[]): Item[] {
  return Array.from({ length: n }, (_, k) => ({ id: k + 1, ...POOL[k % POOL.length], gone: "" as const, fresh: false, dur: 260 }));
}

export interface PeekerAlertsProps {
  size?: "full" | "compact";
  count?: number;
  add?: number;
  /** Alerts to show; they repeat in order when count or add asks for more. */
  alerts?: PeekerAlert[];
}

export function PeekerAlerts({ size = "full", count = 5, add = 0, alerts: POOL = DEFAULT_ALERTS }: PeekerAlertsProps) {
  const uidBase = "pa" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const stage = useRef<HTMLElement>(null);
  const [W, setW] = useState(340);
  const [items, setItems] = useState<Item[]>(() => seed(count, POOL));
  const [open, setOpen] = useState(0);
  const [drag, setDrag] = useState<{ id: number; dy: number } | null>(null);
  const [polite, setPolite] = useState("");
  const [urgent, setUrgent] = useState("");
  const [bump, setBump] = useState(0);
  const uid = useRef(count);
  const poolIx = useRef(count);
  const btns = useRef(new Map<number, HTMLButtonElement>());
  const [touch, setTouch] = useState(false);
  const swipe = useRef<{ x: number; on: boolean; was: number; at: number } | null>(null);
  const down = useRef<{ id: number; y: number; moved: boolean; ly: number; lt: number; v: number } | null>(null);
  const reduced = useRef(false);
  const firstCount = useRef(true);
  const firstAdd = useRef(true);

  const s = size === "full" ? 44 : 36;
  const x0 = 28;
  const x1 = W - 28;
  const cap = Math.max(1, Math.floor((x1 - x0 - s) / (s * 0.7)) + 1);

  const live = items.filter((i) => !i.gone);
  const n = live.length;
  const step = Math.min(s + 10, (x1 - x0 - s) / Math.max(1, n - 1));
  const start = x0 + (x1 - x0 - (step * (n - 1) + s)) / 2;
  const xs = new Map<number, number>();
  live.forEach((it, k) => xs.set(it.id, start + k * step));
  const lastX = useRef(new Map<number, number>());
  for (const [id, x] of xs) lastX.current.set(id, x);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = stage.current;
    if (!el) return;
    setW(el.clientWidth);
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (firstCount.current) {
      firstCount.current = false;
      return;
    }
    setItems(seed(count, POOL));
    uid.current = count;
    poolIx.current = count;
    setOpen(0);
  }, [count]);

  useEffect(() => {
    if (firstAdd.current) {
      firstAdd.current = false;
      return;
    }
    if (live.length >= cap) return;
    const data = POOL[poolIx.current++ % POOL.length];
    const it: Item = { id: ++uid.current, ...data, gone: "", fresh: true, dur: 260 };
    const msg = `New ${WORD[data.level].toLowerCase()} alert: ${data.title}`;
    if (data.level === "urgent") setUrgent(msg);
    else setPolite(msg);
    setBump((b) => b + 1);
    setItems((list) => [...list, it]);
  }, [add]);

  function remove(it: Item, how: "read" | "dismiss", dur = 260) {
    if (it.gone) return;
    const wasFocused = document.activeElement === btns.current.get(it.id);
    const ix = live.indexOf(it);
    setOpen((o) => (o === it.id ? 0 : o));
    setDrag(null);
    setItems((list) => list.map((i) => (i.id === it.id ? { ...i, gone: how, dur } : i)));
    setBump((b) => b + 1);
    setPolite(`${it.title} ${how === "read" ? "read" : "dismissed"}`);
    setTimeout(() => setItems((list) => list.filter((i) => i.id !== it.id)), reduced.current ? 160 : 760);
    if (wasFocused) {
      const rest = live.filter((i) => i !== it);
      const next = rest[Math.min(ix, rest.length - 1)];
      if (next) btns.current.get(next.id)?.focus();
    }
  }

  /* a thumb on the den picks the closest alert; sliding sideways browses them */
  const nearest = (clientX: number) => {
    const px = clientX - (stage.current?.getBoundingClientRect().left ?? 0);
    let best = 0;
    let gap = Infinity;
    for (const [id, x] of xs) {
      const d = Math.abs(x + s / 2 - px);
      if (d < gap) {
        best = id;
        gap = d;
      }
    }
    return best;
  };

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (!stage.current?.contains(e.target as Node)) setOpen(0);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const openItem = live.find((i) => i.id === open);

  const onKey = (e: KeyboardEvent, it: Item) => {
    const i = live.indexOf(it);
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      remove(it, "read");
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      remove(it, "dismiss");
    } else if (e.key === "Escape") setOpen(0);
    else if (e.key === "ArrowRight" && live[i + 1]) {
      e.preventDefault();
      btns.current.get(live[i + 1].id)?.focus();
    } else if (e.key === "ArrowLeft" && live[i - 1]) {
      e.preventDefault();
      btns.current.get(live[i - 1].id)?.focus();
    }
  };

  return (
    <section ref={stage} className="maito-peeker-alerts" data-size={size} aria-label={`${n} unread alerts`}>
      <div
        className="maito-peeker-alerts-den"
        role="list"
        onPointerDown={(ev) => {
          setTouch(ev.pointerType === "touch");
          if (ev.pointerType !== "touch") return;
          const at = nearest(ev.clientX);
          swipe.current = { x: ev.clientX, on: false, was: open, at };
        }}
        onPointerMove={(ev) => {
          const g = swipe.current;
          if (!g || (!g.on && Math.abs(ev.clientX - g.x) < 8)) return;
          g.on = true;
          setOpen(nearest(ev.clientX));
        }}
        onPointerUp={() => {
          const g = swipe.current;
          swipe.current = null;
          if (!g || g.on) return;
          const it = live.find((i) => i.id === g.at);
          if (!it) return;
          if (g.was === it.id) remove(it, "read");
          else setOpen(it.id);
        }}
        onPointerCancel={() => {
          swipe.current = null;
        }}
      >
        {items.map((it) => {
          const x = xs.get(it.id) ?? lastX.current.get(it.id) ?? 0;
          const cx = x + s / 2;
          const shift = Math.max(108, Math.min(W - 108, cx)) - cx;
          const dragging = drag?.id === it.id;
          const cls = [
            "maito-peeker-alerts-item",
            open === it.id ? "maito-peeker-alerts-open" : "",
            it.fresh ? "maito-peeker-alerts-fresh" : "",
            dragging ? "maito-peeker-alerts-dragging" : "",
            it.gone ? "maito-peeker-alerts-gone" : "",
            it.gone === "read" ? "maito-peeker-alerts-read" : "",
          ]
            .filter(Boolean)
            .join(" ");
          const descId = `${uidBase}-${it.id}`;
          return (
            <div key={it.id} className={cls} role="listitem" data-level={it.level} style={{ transform: `translateX(${x}px)` }}>
              <button
                ref={(b) => {
                  if (b) btns.current.set(it.id, b);
                  else btns.current.delete(it.id);
                }}
                type="button"
                className="maito-peeker-alerts-c"
                aria-label={`${WORD[it.level]}: ${it.title}`}
                aria-describedby={descId}
                tabIndex={it.gone ? -1 : 0}
                style={{ "--pa-dy": `${dragging ? drag.dy : 0}px`, "--pa-dur": `${it.dur}ms`, "--pa-shift": `${shift}px` } as CSSProperties}
                onPointerEnter={(ev) => {
                  if (ev.pointerType === "mouse" && !it.gone) setOpen(it.id);
                }}
                onPointerLeave={(ev) => {
                  if (ev.pointerType === "mouse" && document.activeElement !== ev.currentTarget) setOpen((o) => (o === it.id ? 0 : o));
                }}
                onFocus={() => {
                  if (!it.gone) setOpen(it.id);
                }}
                onBlur={(ev) => {
                  if (!stage.current?.contains(ev.relatedTarget)) setOpen((o) => (o === it.id && !touch ? 0 : o));
                }}
                onPointerDown={(ev) => {
                  if (ev.pointerType === "touch") return;
                  down.current = { id: it.id, y: ev.clientY, moved: false, ly: ev.clientY, lt: ev.timeStamp, v: 0 };
                  ev.currentTarget.setPointerCapture(ev.pointerId);
                }}
                onPointerMove={(ev) => {
                  const d = down.current;
                  if (!d || d.id !== it.id) return;
                  const raw = ev.clientY - d.y;
                  const dt = ev.timeStamp - d.lt;
                  if (dt > 0) d.v = (ev.clientY - d.ly) / dt;
                  d.ly = ev.clientY;
                  d.lt = ev.timeStamp;
                  if (Math.abs(raw) > 6 && !d.moved) {
                    d.moved = true;
                    setOpen(0);
                  }
                  if (d.moved) setDrag({ id: it.id, dy: raw > 0 ? raw : raw * 0.3 });
                }}
                onPointerUp={(ev) => {
                  const d = down.current;
                  down.current = null;
                  if (!d) return;
                  if (d.moved) {
                    const dy = ev.clientY - d.y;
                    if (dy > 30 || (dy > 0 && d.v > 0.5)) remove(it, "dismiss", Math.round(Math.max(140, Math.min(320, 70 / Math.max(d.v, 0.2)))));
                    else setDrag(null);
                    return;
                  }
                  remove(it, "read");
                }}
                onPointerCancel={() => {
                  down.current = null;
                  setDrag(null);
                }}
                onKeyDown={(ev) => onKey(ev, it)}
              >
                <span className="maito-peeker-alerts-aurora" />
                <span className="maito-peeker-alerts-dot" />
                <span className="maito-peeker-alerts-card">
                  <b className="maito-peeker-alerts-title">{it.title}</b>
                  <span id={descId} className="maito-peeker-alerts-detail">
                    {it.detail}
                  </span>
                </span>
              </button>
            </div>
          );
        })}
      </div>
      <span key={bump} className="maito-peeker-alerts-ledge" data-dip={bump ? "" : undefined} aria-hidden="true" />
      {touch && openItem && (
        <div className="maito-peeker-alerts-actions">
          <button type="button" className="maito-peeker-alerts-action" onClick={() => remove(openItem, "dismiss")}>
            Dismiss
          </button>
          <button type="button" className="maito-peeker-alerts-action" data-main="" onClick={() => remove(openItem, "read")}>
            Read
          </button>
        </div>
      )}
      <div className="maito-peeker-alerts-sr" aria-live="polite">
        {polite}
      </div>
      <div className="maito-peeker-alerts-sr" aria-live="assertive">
        {urgent}
      </div>
    </section>
  );
}
