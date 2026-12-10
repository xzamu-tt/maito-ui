// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useReducer, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";
import "./GhostToasts.css";
import "../../tokens.css";

export type GhostToastKind = "neutral" | "success" | "error";
type Kind = GhostToastKind;
export type GhostToastItem = { title: string; kind: GhostToastKind };
type Exit = "fade" | "swipe";
type Toast = { id: string; title: string; kind: Kind; duration: number; born: boolean; leaving: Exit | null };
type Slot = { y: number; s: number; o: number; z: number; i: number; back?: boolean };
type Action =
  | { type: "add"; toast: Toast; max: number }
  | { type: "leave"; id: string; exit: Exit }
  | { type: "remove"; id: string };

const H = 56;
const GAP = 8;
const PEEK = 10;
const SAY: Record<Kind, string> = { neutral: "", success: "Done: ", error: "Error: " };
const GLYPH: Record<Kind, string> = { neutral: "M12 12h.01", success: "M7 12.5l3.4 3.4L17 9", error: "M12 7v6M12 16.8h.01" };

/* simulated toasts: each push plays the next one */
export const DEFAULT_QUEUE: GhostToastItem[] = [
  { title: "Report uploaded", kind: "success" },
  { title: "Payment declined", kind: "error" },
  { title: "Changes saved", kind: "success" },
  { title: "New mention", kind: "neutral" },
];
export const DEFAULT_TOASTS: GhostToastItem[] = [
  { title: "New meeting", kind: "neutral" },
  { title: "Payment received", kind: "success" },
];
const toStart = (list: GhostToastItem[]): Toast[] =>
  list.map((t, i) => ({ id: `s${i}`, title: t.title, kind: t.kind, duration: Infinity, born: false, leaving: null }));

const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function slot(i: number, open: boolean): { y: number; s: number; o: number } {
  if (open) return { y: i * (H + GAP), s: 1, o: 1 };
  if (i === 0) return { y: 0, s: 1, o: 1 };
  if (i === 1) return { y: PEEK, s: 0.94, o: 0.7 };
  return { y: PEEK * 2, s: 0.88, o: 0 };
}

function reducer(list: Toast[], a: Action): Toast[] {
  switch (a.type) {
    case "add": {
      let kept = 0;
      return [a.toast, ...list].map(t => (t.leaving || ++kept <= a.max) ? t : { ...t, leaving: "fade" });
    }
    case "leave":
      return list.map(t => t.id === a.id && !t.leaving ? { ...t, leaving: a.exit } : t);
    case "remove":
      return list.filter(t => t.id !== a.id);
  }
}

function Item({ t, at, tab, onDismiss, onPick }: { t: Toast; at: Slot; tab: number; onDismiss: (id: string, exit: Exit) => void; onPick: (id: string) => void }) {
  const ref = useRef<HTMLLIElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; dx: number; v: number; lx: number; lt: number; on: boolean } | null>(null);
  const pointer = useRef("");
  const [entered, setEntered] = useState(() => !t.born);

  /* a new toast paints once above the stack, then springs into its slot */
  useLayoutEffect(() => {
    if (entered) return;
    if (!reduced()) ref.current?.getBoundingClientRect();
    setEntered(true);
  }, []);

  const down = (e: PointerEvent<HTMLLIElement>) => {
    pointer.current = e.pointerType;
    if (e.button !== 0 || t.leaving) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, v: 0, lx: e.clientX, lt: e.timeStamp, on: false };
  };
  const move = (e: PointerEvent<HTMLLIElement>) => {
    const d = drag.current, el = ref.current;
    if (!d || !el || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.on) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) { drag.current = null; return; }
      d.on = true;
      el.setPointerCapture(d.id);
      el.dataset.drag = "";
    }
    d.v = (e.clientX - d.lx) / Math.max(1, e.timeStamp - d.lt);
    d.lx = e.clientX;
    d.lt = e.timeStamp;
    d.dx = dx;
    el.style.setProperty("--gt-dx", `${dx}px`);
    el.style.setProperty("--gt-fade", String(1 - Math.min(1, Math.abs(dx) / el.offsetWidth) * 0.8));
  };
  const settle = (fling: boolean) => {
    const d = drag.current, el = ref.current;
    drag.current = null;
    if (!d || !d.on || !el) return;
    delete el.dataset.drag;
    if (fling && (Math.abs(d.dx) > el.offsetWidth * 0.35 || Math.abs(d.v) > 0.6)) {
      /* the throw keeps its speed: a faster flick leaves in less time */
      const out = Math.sign(d.dx || d.v) * (el.offsetWidth + 48);
      const ms = Math.max(160, Math.min(320, Math.abs(out - d.dx) / Math.max(0.6, Math.abs(d.v))));
      el.style.transitionDuration = `${ms}ms`;
      el.style.setProperty("--gt-dx", `${out}px`);
      onDismiss(t.id, "swipe");
    } else {
      el.style.setProperty("--gt-dx", "0px");
      el.style.setProperty("--gt-fade", "1");
    }
  };

  const style: CSSProperties = entered
    ? {
        transform: `translate3d(var(--gt-dx), ${at.y}px, 0) scale(${at.s})`,
        opacity: `calc(${at.o} * var(--gt-fade))`,
        zIndex: at.z,
        transitionDelay: t.leaving ? undefined : `${t.born && at.i === 0 ? 110 : at.i * 30}ms`,
      }
    : { transform: `translate3d(0, ${at.y - 26}px, 0) scale(.94)`, opacity: 0, zIndex: at.z };

  return (
    <li
      ref={ref}
      className="maito-ghost-toasts-toast"
      data-id={t.id}
      data-kind={t.kind}
      data-born={t.born ? "" : undefined}
      data-back={at.back ? "" : undefined}
      data-hidden={at.o === 0 ? "" : undefined}
      data-leaving={t.leaving ? "" : undefined}
      tabIndex={t.leaving ? -1 : tab}
      style={style}
      onFocus={() => onPick(t.id)}
      onMouseDown={e => { if (pointer.current === "mouse") e.preventDefault(); }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={() => settle(true)}
      onPointerCancel={() => settle(false)}
    >
      <span className="maito-ghost-toasts-card">
        <span className="maito-ghost-toasts-dot" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false"><path d={GLYPH[t.kind]} /></svg>
        </span>
        <span className="maito-ghost-toasts-title"><span className="maito-ghost-toasts-sr">{SAY[t.kind]}</span>{t.title}</span>
      </span>
    </li>
  );
}

