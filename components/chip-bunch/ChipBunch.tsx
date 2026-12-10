// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./ChipBunch.css";
import "../../tokens.css";

export type ChipBunchLayout = "open" | "bunch";

export type ChipBunchProps = {
  /** "open" lists the chips under the pill; "bunch" folds them into a fanned stack. */
  layout?: ChipBunchLayout;
  /** Number of chips in the bunch, from 0 to 5. */
  count?: number;
  /** Name on the pill. */
  name?: string;
  /** Chip labels, up to 5. */
  labels?: string[];
  className?: string;
};

/* Sizes in px. */
const STEM_H = 36, PITCH = 34, TOP_OPEN = 10, TOP_FAN = 6, FAN_STEP = 6, FAN_MAX = 4;
const ROT = [0, -3, 3, -4.5, 0];
export const DEFAULT_LABELS = ["Aster", "Birch", "Cobalt", "Delta", "Ember"];
const MAX = 5;
const WIND_MS = 110;

type Phase = "open" | "bunch" | "wind-open" | "wind-close";

const clamp = (n: number) => Math.max(0, Math.min(MAX, Math.round(Number.isFinite(n) ? n : 0)));

/* Where chip i rests in each phase. */
function pose(phase: Phase, i: number, n: number): CSSProperties {
  const on = i < n;
  const d = Math.min(i, FAN_MAX - 1);
  let y: number, r = 0, s = 1, o = on ? 1 : 0, lo = 1, delay = 0;
  if (phase === "open" || phase === "wind-close") {
    y = STEM_H + TOP_OPEN + i * PITCH;
    if (phase === "wind-close") { y += 4; s = 0.98; } else delay = i * 35;
  } else {
    lo = i === 0 ? 1 : 0;
    if (i >= FAN_MAX) o = 0;
    if (phase === "bunch") {
      y = STEM_H + TOP_FAN + d * FAN_STEP;
      r = ROT[i];
      s = 1 - d * 0.04;
      delay = Math.max(0, n - 1 - i) * 30;
    } else {
      y = STEM_H + 1 + d * 2;
      r = ROT[i] * 0.3;
      s = 0.95 - d * 0.04;
    }
  }
  if (!on) s *= 0.8;
  return {
    "--cb-y": y + "px",
    "--cb-r": r + "deg",
    "--cb-s": s,
    "--cb-o": o,
    "--cb-lo": lo,
    "--cb-d": delay + "ms",
    zIndex: MAX - i,
  } as CSSProperties;
}

export function ChipBunch({ layout = "open", count = 4, name = "Brand", labels = DEFAULT_LABELS, className }: ChipBunchProps) {
  const LABELS = labels.slice(0, MAX);
  const listId = "maito-chip-bunch-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const n = Math.min(clamp(count), LABELS.length);
  const [phase, setPhase] = useState<Phase>(layout === "bunch" ? "bunch" : "open");
  const [say, setSay] = useState("");
  const timer = useRef(0);
  const first = useRef(true);
  const wantOpen = phase === "open" || phase === "wind-open";

  /* Anticipation first (a short counter-move), then the main move. A new call mid-flight just retargets. */
  const go = (open: boolean) => {
    window.clearTimeout(timer.current);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) setPhase(open ? "open" : "bunch");
    else {
      setPhase(open ? "wind-open" : "wind-close");
      timer.current = window.setTimeout(() => setPhase(open ? "open" : "bunch"), WIND_MS);
    }
    setSay(open ? `${n} filters shown` : "Filters folded");
  };

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    go(layout !== "bunch");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && wantOpen) { e.preventDefault(); go(false); }
  };

  return (
    <div
      className={"maito-chip-bunch" + (className ? " " + className : "")}
      data-open={wantOpen ? "" : undefined}
      data-wind={phase.startsWith("wind") ? "" : undefined}
      onKeyDown={onKey}
    >
      <button
        type="button"
        className="maito-chip-bunch-stem"
        aria-expanded={wantOpen}
        aria-controls={listId}
        aria-label={`${name}, ${n} filters`}
        onClick={() => go(!wantOpen)}
      >
        <span className="maito-chip-bunch-name">{name}</span>
        <span className="maito-chip-bunch-count" aria-hidden="true">
          <span className="maito-chip-bunch-roll" style={{ "--cb-n": n } as CSSProperties}>
            {Array.from({ length: MAX + 1 }, (_, i) => <span key={i}>{i}</span>)}
          </span>
        </span>
        <span className="maito-chip-bunch-knob" aria-hidden="true">
          <svg className="maito-chip-bunch-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
        </span>
      </button>
      <ul id={listId} className="maito-chip-bunch-list" onClick={wantOpen ? undefined : () => go(true)}>
        {LABELS.map((label, i) => (
          <li key={label} className="maito-chip-bunch-chip" style={pose(phase, i, n)} aria-hidden={i < n ? undefined : true}>
            <span className="maito-chip-bunch-label">{label}</span>
          </li>
        ))}
      </ul>
      <span className="maito-chip-bunch-say" aria-live="polite">{say}</span>
    </div>
  );
}
