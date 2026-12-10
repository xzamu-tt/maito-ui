// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import "./TideInbox.css";
import "../../tokens.css";

export type TideInboxProps = {
  /** Counter: each change adds one unread item, one more ring. */
  arrive?: number;
  /** Counter: each change reads one item, the outer ring folds in. */
  read?: number;
  /** Unread items at the start, 0 to 8. */
  unread?: number;
};

const P = "maito-tide-inbox";
const MAX = 8;
export const DEFAULT_UNREAD = 5;
const RINGS = [0, 1, 2, 3, 4, 5, 6, 7];
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

type Pulse = { kind: "in" | "out"; n: number };

export function TideInbox({ arrive = 0, read = 0, unread = DEFAULT_UNREAD }: TideInboxProps) {
  const [count, setCount] = useState(() => Math.max(0, Math.min(MAX, Math.round(unread))));
  const [pulse, setPulse] = useState<Pulse | null>(null);
  const live = useRef(count);

  const step = (kind: "in" | "out") => {
    const next = live.current + (kind === "in" ? 1 : -1);
    if (next < 0 || next > MAX) return;
    live.current = next;
    setCount(next);
    setPulse((p) => ({ kind, n: (p?.n ?? 0) + 1 }));
  };

  const seenArrive = useRef(arrive);
  const seenRead = useRef(read);
  useEffect(() => {
    if (arrive !== seenArrive.current) { seenArrive.current = arrive; step("in"); }
  }, [arrive]);
  useEffect(() => {
    if (read !== seenRead.current) { seenRead.current = read; step("out"); }
  }, [read]);

  const clear = count === 0;

  return (
    <div
      className={P}
      data-clear={clear ? "" : undefined}
      data-pulse={pulse ? `${pulse.kind}-${pulse.n % 2 ? "a" : "b"}` : undefined}
    >
      {RINGS.map((i) => (
        <span
          key={i}
          className={`${P}-ring`}
          data-on={i < count ? "" : undefined}
          style={{ width: 72 + (i + 1) * 18, height: 72 + (i + 1) * 18 }}
          aria-hidden="true"
        >
          <span className={`${P}-wave`} style={{ animationDelay: `${90 + i * 35}ms` }} />
        </span>
      ))}
      <button
        type="button"
        className={`${P}-core`}
        aria-label={clear ? "All read" : `${count} unread, read one`}
        onClick={() => step("out")}
      >
        <span className={`${P}-halo`} aria-hidden="true" />
        <span className={`${P}-face`} aria-hidden="true">
          <span className={`${P}-window`}>
            <span className={`${P}-roll`} style={{ transform: `translateY(${-count * 10}%)` }}>
              {DIGITS.map((d) => (
                <span key={d} className={`${P}-digit`}>{d}</span>
              ))}
            </span>
          </span>
        </span>
      </button>
      <span className={`${P}-sr`} aria-live="polite">
        {clear ? "All read" : `${count} unread`}
      </span>
    </div>
  );
}
