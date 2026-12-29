// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import "./ThoughtHand.css";
import "../../tokens.css";

const s = {
  root: "maito-thought-hand",
  deck: "maito-thought-hand-deck",
  pile: "maito-thought-hand-pile",
  sum: "maito-thought-hand-sum",
  chev: "maito-thought-hand-chev",
  list: "maito-thought-hand-list",
  card: "maito-thought-hand-card",
  face: "maito-thought-hand-face",
  badge: "maito-thought-hand-badge",
  text: "maito-thought-hand-text",
  sr: "maito-thought-hand-sr",
};

export type ThoughtStep = {
  id: string;
  /** One short line, written as an action. */
  text: string;
};

export type ThoughtHandProps = {
  steps?: ThoughtStep[];
  /** Controlled fan state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
};

export const DEMO_STEPS: ThoughtStep[] = [
  { id: "s1", text: "Read the trip dates" },
  { id: "s2", text: "Search direct flights" },
  { id: "s3", text: "Compare 14 fares" },
  { id: "s4", text: "Check baggage rules" },
  { id: "s5", text: "Add three hotel nights" },
  { id: "s6", text: "Pick the 9:40 flight" },
];

const CW = 104;
const CH = 146;
const H = 276;
const DECK_Y = H - 30;
const RADIUS = 520;
const MAX_STEP = 8;

/** Card centre and tilt on the fan arc. */
function fan(i: number, n: number, w: number) {
  const half = Math.max(0, (w - CW) / 2 - 28);
  const fit = n > 1 ? (Math.asin(Math.min(1, half / RADIUS)) * 180) / Math.PI / ((n - 1) / 2) : 0;
  const deg = (i - (n - 1) / 2) * Math.min(MAX_STEP, fit);
  const a = (deg * Math.PI) / 180;
  return { x: w / 2 + RADIUS * Math.sin(a), y: 22 + CH / 2 + RADIUS * (1 - Math.cos(a)), r: deg };
}

export function ThoughtHand({
  steps = DEMO_STEPS,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ariaLabel = "Reasoning",
  className,
  style,
}: ThoughtHandProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const listId = useId();
  const [w, setW] = useState(680);
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const n = steps.length;
  const [active, setActive] = useState(n - 1);
  const [live, setLive] = useState("");
  const wasOpen = useRef(open);
  const fanSince = useRef(0);

  const setOpen = (v: boolean) => {
    fanSince.current = performance.now();
    if (openProp === undefined) setOpenState(v);
    onOpenChange?.(v);
  };

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const next = Math.round(e.contentRect.width);
      setW((cur) => (cur === next ? cur : next));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (open === wasOpen.current) return;
    wasOpen.current = open;
    setLive(open ? `${n} steps shown` : "Steps hidden");
  }, [open, n]);

  const current = Math.min(active, n - 1);

  /* a finger sliding sideways over the fan lifts the card nearest to it */
  const onScrub = (e: PointerEvent<HTMLOListElement>) => {
    if (!open || e.pointerType === "mouse") return;
    const x = e.clientX - e.currentTarget.getBoundingClientRect().left;
    let best = 0;
    for (let i = 1; i < n; i++) if (Math.abs(fan(i, n, w).x - x) < Math.abs(fan(best, n, w).x - x)) best = i;
    setActive(best);
  };

  const onItemKey = (e: KeyboardEvent<HTMLLIElement>, i: number) => {
    let next = i;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = Math.min(n - 1, i + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = Math.max(0, i - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      deckRef.current?.focus();
      return;
    } else return;
    e.preventDefault();
    setActive(next);
    itemRefs.current[next]?.focus();
  };

  return (
    <div
      ref={rootRef}
      className={className ? `${s.root} ${className}` : s.root}
      style={style}
      data-open={open || undefined}
      role="group"
      aria-label={ariaLabel}
    >
      <ol id={listId} onPointerMove={onScrub} className={s.list} aria-label="Steps" aria-hidden={!open || undefined}>
        {steps.map((st, i) => {
          const p = fan(i, n, w);
          const x = open ? p.x : w / 2;
          const y = open ? p.y : DECK_Y;
          const delay = open ? i * 40 : (n - 1 - i) * 30;
          return (
            <li
              key={st.id}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              className={s.card}
              data-active={open && i === current ? "" : undefined}
              tabIndex={open ? (i === current ? 0 : -1) : undefined}
              onPointerMove={
                open && i !== current
                  ? (e) => e.pointerType === "mouse" && performance.now() - fanSince.current > 600 && setActive(i)
                  : undefined
              }
              onFocus={open ? () => setActive(i) : undefined}
              onKeyDown={open ? (e) => onItemKey(e, i) : undefined}
              style={{
                transform: `translate(${x - CW / 2}px, ${y - CH / 2}px) rotate(${open ? p.r : 0}deg) scale(${open ? 1 : 0.3})`,
                opacity: open ? 1 : 0,
                zIndex: open && i === current ? n + 1 : i,
                transitionDelay: open ? `${delay}ms, ${delay}ms` : `${delay}ms, ${delay + 260}ms`,
              }}
            >
              <div className={s.face}>
                <span className={s.badge} aria-hidden="true">
                  {i + 1}
                </span>
                <p className={s.text}>
                  <span className={s.sr}>Step {i + 1}. </span>
                  {st.text}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      <button
        ref={deckRef}
        type="button"
        className={s.deck}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
      >
        <span className={s.pile} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className={s.sum}>{n} steps</span>
        <span className={s.chev} aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M7 14l5-5 5 5" />
          </svg>
        </span>
      </button>

      <span className={s.sr} aria-live="polite">
        {live}
      </span>
    </div>
  );
}

export default ThoughtHand;
