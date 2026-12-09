// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./CrayonCorrection.css";
import "../../tokens.css";

export type CrayonCorrectionProps = {
  /** The current value. Changing it strikes the old one and writes this in. */
  value?: number;
  /** Text before each number, such as a currency sign. */
  prefix?: string;
  /** Counter: each increase makes one correction. */
  change?: number;
  /** Custom number format. Overrides prefix. */
  format?: (value: number) => string;
  /** Called with the new current value after a correction. */
  onChange?: (value: number) => void;
  ariaLabel?: string;
  className?: string;
};

type Entry = { id: number; v: number };

const P = "maito-crayon-correction-";
const CH = 0.62; // advance of one tabular glyph, in em
const OLD = 0.5; // scale of the struck value
const GAP = 0.3;

const stepOf = (v: number) => Math.max(1, Math.round(Math.abs(v) * 0.14));
const nextOf = (v: number) => (v - stepOf(v) >= 1 ? v - stepOf(v) : v + stepOf(v));
const r3 = (n: number) => Math.round(n * 1000) / 1000;

export function CrayonCorrection({
  value = 22,
  prefix = "$",
  change = 0,
  format,
  onChange,
  ariaLabel = "Value correction",
  className,
}: CrayonCorrectionProps) {
  const [entries, setEntries] = useState<Entry[]>(() => [
    { id: 0, v: value + stepOf(value) },
    { id: 1, v: value },
  ]);
  const [say, setSay] = useState("");
  const nextId = useRef(2);
  const seen = useRef({ value, change });
  const fmt = (v: number) => (format ? format(v) : `${prefix}${v}`).replace(/-/g, "−");

  const now = entries[entries.length - 1];
  const old = entries[entries.length - 2];

  const push = (v: number) => {
    if (v === now.v) return;
    setEntries([...entries, { id: nextId.current++, v }].slice(-3));
    setSay(`${fmt(v)}, was ${fmt(now.v)}`);
    onChange?.(v);
  };

  useEffect(() => {
    const s = seen.current;
    if (value !== s.value) { s.value = value; push(value); }
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const s = seen.current;
    if (change !== s.change) { s.change = change; push(nextOf(now.v)); }
  }, [change]); // eslint-disable-line react-hooks/exhaustive-deps

  /* layout in em: struck value on the left at half size, current value on the right */
  const oldW = fmt(old.v).length * CH * OLD;
  const nowX = oldW + GAP;
  const width = nowX + fmt(now.v).length * CH;

  return (
    <span className={[`${P}root`, className].filter(Boolean).join(" ")} role="group" aria-label={ariaLabel}>
      <button type="button" className={`${P}button`} onClick={() => push(nextOf(now.v))}>
        <span className={`${P}sr`}>
          {fmt(now.v)}, was {fmt(old.v)}
        </span>
        <span className={`${P}figure`} style={{ width: `${r3(width)}em` }} aria-hidden="true">
          {entries.map((e) => {
            const role = e === now ? "now" : e === old ? "old" : "gone";
            const x = role === "now" ? nowX : role === "old" ? 0 : -0.25;
            const s = role === "now" ? 1 : role === "old" ? OLD : OLD * 0.8;
            return (
              <span
                key={e.id}
                className={`${P}entry`}
                data-role={role}
                data-fresh={e.id > 1 || undefined}
                data-nudge={e.id > 0 || undefined}
                style={{ transform: `translate(${r3(x)}em,0) scale(${s})` } as CSSProperties}
              >
                <span className={`${P}shift`}>
                  <span className={`${P}num`}>{fmt(e.v)}</span>
                  <span className={`${P}strike`} />
                </span>
              </span>
            );
          })}
        </span>
      </button>
      <span className={`${P}sr`} aria-live="polite">
        {say}
      </span>
    </span>
  );
}
