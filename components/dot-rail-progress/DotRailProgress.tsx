// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./DotRailProgress.css";
import "../../tokens.css";

export interface DotRailProgressProps {
  /** Number of steps on the rail, from 2 to 12. */
  steps?: number;
  /** Steps done so far, from 0 to the step count. */
  done?: number;
  className?: string;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const STAGGER = 40;

export function DotRailProgress({ steps = 6, done = 3, className }: DotRailProgressProps) {
  const total = clamp(Math.round(steps), 2, 12);
  const start = clamp(Math.round(done), 0, total);
  /* `from` is the count before the last change: it sets the stagger of the dots in between. */
  const [pos, setPos] = useState({ picked: start, from: start });
  const [said, setSaid] = useState("");
  const first = useRef(true);

  /* A new done count from the outside travels the rail like a click does. */
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setPos((p) => ({ picked: start, from: Math.min(p.picked, total) }));
  }, [start, total]);

  const picked = Math.min(pos.picked, total);
  const from = Math.min(pos.from, total);
  const span = Math.abs(picked - from);
  const fill = Math.max(0, picked - 1) / (total - 1);

  const choose = (i: number) => {
    /* Pressing the head step again takes one step back, so zero is reachable. */
    const next = i === picked ? i - 1 : i;
    setPos({ picked: next, from: picked });
    setSaid(`${next} of ${total} done`);
  };

  const style = {
    "--drp-n": total,
    "--drp-f": fill,
    "--drp-t": `${260 + span * STAGGER}ms`,
  } as CSSProperties;

  return (
    <div
      className={["maito-dot-rail-progress", className].filter(Boolean).join(" ")}
      role="group"
      aria-label="Progress steps"
      style={style}
    >
      <span className="maito-dot-rail-progress-track" aria-hidden="true">
        <span className="maito-dot-rail-progress-fill" />
      </span>
      {Array.from({ length: total }, (_, k) => {
        const i = k + 1;
        const head = i === picked;
        const state = head ? "head" : i < picked ? "done" : "todo";
        /* Forward: dots fill one after another up to the head. Back: they empty from the old head down. */
        const forward = picked > from;
        const inRange = forward ? i > from && i <= picked : i > picked && i <= from;
        const delay = inRange ? (forward ? i - from - 1 : from - i) * STAGGER : !forward && head ? span * STAGGER : 0;
        return (
          <button
            key={i}
            type="button"
            className={`maito-dot-rail-progress-step maito-dot-rail-progress-${state}`}
            aria-label={`Step ${i}, ${state === "todo" ? "to do" : "done"}`}
            aria-current={head ? "step" : undefined}
            style={{ "--drp-d": `${delay}ms` } as CSSProperties}
            onClick={() => choose(i)}
          >
            <span className="maito-dot-rail-progress-dot" aria-hidden="true">
              <span className="maito-dot-rail-progress-core" />
              <span className="maito-dot-rail-progress-aura" />
            </span>
            {head && span > 0 ? (
              <span key={`${from}-${picked}`} className="maito-dot-rail-progress-ring" aria-hidden="true" />
            ) : null}
          </button>
        );
      })}
      <span className="maito-dot-rail-progress-sr" aria-live="polite">
        {said}
      </span>
    </div>
  );
}
