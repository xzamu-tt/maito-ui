// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./StairStack.css";
import "../../tokens.css";

const p = "maito-stair-stack-notifications";
const PAINTED = 4;
const SWIPE_PX = 72;
const FLICK = 0.5; // px per ms

export type StairNotice = {
  id: string;
  title: string;
  detail?: string;
};

export type StairStackProps = {
  items?: StairNotice[];
  defaultItems?: StairNotice[];
  onItemsChange?: (items: StairNotice[]) => void;
  loop?: boolean;
  label?: string;
  className?: string;
};

export const DEFAULT_ITEMS: StairNotice[] = [
  { id: "n1", title: "Invoice sent", detail: "Rivera" },
  { id: "n2", title: "3 files uploaded", detail: "Q4 report" },
  { id: "n3", title: "New message", detail: "Support · Ana" },
  { id: "n4", title: "Payment failed", detail: "Card ending 4242" },
  { id: "n5", title: "Task assigned", detail: "Design review" },
];

type Ghost = { key: number; notice: StairNotice; dx: number; ms: number; thrown: boolean };
type Drag = { id: string; x: number; dx: number; v: number; t: number; px: number; el: HTMLElement };

export function StairStack({
  items,
  defaultItems = DEFAULT_ITEMS,
  onItemsChange,
  loop = true,
  label = "Notifications",
  className = "",
}: StairStackProps) {
  const [inner, setInner] = useState(defaultItems);
  const list = items ?? inner;
  const [ghosts, setGhosts] = useState<Ghost[]>([]);
  const [gen, setGen] = useState<Record<string, number>>({});
  const [said, setSaid] = useState("");

  const drag = useRef<Drag | null>(null);
  const cards = useRef(new Map<string, HTMLElement>());
  const refocus = useRef(false);
  const seq = useRef(0);

  const dismiss = (id: string, dx = 0, v = 0) => {
    const n = list.find((x) => x.id === id);
    if (!n) return;
    const rest = list.filter((x) => x.id !== id);
    const next = loop ? [...rest, n] : rest;
    const key = ++seq.current;
    const thrown = dx > 0;
    const ms = v > 0 ? Math.min(420, Math.max(160, 260 / v)) : 320;
    setGhosts((g) => [...g, { key, notice: n, dx, ms, thrown }]);
    window.setTimeout(() => setGhosts((g) => g.filter((x) => x.key !== key)), 560);
    // The card that steps onto the last painted stair fades in.
    const incoming = loop && next.length <= PAINTED ? n : next[PAINTED - 1];
    if (incoming) setGen((m) => ({ ...m, [incoming.id]: key }));
    setSaid(`${n.title} dismissed`);
    refocus.current = !!cards.current.get(id)?.contains(document.activeElement);
    if (items === undefined) setInner(next);
    onItemsChange?.(next);
  };

  const orderKey = list.map((n) => n.id).join("\u0000");
  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    if (list[0]) cards.current.get(list[0].id)?.focus();
  }, [orderKey]);

  const onPointerDown = (e: PointerEvent<HTMLElement>, id: string) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button")) return;
    const el = e.currentTarget.querySelector<HTMLElement>(`.${p}-inner`);
    if (!el) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id, x: e.clientX, dx: 0, v: 0, t: e.timeStamp, px: e.clientX, el };
  };
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const raw = e.clientX - d.x;
    d.dx = raw < 0 ? raw * 0.2 : raw; // rubber band to the left
    const dt = e.timeStamp - d.t;
    if (dt > 0) d.v = 0.7 * ((e.clientX - d.px) / dt) + 0.3 * d.v;
    d.t = e.timeStamp;
    d.px = e.clientX;
    d.el.style.transition = "none";
    d.el.style.transform = `translateX(${d.dx}px) scale(.97)`;
    d.el.toggleAttribute("data-armed", d.dx > SWIPE_PX);
  };
  const onPointerUp = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    d.el.style.transition = "";
    d.el.style.transform = "";
    d.el.removeAttribute("data-armed");
    if (d.dx > SWIPE_PX || (d.v > FLICK && d.dx > 12)) dismiss(d.id, d.dx, d.v);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>, id: string) => {
    if (e.key !== "Delete" && e.key !== "Backspace") return;
    e.preventDefault();
    dismiss(id);
  };

  const body = (n: StairNotice, live: boolean) => (
    <div className={`${p}-content`}>
      <span className={`${p}-text`}>
        <strong className={`${p}-title`}>{n.title}</strong>
        {n.detail && <span className={`${p}-detail`}>{n.detail}</span>}
      </span>
      <button type="button" className={`${p}-close`} aria-label="Dismiss" tabIndex={live ? 0 : -1} onClick={() => dismiss(n.id)}>
        <svg className={`${p}-cross`} viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 4L12 12M12 4L4 12" />
        </svg>
      </button>
    </div>
  );

  return (
    <div role="region" aria-label={label} className={className ? `${p} ${className}` : p}>
      <div className={`${p}-stack`}>
        {list.slice(0, PAINTED).map((n, k) => (
          <article
            key={`${n.id}-${gen[n.id] ?? 0}`}
            className={`${p}-card`}
            data-k={k}
            aria-label={n.title}
            aria-hidden={k > 0 || undefined}
            tabIndex={k === 0 ? 0 : -1}
            style={{ "--ssn-k": k, zIndex: 10 - k } as CSSProperties}
            ref={(el) => {
              if (el) cards.current.set(n.id, el);
              else cards.current.delete(n.id);
            }}
            onKeyDown={k === 0 ? (e) => onKeyDown(e, n.id) : undefined}
            onPointerDown={k === 0 ? (e) => onPointerDown(e, n.id) : undefined}
            onPointerMove={k === 0 ? onPointerMove : undefined}
            onPointerUp={k === 0 ? onPointerUp : undefined}
            onPointerCancel={k === 0 ? onPointerUp : undefined}
          >
            <div className={`${p}-inner`} data-enter={gen[n.id] ? "" : undefined}>
              {body(n, k === 0)}
            </div>
          </article>
        ))}
        {ghosts.map((g) => (
          <article
            key={`ghost-${g.key}`}
            className={`${p}-card`}
            data-k={0}
            data-leave={g.thrown ? "throw" : "key"}
            aria-hidden="true"
            style={{ "--ssn-k": 0, "--ssn-dx": `${g.dx}px`, "--ssn-ms": `${Math.round(g.ms)}ms`, zIndex: 20 } as CSSProperties}
          >
            <div className={`${p}-inner`} data-armed="">
              {body(g.notice, false)}
            </div>
          </article>
        ))}
      </div>
      <div className={`${p}-sr`} aria-live="polite">{said}</div>
    </div>
  );
}

export default StairStack;
