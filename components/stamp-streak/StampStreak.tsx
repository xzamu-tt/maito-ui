// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./StampStreak.css";
import "../../tokens.css";

export type StampStreakPeriod = "fortnight" | "month";

export type StampStreakProps = {
  /** Two weeks (14 days) or four weeks (28 days). */
  period?: StampStreakPeriod;
  /** Days in a row stamped before today. Older days follow a fixed pattern. */
  streak?: number;
  /** Called with the current streak when a day is stamped or cleared. */
  onChange?: (streak: number) => void;
  className?: string;
};

const PERIOD_DAYS: Record<StampStreakPeriod, number> = { fortnight: 14, month: 28 };
const OLDER = [10, 11, 12, 15, 16, 19, 20, 21, 22, 25, 26];

const initialMarks = (streak: number) => {
  const s = Math.max(0, Math.round(streak));
  const out = new Set<number>();
  for (let k = 1; k <= s; k++) out.add(k);
  OLDER.forEach((k) => { if (k > s + 1) out.add(k); });
  return out;
};

const countStreak = (marks: Set<number>) => {
  let k = marks.has(0) ? 0 : 1;
  let n = 0;
  while (marks.has(k)) { n++; k++; }
  return n;
};

const dayName = (k: number) => (k === 0 ? "Today" : k === 1 ? "Yesterday" : `${k} days ago`);

export function StampStreak({
  period = "fortnight",
  streak = 8,
  onChange,
  className,
}: StampStreakProps) {
  const n = PERIOD_DAYS[period] ?? 14;
  const [marks, setMarks] = useState(() => initialMarks(streak));
  const [focusK, setFocusK] = useState(0);
  const [last, setLast] = useState<{ k: number; n: number } | null>(null);
  const [live, setLive] = useState("");
  const btns = useRef(new Map<number, HTMLButtonElement>());

  useEffect(() => { setMarks(initialMarks(streak)); setLast(null); }, [streak]);

  const toggle = (k: number) => {
    const next = new Set(marks);
    const on = !next.has(k);
    if (on) next.add(k); else next.delete(k);
    setMarks(next);
    setLast((p) => (on ? { k, n: (p?.n ?? 0) + 1 } : null));
    const s = countStreak(next);
    setLive(`${dayName(k)}: ${on ? "stamped" : "cleared"}. Streak ${s} days.`);
    onChange?.(s);
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, k: number) => {
    const step = ({ ArrowLeft: 1, ArrowRight: -1, ArrowUp: 7, ArrowDown: -7 } as Record<string, number>)[e.key];
    if (!step) return;
    e.preventDefault();
    const next = Math.max(0, Math.min(n - 1, k + step));
    setFocusK(next);
    btns.current.get(next)?.focus();
  };

  const days = Array.from({ length: n }, (_, i) => n - 1 - i);

  return (
    <div className={["maito-stamp-streak", className].filter(Boolean).join(" ")}>
      <ol className="maito-stamp-streak-days" aria-label="Stamped days">
        {days.map((k) => {
          const on = marks.has(k);
          return (
            <li key={k} className="maito-stamp-streak-day">
              <button
                type="button"
                ref={(el) => { if (el) btns.current.set(k, el); else btns.current.delete(k); }}
                className={
                  "maito-stamp-streak-halo" +
                  (on ? " maito-stamp-streak-on" : "") +
                  (k === 0 ? " maito-stamp-streak-today" : "")
                }
                tabIndex={k === Math.min(focusK, n - 1) ? 0 : -1}
                aria-pressed={on}
                aria-current={k === 0 ? "date" : undefined}
                aria-label={`${dayName(k)}, ${on ? "stamped" : "open"}`}
                onClick={() => { setFocusK(k); toggle(k); }}
                onKeyDown={(e) => onKey(e, k)}
                onFocus={() => setFocusK(k)}
              >
                <span className="maito-stamp-streak-seal" aria-hidden="true" />
                {on && last?.k === k && (
                  <span key={last.n} className="maito-stamp-streak-bloom" aria-hidden="true" />
                )}
              </button>
            </li>
          );
        })}
      </ol>
      <p className="maito-stamp-streak-sr" aria-live="polite">{live}</p>
    </div>
  );
}
