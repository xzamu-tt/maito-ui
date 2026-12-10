// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./QuestCard.css";
import "../../tokens.css";

type Vars = CSSProperties & Record<`--${string}`, string | number>;

export const DEFAULT_TITLE = "Bring the keys";
const DIGITS = "0123456789".split("");

/* rolling digits: one strip of 0–9 per place, keyed from the right so places persist */
function Digits({ value }: { value: number }) {
  const str = String(value);
  return (
    <span className="maito-quest-card-digits">
      {[...str].map((d, k) => {
        const place = str.length - 1 - k;
        return (
          <span key={place} className="maito-quest-card-col">
            <span className="maito-quest-card-strip" style={{ "--n": Number(d), "--k": place } as Vars}>
              {DIGITS.map(c => <span key={c}>{c}</span>)}
            </span>
          </span>
        );
      })}
    </span>
  );
}

export function QuestCard({
  reward = 20,
  reset = 0,
  title = DEFAULT_TITLE,
}: {
  reward?: number;
  reset?: number;
  /** The quest's title. */
  title?: string;
}) {
  const TITLE = title;
  const value = Math.max(0, Math.min(990, Math.round(reward)));
  const [claimed, setClaimed] = useState(false);
  const [count, setCount] = useState(0);
  const [live, setLive] = useState("");
  const resetSeen = useRef(reset);

  /* bumping `reset` brings the quest back */
  useEffect(() => {
    if (reset === resetSeen.current) return;
    resetSeen.current = reset;
    setClaimed(false);
    setLive("Quest open");
  }, [reset]);

  const toggle = () => {
    const next = !claimed;
    setClaimed(next);
    if (next) setCount(c => c + 1);
    setLive(next ? `Claimed, +${value}` : "Quest open");
  };

  return (
    <div className="maito-quest-card">
      <button
        type="button"
        className="maito-quest-card-q"
        data-claimed={claimed ? "true" : "false"}
        aria-pressed={claimed}
        aria-label={`${TITLE}, +${value}`}
        onClick={toggle}
      >
        <span className="maito-quest-card-title" aria-hidden="true">{TITLE}</span>
        <span className="maito-quest-card-reward" aria-hidden="true">
          <span className="maito-quest-card-num">+<Digits value={value} /></span>
          {claimed && <span key={count} className="maito-quest-card-float">+{value}</span>}
        </span>
        <span className="maito-quest-card-ok" aria-hidden="true">
          <span className="maito-quest-card-fill" />
          <svg className="maito-quest-card-check" viewBox="0 0 24 24">
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>
      <div className="maito-quest-card-sr" role="status" aria-live="polite">{live}</div>
    </div>
  );
}
