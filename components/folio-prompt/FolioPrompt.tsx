// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./FolioPrompt.css";
import "../../tokens.css";

export type FolioPromptProps = {
  /** Effort from 1 to 6: how many columns are lit */
  effort?: number;
  onEffortChange?: (effort: number) => void;
  className?: string;
  /** Name shown for each of the six levels. */
  levelNames?: string[];
};

const COLUMNS = 6;
const STEP_MS = 40;
export const DEFAULT_LEVEL_NAMES = ["Fast", "Fast", "Think", "Think", "Deep", "Deep"];

const clampEffort = (n: number) => Math.min(COLUMNS, Math.max(1, Math.round(n) || 1));

export function FolioPrompt({ effort = 3, onEffortChange = undefined, className = "", levelNames: LEVEL_NAMES = DEFAULT_LEVEL_NAMES }: FolioPromptProps) {
  const [level, setLevel] = useState(() => clampEffort(effort));
  const [pressed, setPressed] = useState(false);
  const cols = useRef<HTMLDivElement>(null);
  const previous = useRef(level);
  /* a finger commits on a tap or a sideways drag, so a vertical scroll never changes the value */
  const touch = useRef<{ x: number; y: number; drag: boolean } | null>(null);

  useEffect(() => setLevel(clampEffort(effort)), [effort]);
  useLayoutEffect(() => {
    previous.current = level;
  });

  const change = (n: number) => {
    const next = clampEffort(n);
    if (next === level) return;
    setLevel(next);
    onEffortChange?.(next);
  };

  // Columns light under the pointer; past either end the row stretches like rubber.
  const follow = (e: PointerEvent<HTMLDivElement>) => {
    const el = cols.current;
    if (!el) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const over = x < 0 ? x : x > r.width ? x - r.width : 0;
    const pull = Math.sign(over) * 14 * (1 - 1 / (Math.abs(over) / 60 + 1));
    el.style.transform = pull ? `translateX(${pull.toFixed(2)}px)` : "";
    change(Math.ceil((x / r.width) * COLUMNS));
  };

  const release = () => {
    setPressed(false);
    if (cols.current) cols.current.style.transform = "";
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") {
      touch.current = { x: e.clientX, y: e.clientY, drag: false };
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    setPressed(true);
    follow(e);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const t = touch.current;
    if (t && !t.drag) {
      const dx = Math.abs(e.clientX - t.x);
      if (dx < 8 || dx < Math.abs(e.clientY - t.y)) return;
      t.drag = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setPressed(true);
    }
    if (t || e.currentTarget.hasPointerCapture(e.pointerId)) follow(e);
  };

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const t = touch.current;
    if (t && !t.drag && Math.abs(e.clientY - t.y) < 8) follow(e);
    touch.current = null;
    release();
  };

  const cancel = () => {
    touch.current = null;
    release();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const next = { ArrowRight: level + 1, ArrowUp: level + 1, ArrowLeft: level - 1, ArrowDown: level - 1, Home: 1, End: COLUMNS }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    change(next);
  };

  const from = previous.current;
  const delay = (i: number) => {
    const steps = level > from ? i - from : from - 1 - i;
    return steps > 0 && steps < COLUMNS ? `${steps * STEP_MS}ms` : "0ms";
  };

  return (
    <div className={["maito-folio-prompt", pressed && "maito-folio-prompt-pressed", className].filter(Boolean).join(" ")}>
      <div className="maito-folio-prompt-head" aria-hidden="true">
        <span className="maito-folio-prompt-name">{LEVEL_NAMES[level - 1]}</span>
        <span className="maito-folio-prompt-num">
          <span className="maito-folio-prompt-digits" style={{ transform: `translateY(${(1 - level) * 20}px)` }}>
            {Array.from({ length: COLUMNS }, (_, i) => (
              <span key={i} className="maito-folio-prompt-digit">{i + 1}</span>
            ))}
          </span>
        </span>
      </div>
      <div
        className="maito-folio-prompt-strip"
        role="slider"
        tabIndex={0}
        aria-label="Effort"
        aria-valuemin={1}
        aria-valuemax={COLUMNS}
        aria-valuenow={level}
        aria-valuetext={`${LEVEL_NAMES[level - 1]}, ${level} of ${COLUMNS}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={cancel}
        onLostPointerCapture={release}
        onKeyDown={onKey}
      >
        <div ref={cols} className="maito-folio-prompt-cols">
          {Array.from({ length: COLUMNS }, (_, i) => (
            <span
              key={i}
              className={i < level ? "maito-folio-prompt-col maito-folio-prompt-lit" : "maito-folio-prompt-col"}
              style={{ transitionDelay: delay(i) }}
            >
              <span className="maito-folio-prompt-fill" style={{ backgroundPosition: `${i * 20}% 0`, transitionDelay: delay(i) }} />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default FolioPrompt;
