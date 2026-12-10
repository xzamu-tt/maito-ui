// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { Fragment, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import "./RibbonTypedHeadline.css";
import "../../tokens.css";

/** One run of a phrase; `accent: true` marks the highlighted word. */
export type HeadlineSegment = { text: string; accent?: boolean };

export type RibbonTypedHeadlineProps = {
  /** Phrases to type, each a list of runs. */
  phrases?: HeadlineSegment[][];
  /** Phrase shown, from 0. Changing it erases and types the new one. */
  phrase?: number;
  /** Milliseconds per typed letter. */
  speed?: number;
  /** Each change types the current phrase again. */
  replay?: number;
  onPhraseChange?: (index: number) => void;
  className?: string;
};

export const PHRASES: HeadlineSegment[][] = [
  [{ text: "Connections build " }, { text: "relationships", accent: true }, { text: " that last." }],
  [{ text: "We don't ship and leave. We stay for " }, { text: "15 years", accent: true }, { text: "." }],
  [{ text: "From idea to " }, { text: "launch", accent: true }, { text: ", all in one place." }],
];
const ERASE = 16;
const P = "maito-ribbon-typed-headline";
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const chars = (p: HeadlineSegment[]) => p.flatMap(s => Array.from(s.text).map(c => ({ c, accent: !!s.accent })));
const plain = (p: HeadlineSegment[]) => p.map(s => s.text).join("");
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const wrap = (i: number, n: number) => ((i % n) + n) % n;

export function RibbonTypedHeadline({
  phrases = PHRASES,
  phrase = 0,
  speed = 70,
  replay = 0,
  onPhraseChange,
  className,
}: RibbonTypedHeadlineProps) {
  const count = Math.max(1, phrases.length);
  const [index, setIndex] = useState(() => wrap(phrase, count));
  const [shown, setShown] = useState(0);
  const [phase, setPhase] = useState<"type" | "erase" | "done">("type");
  const dest = useRef(index);
  const current = phrases[wrap(index, count)] ?? [];
  const list = chars(current);
  const n = list.length;

  const go = (i: number) => {
    const next = wrap(i, count);
    dest.current = next;
    onPhraseChange?.(next);
    if (reduced()) { setIndex(next); setShown(chars(phrases[next] ?? []).length); setPhase("done"); return; }
    setPhase("erase");
  };

  /* typing engine: one timer per letter, stops when the phrase is done.
     Erasing always starts from the letters on screen, so a press mid-phrase never snaps. */
  useEffect(() => {
    if (phase === "done") return;
    if (phase === "type") {
      if (reduced()) { setShown(n); setPhase("done"); return; }
      if (shown >= n) { setPhase("done"); return; }
      const t = setTimeout(() => setShown(s => s + 1), Math.max(10, speed));
      return () => clearTimeout(t);
    }
    if (shown <= 0) { setIndex(dest.current); setPhase("type"); return; }
    const t = setTimeout(() => setShown(s => s - 1), ERASE);
    return () => clearTimeout(t);
  }, [phase, shown, n, speed]);

  const first = useRef(true);
  useEffect(() => {
    if (first.current || wrap(phrase, count) === dest.current) return;
    go(phrase);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phrase]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    go(index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replay]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(dest.current + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(dest.current - 1); }
  };

  /* The whole phrase is always laid out, so lines never reflow while typing.
     Words stay unbroken; inside a word, letters group by accent so the underline hugs them. */
  const caret = <span key="caret" className={`${P}-caret`} />;
  const space = (g: number) => g < 0 || list[g]?.c.trim() === "";
  const words: ReactNode[] = [];
  for (let g = 0; g < n;) {
    if (space(g)) { words.push(<Fragment key={g}> </Fragment>); g++; continue; }
    const start = g, groups: ReactNode[] = [];
    while (g < n && !space(g)) {
      const from = g, accent = list[g].accent, letters: ReactNode[] = [];
      while (g < n && !space(g) && list[g].accent === accent) {
        if (g === shown && space(g - 1)) letters.push(caret);
        letters.push(<span key={g} className={cx(`${P}-ch`, g < shown && `${P}-in`)}>{list[g].c}</span>);
        if (g === shown - 1) letters.push(caret);
        g++;
      }
      groups.push(<span key={from} className={cx(`${P}-run`, accent && `${P}-mark`)}>{letters}</span>);
    }
    words.push(<span key={start} className={`${P}-word`}>{groups}</span>);
  }

  return (
    <div className={cx(P, className)}>
      <button
        type="button"
        className={cx(`${P}-line`, phase === "done" && `${P}-still`)}
        aria-label="Next phrase"
        onClick={() => go(dest.current + 1)}
        onKeyDown={onKey}
      >
        <span className={`${P}-text`} aria-hidden="true">{words}</span>
      </button>
      <p className={`${P}-sr`} aria-live="polite">{plain(current)}</p>
    </div>
  );
}
