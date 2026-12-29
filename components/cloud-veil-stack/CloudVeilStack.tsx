// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./CloudVeilStack.css";
import "../../tokens.css";

export type CloudVeilVariant = "portrait" | "wide" | "compact";
export type VeilItem = { title: string };

export type CloudVeilStackProps = {
  items?: VeilItem[];
  /** Card shape. */
  variant?: CloudVeilVariant;
  /** Bump to move to the next card. */
  next?: number;
  onChange?: (index: number) => void;
  ariaLabel?: string;
};

export const DEFAULT_VEIL_ITEMS: VeilItem[] = [
  { title: "Overview" },
  { title: "Activity" },
  { title: "Reports" },
  { title: "Team" },
  { title: "Billing" },
  { title: "Settings" },
];

const VISIBLE = 4;
const OUT_MS = 500;

const slotOf = (i: number, index: number, n: number) => (i - index + n) % n;
const restPose = (slot: number) => {
  const k = Math.min(slot, VISIBLE - 1);
  return `translateY(${-12 * k}px) scale(${1 - 0.04 * k})`;
};

export function CloudVeilStack({
  items = DEFAULT_VEIL_ITEMS,
  variant = "portrait",
  next = 0,
  onChange,
  ariaLabel = "Card stack",
}: CloudVeilStackProps) {
  const n = items.length;
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [leaving, setLeaving] = useState(-1);
  const [flingX, setFlingX] = useState(0);
  const [said, setSaid] = useState("");
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const drag = useRef<{ x0: number; t0: number; dx: number; v: number } | null>(null);
  const first = useRef(true);

  const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* fx = where a flung card is headed; 0 = a tap or key, which winds up first */
  const go = (d: number, fx = 0) => {
    if (n < 2) return;
    setDir(d);
    setFlingX(fx);
    setLeaving(d > 0 ? index : -1);
    setIndex((index + d + n) % n);
  };

  const lastNext = useRef(next);
  useEffect(() => {
    if (next !== lastNext.current) { lastNext.current = next; go(1); }
  });

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    onChange?.(index);
    setSaid(`${index + 1} of ${n}: ${items[index]?.title ?? ""}`);
    const t = window.setTimeout(() => setLeaving(-1), OUT_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  /* going back: the new front card springs in from the left */
  useLayoutEffect(() => {
    if (dir > 0 || reduced()) return;
    const card = cardRefs.current[index];
    if (!card) return;
    card.style.transition = "none";
    card.style.transform = "translate(-45%, 28px) rotate(-7deg) scale(.9)";
    card.style.opacity = "0";
    void card.offsetWidth;
    card.style.transition = "";
    card.style.transform = "";
    card.style.opacity = "";
  }, [index, dir]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") { e.preventDefault(); go(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
  };

  /* drag: the front card follows the pointer 1:1, tilting up to 6deg */
  const onDown = (e: PointerEvent<HTMLLIElement>, i: number) => {
    if (i !== index) return;
    drag.current = { x0: e.clientX, t0: performance.now(), dx: 0, v: 0 };
    e.currentTarget.classList.add("maito-cloud-veil-stack-dragging");
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLLIElement>) => {
    const d = drag.current;
    if (!d) return;
    const now = performance.now(), dx = e.clientX - d.x0, w = e.currentTarget.offsetWidth;
    d.v = (dx - d.dx) / Math.max(1, now - d.t0);
    d.dx = dx; d.t0 = now;
    const tilt = Math.max(-6, Math.min(6, (dx / w) * 12));
    e.currentTarget.style.transform = `translateX(${dx}px) rotate(${tilt}deg)`;
    e.currentTarget.style.opacity = String(1 - Math.min(1, Math.abs(dx) / w) * 0.6);
  };
  const onUp = (e: PointerEvent<HTMLLIElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const card = e.currentTarget, w = card.offsetWidth;
    card.classList.remove("maito-cloud-veil-stack-dragging");
    /* the browser took the finger to scroll the page: put the card back */
    const cancelled = e.type === "pointercancel";
    const tap = Math.abs(d.dx) < 4;
    if (!cancelled && n > 1 && (tap || Math.abs(d.dx) > w * 0.3 || Math.abs(d.v) > 0.5)) {
      /* keep the release velocity: a faster fling lands further out */
      const side = d.dx < 0 ? -1 : 1;
      /* swipe right brings the previous card back */
      if (!tap && side > 0) { card.style.opacity = ""; return go(-1); }
      return go(1, tap ? 0 : d.dx + side * Math.max(w * 0.4, Math.abs(d.v) * 220));
    }
    card.style.transform = "";
    card.style.opacity = "";
  };

  return (
    <div
      className={`maito-cloud-veil-stack maito-cloud-veil-stack-${variant}`}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onKeyDown={onKey}
    >
      <ul className="maito-cloud-veil-stack-deck">
        {items.map((it, i) => {
          const slot = slotOf(i, index, n);
          const out = i === leaving && dir > 0;
          const shown = slot < VISIBLE;
          const style: CSSProperties = out
            ? flingX
              ? { zIndex: 15, opacity: 0, transform: `translate(${flingX}px, 28px) rotate(${flingX < 0 ? -7 : 7}deg) scale(.9)`, transitionTimingFunction: "cubic-bezier(.22, 1, .36, 1)" }
              : { zIndex: 15, opacity: 0, transform: "translate(55%, 28px) rotate(7deg) scale(.9)", transitionTimingFunction: "cubic-bezier(.5, -.6, .4, 1), ease-in", transitionDelay: "0ms, 160ms" }
            : {
                zIndex: VISIBLE - slot,
                transform: restPose(slot),
                opacity: shown ? 1 : 0,
                transitionDelay: shown ? `${dir > 0 ? 80 + slot * 40 : (VISIBLE - 1 - slot) * 40}ms` : undefined,
              };
          return (
            <li
              key={i}
              ref={(el) => { cardRefs.current[i] = el; }}
              className="maito-cloud-veil-stack-card"
              data-slot={out ? n - 1 : slot}
              style={style}
              aria-hidden={slot !== 0}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
              onPointerDown={(e) => onDown(e, i)}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            >
              <div className="maito-cloud-veil-stack-face">
                <div className="maito-cloud-veil-stack-glow" />
                <div className="maito-cloud-veil-stack-row">
                  <span className="maito-cloud-veil-stack-title">{it.title}</span>
                  <span className="maito-cloud-veil-stack-num">{String(i + 1).padStart(2, "0")}</span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <span className="maito-cloud-veil-stack-sr" aria-live="polite">{said}</span>
    </div>
  );
}
