// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import "./PrismLens.css";
import "../../tokens.css";

/** One ray: its name, its value and the angle it opens at, in degrees. */
export type PrismPart = { name: string; v: number; a: number };
export type PrismTotal = { name: string; v: number };

export const DEFAULT_TOTAL: PrismTotal = { name: "Revenue", v: 48200 };
export const DEFAULT_PARTS: PrismPart[] = [
  { name: "Ads", v: 3300, a: 30 },
  { name: "Services", v: 9800, a: 60 },
  { name: "Subscriptions", v: 26400, a: 90 },
  { name: "Marketplace", v: 7600, a: 120 },
  { name: "Other", v: 1100, a: 150 },
];

const fmt = (v: number) => "$" + Math.round(v).toLocaleString("en-US");
const short = (v: number) => "$" + (v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k";
export interface PrismLensProps {
  open?: boolean;
  /** The figure in the pill. */
  total?: PrismTotal;
  /** The rays, one per part of the total. */
  parts?: PrismPart[];
}

export function PrismLens({ open = true, total = DEFAULT_TOTAL, parts = DEFAULT_PARTS }: PrismLensProps) {
  const TOTAL = total;
  const PARTS = parts;
  const MAX = Math.max(1, ...PARTS.map((p) => p.v));
  const pct = (v: number) => Math.round((v / TOTAL.v) * 100);
  const [isOpen, setIsOpen] = useState(open);
  const [sel, setSel] = useState(-1);
  const [shown, setShown] = useState(TOTAL.v);
  const [live, setLive] = useState("");
  const [hot, setHot] = useState(-1);
  const drag = useRef<{ id: number; x: number; swept: boolean } | null>(null);
  const totalRef = useRef<HTMLButtonElement>(null);
  const ribRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const roll = useRef({ v: TOTAL.v, raf: 0 });
  const first = useRef(true);

  const rollTo = (to: number) => {
    const r = roll.current;
    cancelAnimationFrame(r.raf);
    r.raf = 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      r.v = to;
      setShown(to);
      return;
    }
    const from = r.v;
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 520);
      r.v = from + (to - from) * (1 - Math.pow(1 - p, 3));
      setShown(r.v);
      r.raf = p < 1 ? requestAnimationFrame(step) : 0;
    };
    r.raf = requestAnimationFrame(step);
  };

  const select = (i: number) => {
    setSel(i);
    const p = PARTS[i];
    rollTo(p ? p.v : TOTAL.v);
    setLive(p ? `${p.name}, ${fmt(p.v)}, ${pct(p.v)} percent` : `${TOTAL.name}, ${fmt(TOTAL.v)}`);
  };

  const toggle = (next: boolean) => {
    setIsOpen(next);
    if (!next && sel >= 0) select(-1);
    setLive(next ? `${PARTS.length} parts` : "Closed");
  };

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    toggle(open);
  }, [open]);

  useEffect(() => () => cancelAnimationFrame(roll.current.raf), []);

  /* the rays are thin, so the whole fan is one target: the closest angle wins */
  const rayAt = (e: PointerEvent<HTMLSpanElement>) => {
    const o = e.currentTarget.parentElement!.getBoundingClientRect();
    const a = (Math.atan2(Math.max(0, e.clientY - o.top), e.clientX - o.left) * 180) / Math.PI;
    return PARTS.reduce((best, p, i) => (Math.abs(p.a - a) < Math.abs(PARTS[best].a - a) ? i : best), 0);
  };
  const onDown = (e: PointerEvent<HTMLSpanElement>) => {
    if (!e.isPrimary || e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, swept: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLSpanElement>) => {
    const d = drag.current;
    if (e.pointerType === "mouse") setHot(rayAt(e));
    if (!d || d.id !== e.pointerId) return;
    if (!d.swept && Math.abs(e.clientX - d.x) < 8) return;
    d.swept = true;
    const i = rayAt(e);
    if (i !== sel) select(i);
  };
  const onUp = (e: PointerEvent<HTMLSpanElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (d.swept) return;
    const i = rayAt(e);
    select(sel === i ? -1 : i);
  };

  const onRibKey = (e: KeyboardEvent, i: number) => {
    const n = PARTS.length;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      ribRefs.current[(i - 1 + n) % n]?.focus();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      ribRefs.current[(i + 1) % n]?.focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      toggle(false);
      totalRef.current?.focus();
    }
  };

  const name = sel >= 0 ? PARTS[sel].name : TOTAL.name;

  return (
    <div className="maito-prism-lens" data-open={isOpen ? "" : undefined}>
      <div className="maito-prism-lens-stack">
        <button ref={totalRef} type="button" className="maito-prism-lens-total" aria-expanded={isOpen} onClick={() => toggle(!isOpen)}>
          <span className="maito-prism-lens-name">{name}</span>
          <span className="maito-prism-lens-value">{fmt(shown)}</span>
        </button>
        <div className="maito-prism-lens-fan" role="group" aria-label="Revenue parts">
          {isOpen && PARTS.length > 0 && (
            <span
              className="maito-prism-lens-pad"
              aria-hidden="true"
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={() => { drag.current = null; }}
              onPointerLeave={() => setHot(-1)}
            />
          )}
          {PARTS.map((p, i) => (
            <span
              key={p.name}
              className="maito-prism-lens-ray"
              data-on={sel === i ? "" : undefined}
              data-hot={hot === i ? "" : undefined}
              style={{ "--a": `${p.a}deg`, "--len": `${Math.round(34 + (98 * p.v) / MAX)}px`, "--d": `${60 + i * 40}ms`, "--r": `${(PARTS.length - 1 - i) * 25}ms` } as CSSProperties}
            >
              <button
                ref={(el) => {
                  ribRefs.current[i] = el;
                }}
                type="button"
                className="maito-prism-lens-rib"
                tabIndex={isOpen ? 0 : -1}
                aria-pressed={sel === i}
                aria-label={`${p.name} ${fmt(p.v)}, ${pct(p.v)} percent`}
                /* pointers are handled by the pad; this is for the keyboard */
                onClick={(e) => { if (e.detail === 0) select(sel === i ? -1 : i); }}
                onKeyDown={(e) => onRibKey(e, i)}
              >
                <span className="maito-prism-lens-bar" />
              </button>
              <span className="maito-prism-lens-lab" aria-hidden="true">
                <span className="maito-prism-lens-lab-text">{short(p.v)}</span>
              </span>
            </span>
          ))}
        </div>
      </div>
      <div className="maito-prism-lens-sr" aria-live="polite">
        {live}
      </div>
    </div>
  );
}
