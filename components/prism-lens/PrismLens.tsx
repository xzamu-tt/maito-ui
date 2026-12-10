// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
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
          {PARTS.map((p, i) => (
            <span
              key={p.name}
              className="maito-prism-lens-ray"
              data-on={sel === i ? "" : undefined}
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
                onClick={() => select(sel === i ? -1 : i)}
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
