// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import "./PostmarkProgress.css";
import "../../tokens.css";

const P = "maito-postmark-progress";

export type PostmarkTrip = "greece" | "japan" | "paris";

export type PostmarkProgressProps = {
  /** Which set of dates the strip shows. */
  trip?: PostmarkTrip;
  /** How many days are already stamped. */
  done?: number;
  /** The date set behind each trip: month label, first day and number of days. */
  trips?: Record<PostmarkTrip, PostmarkDates>;
  className?: string;
};

/* fixed dates, so server and browser render the same */
export type PostmarkDates = { mon: string; day: number; days: number };

export const DEFAULT_TRIPS: Record<PostmarkTrip, PostmarkDates> = {
  greece: { mon: "Jun", day: 12, days: 5 },
  japan: { mon: "Jul", day: 3, days: 4 },
  paris: { mon: "Jul", day: 24, days: 3 },
};

type Row = { on: boolean; hit: number; delay: number };
const fresh = (t: PostmarkDates, done: number): Row[] => {
  return Array.from({ length: t.days }, (_, i) => ({ on: i < Math.round(done), hit: 0, delay: 0 }));
};

export function PostmarkProgress({ trip = "greece", done = 1, trips = DEFAULT_TRIPS, className = "" }: PostmarkProgressProps) {
  const uid = "pm" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const t = trips[trip] ?? trips.greece ?? DEFAULT_TRIPS.greece;
  const [rows, setRows] = useState<Row[]>(() => fresh(t, done));
  const [seen, setSeen] = useState({ trip, done });
  const [focusIdx, setFocusIdx] = useState(0);
  const [live, setLive] = useState("");
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  /* props drive the strip: a new trip starts clean, a new count stamps in order */
  if (seen.trip !== trip) {
    setSeen({ trip, done });
    setRows(fresh(t, done));
    setFocusIdx(0);
  } else if (seen.done !== done) {
    setSeen({ trip, done });
    const n = Math.round(done);
    let k = 0;
    setRows(rows.map((r, i) => (r.on === i < n ? r : { on: i < n, hit: r.hit + (i < n ? 1 : 0), delay: 40 * k++ })));
  }

  const toggle = (i: number) => {
    const next = rows.map((r, k) => (k === i ? { on: !r.on, hit: r.hit + (r.on ? 0 : 1), delay: 0 } : r));
    setRows(next);
    setFocusIdx(i);
    setLive(`Day ${i + 1} ${next[i].on ? "stamped" : "cleared"}, ${next.filter((r) => r.on).length} of ${next.length}`);
  };

  const onKey = (i: number) => (e: KeyboardEvent<HTMLButtonElement>) => {
    const k = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: -99, End: 99 } as Record<string, number>)[e.key];
    if (k === undefined) return;
    e.preventDefault();
    const j = Math.max(0, Math.min(rows.length - 1, i + k));
    setFocusIdx(j);
    refs.current[j]?.focus();
  };

  return (
    <div className={`${P} ${className}`.trim()}>
      <div className={`${P}-strip`} role="group" aria-label="Days stamped">
        {rows.map((r, i) => (
          <button
            key={`${trip}-${i}`}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="checkbox"
            aria-checked={r.on}
            aria-label={`Day ${i + 1}, ${t.mon} ${t.day + i}`}
            tabIndex={i === focusIdx ? 0 : -1}
            className={`${P}-day`}
            data-checked={r.on}
            style={{ ["--pp-d" as string]: `${r.delay}ms` }}
            onClick={() => toggle(i)}
            onKeyDown={onKey(i)}
          >
            <span key={r.hit} className={`${P}-face`} data-hit={r.hit > 0 && r.on}>
              <span className={`${P}-mon`}>{t.mon}</span>
              <span className={`${P}-num`}>{String(t.day + i).padStart(2, "0")}</span>
            </span>
            <svg className={`${P}-mark`} viewBox="0 0 72 56" aria-hidden="true">
              <defs>
                <linearGradient id={`${uid}g${i}`} gradientUnits="userSpaceOnUse" x1="4" y1="4" x2="68" y2="52">
                  <stop offset="0" className={`${P}-stop-a`} />
                  <stop offset=".3" className={`${P}-stop-b`} />
                  <stop offset=".65" className={`${P}-stop-c`} />
                  <stop offset="1" className={`${P}-stop-d`} />
                </linearGradient>
              </defs>
              <g fill="none" stroke={`url(#${uid}g${i})`} strokeLinecap="round">
                <circle cx="28" cy="28" r="25" strokeWidth="1.8" />
                <circle cx="28" cy="28" r="20.5" strokeWidth="1" />
                <path d="M55 20c3-2.4 5 2.4 8 0s5 2.4 8 0M56 28c3-2.4 5 2.4 8 0s5 2.4 7 0M55 36c3-2.4 5 2.4 8 0s5 2.4 8 0" strokeWidth="1.6" />
              </g>
            </svg>
          </button>
        ))}
      </div>
      <span className={`${P}-sr`} aria-live="polite">{live}</span>
    </div>
  );
}
