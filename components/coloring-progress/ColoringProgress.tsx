// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./ColoringProgress.css";
import "../../tokens.css";

export interface ColoringProgressProps {
  /** Number of sections, one segment each. */
  sections?: number;
  /** Share of fields already filled when the piece loads, in percent. */
  filled?: number;
  /** Counter: each change fills the next open field. */
  next?: number;
  /** The sections: label and number of fields. */
  items?: ColoringSection[];
}

const P = "maito-coloring-progress";

export type ColoringSection = { label: string; fields: number };

export const DEFAULT_SECTIONS: ColoringSection[] = [
  { label: "Profile", fields: 3 },
  { label: "Address", fields: 4 },
  { label: "Payment", fields: 3 },
  { label: "Extras", fields: 2 },
  { label: "Review", fields: 2 },
];

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function preset(items: ColoringSection[], count: number, filled: number): number[] {
  const secs = items.slice(0, count);
  const total = secs.reduce((n, s) => n + s.fields, 0);
  let left = Math.round((clamp(filled, 0, 100) / 100) * total);
  return secs.map((s) => {
    const n = Math.min(s.fields, left);
    left -= n;
    return n;
  });
}

export function ColoringProgress({ sections = 4, filled = 40, next = 0, items = DEFAULT_SECTIONS }: ColoringProgressProps) {
  const count = clamp(Math.round(sections), 3, 5);
  const secs = items.slice(0, count);

  const [counts, setCounts] = useState(() => preset(items, count, filled));
  const [pops, setPops] = useState<number[]>(() => items.map(() => 0));
  const [wave, setWave] = useState(0);
  const [news, setNews] = useState("");
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const done = secs.map((s, i) => (counts[i] ?? 0) >= s.fields);
  const allDone = done.every(Boolean);

  /* props reset the progress */
  const prevProps = useRef({ count, filled });
  useEffect(() => {
    const p = prevProps.current;
    if (p.count === count && p.filled === filled) return;
    prevProps.current = { count, filled };
    setCounts(preset(items, count, filled));
  }, [count, filled]);

  /* the next open field fills itself */
  const prevNext = useRef(next);
  useEffect(() => {
    if (prevNext.current === next) return;
    prevNext.current = next;
    setCounts((cur) => {
      const i = cur.findIndex((n, si) => n < (secs[si]?.fields ?? 0));
      return i < 0 ? cur : cur.map((n, si) => (si === i ? n + 1 : n));
    });
  }, [next]);

  /* celebrate what just got finished */
  const doneKey = done.map((d) => (d ? 1 : 0)).join("");
  const prevDone = useRef(doneKey);
  useEffect(() => {
    const before = prevDone.current;
    prevDone.current = doneKey;
    if (before === doneKey || before.length !== doneKey.length) return;
    const fresh = done.map((d, i) => d && before[i] !== "1");
    if (!fresh.some(Boolean)) return;
    setPops((p) => p.map((n, i) => (fresh[i] ? n + 1 : n)));
    if (allDone) {
      setWave((w) => w + 1);
      setNews("All sections complete");
    } else setNews(`${secs[fresh.indexOf(true)].label} complete`);
  }, [doneKey]); // eslint-disable-line react-hooks/exhaustive-deps

  /* one more field; a full segment starts over */
  const press = (i: number) =>
    setCounts((cur) => cur.map((n, si) => (si !== i ? n : n >= secs[i].fields ? 0 : n + 1)));

  const onKey = (e: KeyboardEvent, i: number) => {
    const to = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? count - 1 : null;
    if (to === null) return;
    e.preventDefault();
    refs.current[clamp(to, 0, count - 1)]?.focus();
  };

  return (
    <div className={P}>
      <ol className={`${P}-list`} aria-label="Form progress">
        {secs.map((s, i) => {
          const k = s.fields;
          const n = clamp(counts[i] ?? 0, 0, k);
          return (
            <li key={s.label} className={`${P}-item`}>
              <button
                ref={(el) => { refs.current[i] = el; }}
                type="button"
                className={`${P}-seg`}
                data-done={done[i] || undefined}
                aria-label={`${s.label}, ${n} of ${k}`}
                onClick={() => press(i)}
                onKeyDown={(e) => onKey(e, i)}
              >
                <span
                  className={`${P}-bob`}
                  data-wave={wave && allDone ? (wave % 2 ? "a" : "b") : undefined}
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <span className={`${P}-bar`} data-pop={pops[i] && done[i] ? (pops[i] % 2 ? "a" : "b") : undefined}>
                    <span className={`${P}-track`}>
                      <span className={`${P}-fill`} style={{ transform: `translateX(${-(((1 - n / k) * 100) / 1.2).toFixed(2)}%) translateX(${n ? 0 : -2}px)` }}>
                        <span className={`${P}-aurora`} />
                      </span>
                    </span>
                    <span className={`${P}-check`}>
                      <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5.5 10.4L8.7 13.4L14.5 6.8" /></svg>
                    </span>
                  </span>
                  <span className={`${P}-label`}>{s.label}</span>
                  <span className={`${P}-count`} aria-hidden="true">
                    <span className={`${P}-roll`}>
                      <span className={`${P}-digits`} style={{ transform: `translateY(${-((n * 100) / (k + 1)).toFixed(3)}%)` }}>
                        {Array.from({ length: k + 1 }, (_, d) => <span key={d}>{d}</span>)}
                      </span>
                    </span>
                    /{k}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <span className={`${P}-sr`} aria-live="polite">{news}</span>
    </div>
  );
}
