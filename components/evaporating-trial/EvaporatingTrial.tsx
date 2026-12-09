// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./EvaporatingTrial.css";
import "../../tokens.css";

export interface EvaporatingTrialProps {
  /** Length of the trial in days. */
  days?: number;
  /** Days left, from 0 to `days`. */
  daysLeft?: number;
  /** What is on trial. It evaporates as the days pass. */
  name?: string;
  /** Change this number to replay the evaporation from yesterday. */
  replay?: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function EvaporatingTrial({ days = 7, daysLeft = 4, name = "Pro", replay = 0 }: EvaporatingTrialProps) {
  const total = Math.max(1, Math.round(days));
  const left = clamp(Math.round(daysLeft), 0, total);
  const target = 1 - left / total;
  const yesterday = 1 - Math.min(total, left + 1) / total;

  const [shown, setShown] = useState(target);
  const [holding, setHolding] = useState(false);
  const [snap, setSnap] = useState(false);

  // Evaporate from yesterday's state to today's on mount, on change and on replay.
  useEffect(() => {
    setSnap(true);
    setShown(yesterday);
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => {
        setSnap(false);
        setShown(target);
      });
    });
    return () => {
      cancelAnimationFrame(id);
      setSnap(false);
      setShown(target);
    };
  }, [target, yesterday, replay]);

  const letters = Array.from(name.slice(0, 12));
  const mid = (letters.length - 1) / 2;

  const press = () => setHolding(true);
  const release = () => setHolding(false);
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
      e.preventDefault();
      press();
    }
  };
  const onKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " " || e.key === "Enter") release();
  };

  return (
    <div
      className={`maito-evaporating-trial-root${holding ? " maito-evaporating-trial-holding" : ""}${snap ? " maito-evaporating-trial-snap" : ""}`}
      style={{ ["--et-p" as string]: holding ? 0 : shown, ["--et-len" as string]: Math.max(3, letters.length) } as CSSProperties}
    >
      <button
        type="button"
        className="maito-evaporating-trial-name"
        aria-label={`Hold to read ${name}`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          press();
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onBlur={release}
        onContextMenu={(e) => e.preventDefault()}
      >
        <span className="maito-evaporating-trial-word" aria-hidden="true">
          {letters.map((ch, i) => (
            <span
              key={i}
              className="maito-evaporating-trial-ch"
              style={{ ["--et-o" as string]: i - mid, ["--et-d" as string]: Math.abs(i - mid) } as CSSProperties}
            >
              <span className="maito-evaporating-trial-ink">{ch === " " ? " " : ch}</span>
              <span className="maito-evaporating-trial-aurora">{ch === " " ? " " : ch}</span>
            </span>
          ))}
        </span>
      </button>
      <p className="maito-evaporating-trial-sr" aria-live="polite">
        {`${left} ${left === 1 ? "day" : "days"} left in your ${name} trial`}
      </p>
    </div>
  );
}