export function GhostToasts({
  push = 0,
  seconds = 5,
  max = 4,
  label = "Notifications",
  toasts: initialToasts = DEFAULT_TOASTS,
  queue: SCRIPT = DEFAULT_QUEUE,
}: {
  push?: number;
  seconds?: number;
  max?: number;
  label?: string;
  /** Toasts already on the stack at start. */
  toasts?: GhostToastItem[];
  /** Toasts played in turn on each push. */
  queue?: GhostToastItem[];
}) {
  const uid = useId();
  const cap = Math.max(1, Math.round(max));
  const [toasts, dispatch] = useReducer(reducer, initialToasts, toStart);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);
  const [live, setLive] = useState({ text: "", n: 0 });

  const rootRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const back = useRef<HTMLElement | null>(null);
  const pos = useRef(new Map<string, Slot>());
  const timers = useRef(new Map<string, { left: number; t0: number; h: ReturnType<typeof setTimeout> | 0 }>());
  const removals = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const count = useRef(0);
  const pushed = useRef(push);

  const dismiss = useCallback((id: string, exit: Exit = "fade") => dispatch({ type: "leave", id, exit }), []);

  /* every bump of `push` plays the next scripted toast */
  useEffect(() => {
    if (push === pushed.current) return;
    pushed.current = push;
    const s = SCRIPT[count.current % SCRIPT.length];
    const id = `${uid}p${count.current++}`;
    dispatch({ type: "add", toast: { id, title: s.title, kind: s.kind, duration: Math.max(1, seconds) * 1000, born: true, leaving: null }, max: cap });
    setLive(l => ({ text: SAY[s.kind] + s.title, n: l.n + 1 }));
    /* the stack rises to meet the new toast, then gives under its weight */
    if (!reduced()) {
      listRef.current?.animate(
        [
          { transform: "translateY(0)", easing: "cubic-bezier(.22, 1, .36, 1)" },
          { transform: "translateY(-4px)", offset: 0.22, easing: "ease-in-out" },
          { transform: "translateY(3px)", offset: 0.55, easing: "ease-in-out" },
          { transform: "translateY(0)" },
        ],
        { duration: 640, composite: "add" },
      );
    }
  }, [push]);

  const visible = toasts.filter(t => !t.leaving);
  const open = hover || focused;
  const n = visible.length;
  const room = cap * (H + GAP) - GAP;
  const used = open ? Math.max(0, n * (H + GAP) - GAP) : n ? H + (n > 1 ? PEEK : 0) : 0;
  const top = Math.max(0, (room - used) / 2);
  const at = new Map<string, Slot>();
  visible.forEach((t, i) => {
    const p = slot(i, open);
    at.set(t.id, { ...p, y: p.y + top, z: n - i + 1, i, back: !open && i > 0 });
  });
  for (const t of toasts) {
    if (!t.leaving) continue;
    const p = pos.current.get(t.id) || { y: top, s: 1, o: 0, z: 1, i: 0 };
    at.set(t.id, t.leaving === "swipe" ? { ...p, o: 0 } : { ...p, y: p.y - 10, s: p.s * 0.96, o: 0 });
  }

  /* remember each toast's last slot; a leaving toast starts from there */
  useLayoutEffect(() => {
    pos.current = new Map(toasts.map(t => [t.id, (t.leaving ? pos.current.get(t.id) : at.get(t.id)) || { y: top, s: 1, o: 0, z: 1, i: 0 }]));
  });

  /* if the focused toast leaves, focus moves to a neighbour or back where it came from */
  useLayoutEffect(() => {
    const a = document.activeElement as HTMLElement | null;
    const li = a && listRef.current?.contains(a) ? a.closest<HTMLElement>(".maito-ghost-toasts-toast") : null;
    if (!li || !li.hasAttribute("data-leaving")) return;
    let next: HTMLElement | null = null;
    for (let s = li.nextElementSibling as HTMLElement | null; s && !next; s = s.nextElementSibling as HTMLElement | null) if (!s.hasAttribute("data-leaving")) next = s;
    for (let s = li.previousElementSibling as HTMLElement | null; s && !next; s = s.previousElementSibling as HTMLElement | null) if (!s.hasAttribute("data-leaving")) next = s;
    if (next) next.focus();
    else if (back.current?.isConnected) back.current.focus();
    else a?.blur();
  }, [toasts]);

  /* timers pause while the user holds the stack open */
  useEffect(() => {
    const now = performance.now();
    const map = timers.current;
    for (const t of toasts) {
      const runs = !t.leaving && Number.isFinite(t.duration);
      let e = map.get(t.id);
      if (!runs) {
        if (e) { if (e.h) clearTimeout(e.h); map.delete(t.id); }
        continue;
      }
      if (!e) map.set(t.id, e = { left: t.duration, t0: 0, h: 0 });
      if (open && e.h) {
        clearTimeout(e.h);
        e.h = 0;
        e.left -= now - e.t0;
      } else if (!open && !e.h) {
        const entry = e;
        entry.t0 = now;
        entry.h = setTimeout(() => { entry.h = 0; dismiss(t.id); }, Math.max(0, entry.left));
      }
    }
    for (const [id, e] of map) {
      if (!toasts.some(t => t.id === id)) { if (e.h) clearTimeout(e.h); map.delete(id); }
    }
  }, [toasts, open, dismiss]);

  /* a leaving toast finishes its exit, then leaves the list */
  useEffect(() => {
    for (const t of toasts) {
      if (!t.leaving || removals.current.has(t.id)) continue;
      removals.current.set(t.id, setTimeout(() => {
        removals.current.delete(t.id);
        dispatch({ type: "remove", id: t.id });
      }, reduced() ? 0 : 340));
    }
  }, [toasts]);

  useEffect(() => () => {
    for (const e of timers.current.values()) if (e.h) clearTimeout(e.h);
    for (const h of removals.current.values()) clearTimeout(h);
  }, []);

  const onKey = (e: KeyboardEvent<HTMLOListElement>) => {
    const li = (e.target as Element).closest<HTMLElement>(".maito-ghost-toasts-toast");
    if (!li || !listRef.current) return;
    const items = [...listRef.current.querySelectorAll<HTMLElement>(".maito-ghost-toasts-toast:not([data-leaving])")];
    const i = items.indexOf(li);
    const go = (k: number) => items[Math.max(0, Math.min(items.length - 1, k))]?.focus();
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(items.length - 1);
    else if (e.key === "Escape" || e.key === "Delete" || e.key === "Backspace") dismiss(li.dataset.id!);
    else return;
    e.preventDefault();
  };

  const current = visible.some(t => t.id === cursor) ? cursor : visible[0]?.id;

  return (
    <section
      className="maito-ghost-toasts"
      ref={rootRef}
      aria-label={label}
      onFocus={(e: FocusEvent<HTMLElement>) => {
        if (rootRef.current?.contains(e.relatedTarget as Node)) return;
        back.current = e.relatedTarget as HTMLElement | null;
        setFocused(true);
      }}
      onBlur={(e: FocusEvent<HTMLElement>) => { if (!rootRef.current?.contains(e.relatedTarget as Node)) setFocused(false); }}
    >
      <ol
        className="maito-ghost-toasts-stack"
        role="list"
        ref={listRef}
        style={{ height: room }}
        onKeyDown={onKey}
        onPointerEnter={e => { if (e.pointerType === "mouse") setHover(true); }}
        onPointerLeave={() => setHover(false)}
      >
        {toasts.map(t => (
          <Item key={t.id} t={t} at={at.get(t.id)!} tab={t.id === current ? 0 : -1} onDismiss={dismiss} onPick={setCursor} />
        ))}
      </ol>
      <p className="maito-ghost-toasts-sr" aria-live="polite">{live.text}{live.n % 2 ? "​" : ""}</p>
    </section>
  );
}
