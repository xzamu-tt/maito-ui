// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { forwardRef, useCallback, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import "./CardTossToasts.css";
import "../../tokens.css";

const s = {
  root: "maito-card-toss-toasts",
  card: "maito-card-toss-toasts-card",
  face: "maito-card-toss-toasts-face",
  body: "maito-card-toss-toasts-body",
  dot: "maito-card-toss-toasts-dot",
  text: "maito-card-toss-toasts-text",
  title: "maito-card-toss-toasts-title",
  detail: "maito-card-toss-toasts-detail",
};

export type CardToastTone = "success" | "error" | "warning" | "info";

export type CardToast = {
  id?: string;
  /** Errors stay until dismissed and are announced as alerts. */
  tone?: CardToastTone;
  title: string;
  /** One short line under the title. */
  detail?: string;
};

export type CardTossToastsProps = {
  /** Toasts thrown one by one when the component mounts. */
  initial?: CardToast[];
  /** Time the front toast stays before it leaves on its own, in ms. Errors never leave on their own. */
  duration?: number;
  /** Cards shown in the pile. */
  max?: number;
  placement?: "end" | "center";
  /** Pin to the viewport instead of the nearest positioned parent. */
  fixed?: boolean;
  onDismiss?: (id: string) => void;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
};

export type CardTossToastsHandle = {
  toss: (toast: CardToast) => string;
  /** Dismisses one toast, or the front one when no id is given. */
  dismiss: (id?: string) => void;
};

type Item = CardToast & { id: string; tone: CardToastTone; out?: { dir: number; ms: number } };

export const DEMO_TOASTS: CardToast[] = [
  { tone: "error", title: "Couldn't save", detail: "Connection lost · changes kept" },
  { tone: "info", title: "New message", detail: "Ana in #design · just now" },
  { tone: "success", title: "Upload finished", detail: "brief-v3.pdf · 2.4 MB" },
  { tone: "success", title: "Payment received", detail: "$1,240 from Lucía · just now" },
];

const H = 72;
const GAP = 8;
const STACK_Y = [0, -20, -37, -51];
const STACK_R = [-3, 5, -8, 10];
const STACK_K = [1, 0.95, 0.9, 0.86];
const DRAG_OUT = 80;
const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";

