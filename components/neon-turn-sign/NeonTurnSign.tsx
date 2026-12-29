// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./NeonTurnSign.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const s = {
  root: "maito-neon-turn-sign-root",
  back: "maito-neon-turn-sign-back",
  wrap: "maito-neon-turn-sign-wrap",
  prev: "maito-neon-turn-sign-prev",
  sr: "maito-neon-turn-sign-sr",
  label: "maito-neon-turn-sign-label",
  number: "maito-neon-turn-sign-number",
  nudgeA: "maito-neon-turn-sign-nudge-a",
  nudgeB: "maito-neon-turn-sign-nudge-b",
  col: "maito-neon-turn-sign-col",
  strip: "maito-neon-turn-sign-strip",
  glow: "maito-neon-turn-sign-glow",
  sweepA: "maito-neon-turn-sign-sweep-a",
  sweepB: "maito-neon-turn-sign-sweep-b",
};

export type NeonTurnSignProps = {
  /** Turn shown on the sign. */
  turn?: number;
  /** Label above the number. */
  label?: string;
  /** Lowest turn number. */
  minTurn?: number;
  /** Highest turn number. */
  maxTurn?: number;
  /** Called when a press or a key changes the turn. */
  onTurnChange?: (turn: number) => void;
  className?: string;
};

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function NeonTurnSign({
  turn: turnProp = 6,
  label = "Turn",
  minTurn = 1,
  maxTurn = 99,
  onTurnChange,
  className,
}: NeonTurnSignProps) {
  const lo = Math.max(0, Math.round(Math.min(minTurn, maxTurn)));
  const hi = Math.max(lo, Math.round(Math.max(minTurn, maxTurn)));
  const cleanTurn = clamp(Math.round(turnProp), lo, hi);

  /* local state follows the prop; a press or a key can move it too */
  const [prop, setProp] = useState(cleanTurn);
  const [turn, setTurn] = useState(cleanTurn);
  if (prop !== cleanTurn) { setProp(cleanTurn); setTurn(cleanTurn); }
  const shown = clamp(turn, lo, hi);

  /* each change flips between two equal keyframes, so the one-shot moves restart without a remount */
  const [last, setLast] = useState(shown);
  const [beat, setBeat] = useState(0);
  const [back, setBack] = useState(false);
  if (last !== shown) { setBack(shown < last); setLast(shown); setBeat(b => b + 1); }

  const [announce, setAnnounce] = useState("");
  const announced = useRef(shown);
  useEffect(() => {
    if (announced.current !== shown) { announced.current = shown; setAnnounce(`${label} ${shown}`); }
  }, [shown, label]);

  const go = (next: number) => {
    const n = clamp(next, lo, hi);
    if (n === shown) return;
    setTurn(n);
    onTurnChange?.(n);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") next = shown + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = shown - 1;
    else if (e.key === "Home") next = lo;
    else if (e.key === "End") next = hi;
    if (next === null) return;
    e.preventDefault();
    go(next);
  };

  const width = Math.max(2, String(hi).length);
  const chars = String(shown).padStart(width, "0").split("");
  const odd = beat % 2 === 1;

  return (
    <div className={s.wrap}>
    <div
      className={[s.root, back && s.back, className].filter(Boolean).join(" ")}
      tabIndex={0}
      role="slider"
      aria-label={label}
      aria-valuemin={lo}
      aria-valuemax={hi}
      aria-valuenow={shown}
      aria-valuetext={`${label} ${shown}`}
      onClick={() => go(shown + 1)}
      onKeyDown={onKey}
    >
      <span className={s.label} aria-hidden="true">{label}</span>
      <span className={[s.number, beat > 0 && (odd ? s.nudgeA : s.nudgeB)].filter(Boolean).join(" ")} aria-hidden="true">
        {chars.map((c, i) => (
          <span key={width - i} className={s.col}>
            <span
              className={s.strip}
              style={{ transform: `translateY(${-Number(c) * 10}%)`, transitionDelay: `${(width - 1 - i) * 40}ms` }}
            >
              {DIGITS.map(d => <span key={d}>{d}</span>)}
            </span>
          </span>
        ))}
      </span>
      <span className={[s.glow, beat > 0 && (odd ? s.sweepA : s.sweepB)].filter(Boolean).join(" ")} aria-hidden="true" />
      <span className={s.sr} aria-live="polite">{announce}</span>
    </div>
    <button type="button" className={s.prev} aria-label="Previous turn" disabled={shown <= lo} onClick={() => go(shown - 1)}>−</button>
    </div>
  );
}
