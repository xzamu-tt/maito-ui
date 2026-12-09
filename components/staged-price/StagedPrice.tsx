// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useMemo, useReducer, useRef, useState, type CSSProperties } from "react";
import "./StagedPrice.css";
import "../../tokens.css";

const p = "maito-staged-price";
const STAGGER_MS = 40;
const ANNOUNCE_MS = 5000;
const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

export type StagedPriceProps = {
  value?: number;
  label?: string;
  currency?: string;
  decimals?: number;
  locale?: string;
  /** Number that moves the price up by a random 0.4% to 3% each time it increases. */
  rise?: number;
  /** Number that moves the price down by a random 0.4% to 3% each time it increases. */
  drop?: number;
  className?: string;
};

type State = { value: number; before: number; gen: number };

function reducer(s: State, value: number): State {
  if (value === s.value) return s;
  return { value, before: s.value, gen: s.gen + 1 };
}

const nudge = (v: number, sign: number) => Math.round(v * (1 + sign * (0.004 + Math.random() * 0.026)) * 100) / 100;

export function StagedPrice({
  value = 3412.8,
  label = "ETH / USD",
  currency = "$",
  decimals = 2,
  locale = "en-US",
  rise = 0,
  drop = 0,
  className,
}: StagedPriceProps) {
  const [s, set] = useReducer(reducer, { value, before: value, gen: 0 });
  const live = useRef(s.value);
  live.current = s.value;
  useEffect(() => set(value), [value]);
  const seen = useRef({ rise, drop });
  useEffect(() => {
    const prev = seen.current;
    seen.current = { rise, drop };
    const sign = rise > prev.rise ? 1 : drop > prev.drop ? -1 : 0;
    if (sign) set(nudge(live.current, sign));
  }, [rise, drop]);

  const fmt = useMemo(
    () => new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
    [locale, decimals],
  );
  const text = (n: number) => (n < 0 ? "−" : "") + fmt.format(Math.abs(n));
  const now = text(s.value);
  const old = text(s.before);

  // Cells are keyed from the right so a digit keeps its reel when the number grows.
  let order = 0;
  const cells = Array.from(now, (char, i) => {
    const fromRight = now.length - 1 - i;
    const changed = s.gen > 0 && old[old.length - 1 - fromRight] !== char;
    return { key: fromRight, char, changed, delay: changed ? order++ * STAGGER_MS : 0 };
  });

  const [said, setSaid] = useState("");
  const lastSaid = useRef(0);
  useEffect(() => {
    if (s.gen === 0) return;
    const pct = s.before ? Math.abs(((s.value - s.before) / s.before) * 100) : 0;
    const words = `${currency}${now}, ${s.value > s.before ? "up" : "down"} ${pct.toFixed(1)} percent`;
    const t = window.setTimeout(() => {
      setSaid(words);
      lastSaid.current = Date.now();
    }, Math.max(0, lastSaid.current + ANNOUNCE_MS - Date.now()));
    return () => window.clearTimeout(t);
  }, [s.gen]);

  return (
    <span className={[p, className].filter(Boolean).join(" ")}>
      <button
        type="button"
        className={`${p}-pill`}
        onClick={() => set(nudge(live.current, Math.random() < 0.5 ? -1 : 1))}
      >
        <span className={`${p}-sr`}>{label} {currency}{now}</span>
        <span className={`${p}-figure`} aria-hidden="true">
          <span className={`${p}-currency`}>{currency}</span>
          {cells.map((c) => {
            const n = DIGITS.indexOf(c.char);
            if (n < 0) return <span key={c.key} className={`${p}-sep`}>{c.char}</span>;
            return (
              <span key={c.key} className={`${p}-cell`} style={{ "--sp-d": `${c.delay}ms` } as CSSProperties}>
                {c.changed && <span key={s.gen} className={`${p}-glow`} />}
                <span className={`${p}-reel`} style={{ transform: `translateY(${-n * 10}%)` }}>
                  {DIGITS.map((d) => (
                    <span key={d} className={`${p}-digit`}>{d}</span>
                  ))}
                </span>
              </span>
            );
          })}
        </span>
      </button>
      <span className={`${p}-sr`} aria-live="polite">{said}</span>
    </span>
  );
}

export default StagedPrice;
