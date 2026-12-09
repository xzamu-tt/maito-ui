// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./CardFan.css";
import "../../tokens.css";

export type PlanCard = {
  name: string;
  price: number;
};

export type CardFanProps = {
  cards?: PlanCard[];
  /** Index of the selected card, starting at 0. */
  selected?: number;
  /** Called with the new index when the selection changes. */
  onSelect?: (index: number) => void;
  /** Currency symbol before the price. */
  currency?: string;
  /** Small text after the price. */
  period?: string;
  ariaLabel?: string;
  className?: string;
};

export const DEFAULT_CARDS: PlanCard[] = [
  { name: "Free", price: 0 },
  { name: "Pro", price: 12 },
  { name: "Team", price: 29 },
  { name: "Business", price: 79 },
];

export function CardFan({
  cards = DEFAULT_CARDS,
  selected = 1,
  onSelect = undefined,
  currency = "$",
  period = "/mo",
  ariaLabel = "Plan",
  className = "",
}: CardFanProps) {
  const n = cards.length;
  const clamp = (i: number) => (n ? ((i % n) + n) % n : 0);
  const [sel, setSel] = useState(() => clamp(selected));
  const [announcement, setAnnouncement] = useState("");
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  /* follow the prop when the parent changes it */
  useEffect(() => { setSel(clamp(selected)); }, [selected, n]); // eslint-disable-line react-hooks/exhaustive-deps

  const label = (c: PlanCard) => `${c.name}, ${currency}${c.price}${period}`;

  const choose = (i: number) => {
    i = clamp(i);
    if (i === sel) return i;
    setSel(i);
    setAnnouncement(label(cards[i]));
    onSelect?.(i);
    return i;
  };

  const onKey = (e: KeyboardEvent) => {
    const step: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    let target: number | null = null;
    if (e.key in step) target = sel + step[e.key];
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = n - 1;
    if (target === null) return;
    e.preventDefault();
    refs.current[choose(target)]?.focus();
  };

  if (!n) return null;
  const mid = (n - 1) / 2;

  return (
    <div className={className ? `maito-card-fan-cf ${className}` : "maito-card-fan-cf"}>
      <div className="maito-card-fan-fan" role="radiogroup" aria-label={ariaLabel} onKeyDown={onKey}
        style={{ "--cf-nm1": Math.max(1, n - 1) } as CSSProperties}>
        {cards.map((c, i) => {
          const d = i - mid, on = i === sel;
          const vars = {
            "--cf-kx": d,
            "--cf-y": `${on ? -26 : Math.abs(d) * 8}px`,
            "--cf-r": `${on ? 0 : d * 4}deg`,
            "--cf-d": Math.abs(i - sel),
            zIndex: on ? n + 1 : i + 1,
          } as CSSProperties;
          return (
            <button
              key={`${c.name}-${i}`}
              ref={el => { refs.current[i] = el; }}
              type="button"
              role="radio"
              className="maito-card-fan-card"
              aria-checked={on}
              aria-label={label(c)}
              tabIndex={on ? 0 : -1}
              style={vars}
              onClick={() => choose(i)}
            >
              <span className="maito-card-fan-face">
                <span className="maito-card-fan-title">{c.name}</span>
                <span className="maito-card-fan-dot" aria-hidden="true" />
                <span className="maito-card-fan-price">{currency}{c.price}<small>{period}</small></span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="maito-card-fan-sr" aria-live="polite">{announcement}</p>
    </div>
  );
}

export default CardFan;
