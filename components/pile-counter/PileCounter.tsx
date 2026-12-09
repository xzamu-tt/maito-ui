// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./PileCounter.css";
import "../../tokens.css";

export interface PileCounterProps {
  /** Number of layers in the pile (0 to 24). */
  count?: number;
  /** Layer that turns aurora once the pile reaches it (5 to 24). */
  goal?: number;
  className?: string;
}

const MAX = 24;
const PITCH = 8;
const STAGGER = 30;
const SLOTS = Array.from({ length: MAX }, (_, i) => i);
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function Digit({ value, hidden = false }: { value: number; hidden?: boolean }) {
  return (
    <span className="maito-pile-counter-digit" data-hidden={hidden || undefined}>
      <span className="maito-pile-counter-reel" style={{ transform: `translateY(${-value * 10}%)` }}>
        {DIGITS.map(d => <span key={d}>{d}</span>)}
      </span>
    </span>
  );
}

export function PileCounter({ count = 17, goal: goalProp = 20, className }: PileCounterProps) {
  const target = clamp(Math.round(count), 0, MAX);
  const goal = clamp(Math.round(goalProp), 5, MAX);

  /* n = layers shown, from = where the last change started (drives the stagger) */
  const [st, setSt] = useState({ n: target, from: target, src: target });
  if (st.src !== target) setSt({ n: target, from: st.n, src: target });
  const { n, from } = st;
  const go = (next: number) => setSt(p => (next === p.n ? p : { n: next, from: p.n, src: p.src }));

  /* follow-through: the pile takes the weight of the layer that just landed */
  const pileRef = useRef<HTMLSpanElement>(null);
  const squash = useRef<Animation | null>(null);
  const prev = useRef(n);
  const [announce, setAnnounce] = useState("");
  useEffect(() => {
    const was = prev.current;
    prev.current = n;
    if (n === was) return;
    setAnnounce(`${n} of ${goal}${n >= goal && was < goal ? ", goal reached" : ""}`);
    const el = pileRef.current;
    if (n < was || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    squash.current?.cancel();
    squash.current = el.animate(
      [
        { transform: "scaleY(1)", easing: "cubic-bezier(.22,1,.36,1)" },
        { transform: "scaleY(.955)", offset: 0.28, easing: "cubic-bezier(.34,1.56,.64,1)" },
        { transform: "scaleY(1)" },
      ],
      { duration: 460, delay: 150 + (n - was - 1) * STAGGER },
    );
  }, [n, goal]);

  const full = n >= MAX;
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowUp") { e.preventDefault(); go(Math.min(MAX, n + 1)); }
    if (e.key === "ArrowDown" || e.key === "Backspace") { e.preventDefault(); go(Math.max(0, n - 1)); }
  };

  return (
    <div className={["maito-pile-counter-root", className].filter(Boolean).join(" ")}>
      <button
        type="button"
        className="maito-pile-counter-button"
        aria-label={full ? "Clear pile" : "Add layer"}
        onClick={() => go(full ? 0 : n + 1)}
        onKeyDown={onKey}
      >
        <span ref={pileRef} className="maito-pile-counter-pile" aria-hidden="true">
          {SLOTS.map(i => {
            const on = i < n;
            const delay = n > from ? (i >= from && on ? (i - from) * STAGGER : 0) : !on && i < from ? (from - 1 - i) * STAGGER : 0;
            return (
              <span
                key={i}
                className="maito-pile-counter-layer"
                data-on={on || undefined}
                data-top={(on && i === n - 1) || undefined}
                data-goal={(i === goal - 1 && n >= goal) || undefined}
                style={{ bottom: i * PITCH, "--pc-x": `${((i * 7) % 5) - 2}px`, "--pc-d": `${delay}ms` } as CSSProperties}
              />
            );
          })}
          <span className="maito-pile-counter-goal" style={{ transform: `translateY(${-goal * PITCH}px)` }} />
        </span>
        <span className="maito-pile-counter-readout" aria-hidden="true">
          <span className="maito-pile-counter-digits">
            <Digit value={Math.floor(n / 10)} hidden={n < 10} />
            <Digit value={n % 10} />
          </span>
          <span className="maito-pile-counter-of">of {goal}</span>
        </span>
      </button>
      <p className="maito-pile-counter-sr" aria-live="polite">{announce}</p>
    </div>
  );
}