export const CardTossToasts = forwardRef<CardTossToastsHandle, CardTossToastsProps>(function CardTossToasts(
  {
    initial = DEMO_TOASTS,
    duration = 5000,
    max = 4,
    placement = "end",
    fixed = false,
    onDismiss,
    ariaLabel = "Notifications",
    className,
    style,
  },
  ref,
) {
  const uid = useId();
  const seq = useRef(0);
  const [items, setItems] = useState<Item[]>([]);
  const [arrived, setArrived] = useState<Set<string>>(() => new Set());
  const [landing, setLanding] = useState<Set<string>>(() => new Set());
  const [hover, setHover] = useState(false);
  const [held, setHeld] = useState(false);
  const [focusId, setFocusId] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef(new Map<string, HTMLDivElement>());
  const returnFocus = useRef<HTMLElement | null>(null);
  const drag = useRef<{ id: string; face: HTMLElement; x0: number; dx: number; t: number; v: number } | null>(null);

  const live = items.filter((t) => !t.out);
  const rank = (id: string) => live.length - 1 - live.findIndex((t) => t.id === id);
  const expanded = hover || focusId !== null;
  const front = live[live.length - 1];

  const itemsRef = useRef<Item[]>([]);
  itemsRef.current = items;

  const dismiss = useCallback(
    (id?: string, dir = 1, speed = 0) => {
      const cur = itemsRef.current;
      const target = id ? cur.find((t) => t.id === id) : [...cur].reverse().find((t) => !t.out);
      if (!target || target.out) return;
      const ms = Math.round(Math.max(220, Math.min(480, 480 - speed * 160)));
      const out = { dir, ms };
      itemsRef.current = cur.map((t) => (t.id === target.id ? { ...t, out } : t));
      setItems((c) => c.map((t) => (t.id === target.id ? { ...t, out } : t)));
      window.setTimeout(() => setItems((c) => c.filter((t) => t.id !== target.id)), ms + 40);
      onDismiss?.(target.id);
    },
    [onDismiss],
  );

  const toss = useCallback(
    (toast: CardToast) => {
      const id = toast.id ?? `${uid}t${++seq.current}`;
      setItems((cur) => [...cur.filter((t) => t.id !== id), { ...toast, id, tone: toast.tone ?? "info" }]);
      return id;
    },
    [uid],
  );

  useImperativeHandle(ref, () => ({ toss, dismiss: (id?: string) => dismiss(id) }), [toss, dismiss]);

  useEffect(() => {
    const timers = initial.map((t, i) => window.setTimeout(() => toss(t), 300 + i * 520));
    return () => timers.forEach(window.clearTimeout);
  }, []);

  // Fresh cards render off to the side first, then spring onto the pile.
  useEffect(() => {
    const fresh = items.filter((t) => !arrived.has(t.id)).map((t) => t.id);
    if (!fresh.length) return;
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        setArrived((cur) => new Set([...cur, ...fresh]));
        setLanding((cur) => new Set([...cur, ...fresh]));
        window.setTimeout(
          () => setLanding((cur) => new Set([...cur].filter((id) => !fresh.includes(id)))),
          600,
        );
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [items, arrived]);

  // Only the front card counts down; looking at the pile or holding a card pauses it.
  const frontId = front?.id;
  const frontStays = front?.tone === "error";
  const paused = expanded || held;
  useEffect(() => {
    if (!frontId || frontStays || paused) return;
    const timer = window.setTimeout(() => dismiss(frontId), duration);
    return () => window.clearTimeout(timer);
  }, [frontId, frontStays, paused, duration, dismiss]);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "F6") return;
      const top = [...cardRefs.current.values()].pop();
      if (!top || rootRef.current?.contains(document.activeElement)) return;
      e.preventDefault();
      returnFocus.current = document.activeElement as HTMLElement | null;
      top.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const poseOf = (t: Item) => {
    if (t.out) {
      const width = rootRef.current?.offsetWidth ?? 340;
      return { x: t.out.dir * (width + 220), y: -24, r: t.out.dir * 26, k: 1, o: 0 };
    }
    if (!arrived.has(t.id)) return { x: 180, y: -90, r: 22, k: 1.06, o: 0 };
    const k = rank(t.id);
    const hidden = k >= max;
    if (expanded) {
      return { x: 0, y: -Math.min(k, max - 1) * (H + GAP), r: STACK_R[k % 4] / 5, k: 1, o: hidden ? 0 : 1 };
    }
    const j = Math.min(k, 3);
    return { x: 0, y: hidden ? -64 : STACK_Y[j], r: STACK_R[j], k: STACK_K[j], o: hidden ? 0 : 1 };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>, t: Item) => {
    if (e.button !== 0 || t.out || (!expanded && rank(t.id) !== 0)) return;
    const face = e.currentTarget.firstElementChild as HTMLElement;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: t.id, face, x0: e.clientX, dx: 0, t: performance.now(), v: 0 };
    face.style.transition = "transform 140ms cubic-bezier(0.22, 1, 0.36, 1)";
    face.style.transform = "scale(0.97)";
    face.setAttribute("data-held", "");
    setHeld(true);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const now = performance.now();
    const dx = e.clientX - d.x0;
    d.v = d.v * 0.6 + ((dx - d.dx) / Math.max(1, now - d.t)) * 0.4;
    d.dx = dx;
    d.t = now;
    if (Math.abs(dx) > 2) d.face.style.transition = "none";
    d.face.style.transform = `translateX(${dx}px) rotate(${dx * 0.05}deg) scale(0.97)`;
    d.face.toggleAttribute("data-armed", Math.abs(dx) > DRAG_OUT);
  };

  const onPointerUp = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    setHeld(false);
    d.face.removeAttribute("data-held");
    if (Math.abs(d.dx) > DRAG_OUT || Math.abs(d.v) > 0.8) {
      // The card keeps its offset and the pile throws it the rest of the way.
      d.face.setAttribute("data-armed", "");
      dismiss(d.id, Math.sign(d.dx || d.v) || 1, Math.abs(d.v));
    } else {
      d.face.removeAttribute("data-armed");
      d.face.style.transition = `transform 460ms ${SPRING}`;
      d.face.style.transform = "";
    }
  };

  const focusRank = (k: number) => {
    const t = live[live.length - 1 - Math.max(0, Math.min(Math.min(live.length, max) - 1, k))];
    if (t) cardRefs.current.get(t.id)?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>, t: Item) => {
    const k = rank(t.id);
    if (e.key === "ArrowUp") focusRank(k + 1);
    else if (e.key === "ArrowDown") focusRank(k - 1);
    else if (e.key === "Delete" || e.key === "Backspace") {
      dismiss(t.id);
      const next = live.filter((x) => x.id !== t.id).pop();
      if (next) window.setTimeout(() => cardRefs.current.get(next.id)?.focus(), 0);
      else returnFocus.current?.focus();
    } else if (e.key === "Escape") {
      (returnFocus.current ?? (e.currentTarget as HTMLElement)).focus();
      if (!returnFocus.current) e.currentTarget.blur();
    } else return;
    e.preventDefault();
  };

  const incoming = landing.size > 0 || items.some((t) => !arrived.has(t.id));

  return (
    <div
      ref={rootRef}
      className={className ? `${s.root} ${className}` : s.root}
      style={style}
      role="region"
      aria-label={ariaLabel}
      data-placement={placement}
      data-fixed={fixed || undefined}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      {items.map((t) => {
        const p = poseOf(t);
        const k = t.out ? 0 : rank(t.id);
        const isFresh = !arrived.has(t.id);
        const isLanding = landing.has(t.id);
        // The pile waits for the new card to hit before it gives way; opening fans out card by card.
        const delay = t.out || isFresh || isLanding ? 0 : incoming ? 170 : Math.min(k, 3) * 30;
        return (
          <div
            key={t.id}
            ref={(el) => {
              if (el) cardRefs.current.set(t.id, el);
              else cardRefs.current.delete(t.id);
            }}
            className={s.card}
            role={t.tone === "error" ? "alert" : "status"}
            tabIndex={t.out ? -1 : k === 0 ? 0 : -1}
            data-tone={t.tone}
            data-fresh={isFresh || undefined}
            data-landing={isLanding || undefined}
            data-out={t.out ? "" : undefined}
            style={{
              transform: `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg) scale(${p.k})`,
              opacity: p.o,
              zIndex: t.out ? 100 : 50 - k,
              transitionDuration: t.out ? `${t.out.ms}ms` : undefined,
              transitionDelay: delay ? `${delay}ms` : undefined,
            }}
            onFocus={() => setFocusId(t.id)}
            onBlur={(e) => {
              if (!rootRef.current?.contains(e.relatedTarget as Node)) setFocusId(null);
            }}
            onKeyDown={(e) => onKeyDown(e, t)}
            onPointerDown={(e) => onPointerDown(e, t)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <div className={s.face}>
              <div className={s.body}>
                <i className={s.dot} aria-hidden="true" />
                <div className={s.text}>
                  <p className={s.title}>{t.title}</p>
                  {t.detail && <p className={s.detail}>{t.detail}</p>}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
});

export default CardTossToasts;
