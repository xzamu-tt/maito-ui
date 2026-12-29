// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./MarbledBookStack.css";
import "../../tokens.css";

export type StackBook = { title: string; pages: number };

export type MarbledBookStackProps = {
  /** Books on the stack, from 2 to 8. */
  count?: number;
  /** Book lifted off the stack, from 0; −1 for none. */
  lifted?: number;
  /** Up to eight books, bottom first. */
  books?: StackBook[];
  onLift?: (index: number) => void;
  className?: string;
};

/* simulated data */
export const DEFAULT_BOOKS: StackBook[] = [
  { title: "Slow Craft", pages: 412 },
  { title: "Route Letters", pages: 236 },
  { title: "The Art of Upkeep", pages: 520 },
  { title: "Inner Forest", pages: 188 },
  { title: "Growing Slowly", pages: 342 },
  { title: "Maps of Water", pages: 274 },
  { title: "Fog and Copper", pages: 306 },
  { title: "Margin Notes", pages: 158 },
];
/* every spine stays at least a thumb tall */
const thick = (p: number) => Math.round(44 + p / 40);
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export function MarbledBookStack({
  count = 5,
  lifted: liftedProp = 4,
  books = DEFAULT_BOOKS,
  onLift,
  className,
}: MarbledBookStackProps) {
  const uid = useId().replace(/:/g, "");
  const all = books.slice(0, 8);
  const n = Math.max(Math.min(2, all.length), Math.min(all.length, Math.round(count)));
  const [lifted, setLifted] = useState(liftedProp);
  const [active, setActive] = useState(liftedProp >= 0 ? liftedProp : n - 1);
  const [prep, setPrep] = useState(-1);
  const timer = useRef(0);

  useEffect(() => { setLifted(liftedProp); if (liftedProp >= 0) setActive(liftedProp); }, [liftedProp]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const lift = lifted >= 0 && lifted < n ? lifted : -1;
  const act = Math.max(0, Math.min(active, n - 1));

  /* geometry derived from state: the pile closes over the gap a lifted book leaves */
  const pile = all.slice(0, n).reduce((a, b) => a + thick(b.pages), 0);
  const pos: string[] = [];
  let y = pile;
  all.forEach((b, i) => {
    const T = thick(b.pages);
    if (i === lift) { pos[i] = "translate3d(0px,calc(var(--mbs-d) * .5 + 26px),80px) rotateZ(-6deg) rotateY(-14deg) rotateX(-72deg)"; return; }
    const tilt = (Math.sin(i * 2.3) * 2.2).toFixed(2), shift = (Math.sin(i * 1.7) * 8).toFixed(1);
    const top = i >= n ? y - T / 2 - 36 : y - T / 2;
    pos[i] = `translate3d(${shift}px,calc(var(--mbs-d) + 76px + ${top}px),0px) rotateZ(0deg) rotateY(${tilt}deg) rotateX(-12deg)`;
    if (i < n) y -= T;
  });

  const commit = (i: number) => {
    const next = lift === i ? -1 : i;
    setPrep(-1); setLifted(next); setActive(i);
    onLift?.(next);
  };
  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      setActive(Math.max(0, Math.min(n - 1, act + (e.key === "ArrowUp" ? 1 : -1))));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (e.repeat) return;
      /* the keyboard gets the same press-down a pointer gives before the lift */
      const i = act;
      clearTimeout(timer.current);
      setPrep(i);
      timer.current = window.setTimeout(() => commit(i), 120);
    } else if (e.key === "Escape" && lift >= 0) {
      setLifted(-1); onLift?.(-1);
    }
  };

  const sel = lift >= 0 ? all[lift] : null;
  return (
    <div className={cx("maito-marbled-book-stack", className)}>
      <div className="maito-marbled-book-stack-scene" style={{ height: `calc(var(--mbs-d) + ${pile + 104}px)` }}>
        <ul
          className="maito-marbled-book-stack-world"
          role="listbox"
          tabIndex={0}
          aria-label="Reading list"
          aria-activedescendant={`${uid}-b${act}`}
          onKeyDown={onKey}
        >
          {all.map((b, i) => {
            const out = i >= n;
            return (
              <li
                key={i}
                id={`${uid}-b${i}`}
                role={out ? undefined : "option"}
                aria-hidden={out || undefined}
                aria-selected={out ? undefined : i === lift}
                aria-label={out ? undefined : `${b.title}, ${b.pages} pages`}
                className={cx("maito-marbled-book-stack-book", out && "maito-marbled-book-stack-out", i === lift && "maito-marbled-book-stack-up", i === act && "maito-marbled-book-stack-active", i === prep && "maito-marbled-book-stack-prep")}
                style={{ "--mbs-t": `${thick(b.pages)}px`, transform: pos[i], zIndex: i === lift ? 99 : i + 1, transitionDelay: lift >= 0 && i > lift && !out ? `${(i - lift) * 35}ms` : "0ms" } as CSSProperties}
                onClick={() => { if (!out) commit(i); }}
              >
                <div className="maito-marbled-book-stack-body">
                  <div className="maito-marbled-book-stack-face maito-marbled-book-stack-shadow" />
                  <div className="maito-marbled-book-stack-face maito-marbled-book-stack-base" />
                  <div className="maito-marbled-book-stack-face maito-marbled-book-stack-edge" />
                  <div className="maito-marbled-book-stack-face maito-marbled-book-stack-foot" />
                  <div className="maito-marbled-book-stack-face maito-marbled-book-stack-head" />
                  <div className="maito-marbled-book-stack-face maito-marbled-book-stack-cover">
                    <span className="maito-marbled-book-stack-name">{b.title}</span>
                    <span className="maito-marbled-book-stack-pages">{b.pages} pp</span>
                  </div>
                  <div className="maito-marbled-book-stack-face maito-marbled-book-stack-spine">
                    <span className="maito-marbled-book-stack-name">{b.title}</span>
                    <span className="maito-marbled-book-stack-pages">{b.pages}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="maito-marbled-book-stack-sr" aria-live="polite">{sel ? `${sel.title}, ${sel.pages} pages, lifted` : ""}</p>
    </div>
  );
}
