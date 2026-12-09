// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useState, type CSSProperties, type KeyboardEvent } from "react";
import "./TiltedCardWall.css";
import "../../tokens.css";

export type TiltedCardWallProps = {
  /** How many cards the wall holds, 4 to 20. */
  count?: number;
  /** Called with the card index when a card is stood up. */
  onSelect?: (index: number) => void;
  className?: string;
};

const COLS = 4;
const MIN = 4;
const MAX = 20;
const P = "maito-tilted-card-wall";

export function TiltedCardWall({ count = 12, onSelect = undefined, className = "" }: TiltedCardWallProps) {
  const n = Math.min(MAX, Math.max(MIN, Math.round(count)));
  const [picked, setPicked] = useState(-1);
  const active = picked < n ? picked : -1;

  const pick = (i: number) => {
    const next = i === active ? -1 : i;
    setPicked(next);
    if (next >= 0) onSelect?.(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      setPicked(-1);
      return;
    }
    const step = ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: COLS, ArrowUp: -COLS } as Record<string, number>)[e.key];
    const from = (e.target as HTMLElement).closest("button");
    if (!step || !from) return;
    const to = e.currentTarget.children[Number(from.dataset.i) + step] as HTMLElement | undefined;
    if (!to) return;
    e.preventDefault();
    to.focus();
  };

  return (
    <div className={className ? `${P}-stage ${className}` : `${P}-stage`}>
      <div className={`${P}-plane`} role="group" aria-label="Card wall" onKeyDown={onKeyDown}>
        {Array.from({ length: n }, (_, i) => (
          <button
            key={i}
            type="button"
            data-i={i}
            className={i === active ? `${P}-cell ${P}-is-active` : `${P}-cell`}
            style={{ ["--tcw-d" as string]: `${((i % COLS) + Math.floor(i / COLS)) * 35}ms` } as CSSProperties}
            aria-pressed={i === active}
            aria-label={`Card ${i + 1}`}
            onClick={() => pick(i)}
          >
            <span className={`${P}-card`}>
              <span className={`${P}-num`}>{String(i + 1).padStart(2, "0")}</span>
            </span>
          </button>
        ))}
      </div>
      <span className={`${P}-sr`} aria-live="polite">
        {active >= 0 ? `Card ${active + 1} selected` : ""}
      </span>
    </div>
  );
}
