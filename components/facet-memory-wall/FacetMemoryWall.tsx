// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./FacetMemoryWall.css";
import "../../tokens.css";

const s = {
  root: "maito-facet-memory-wall",
  cell: "maito-facet-memory-wall-cell",
  full: "maito-facet-memory-wall-full",
  f: "maito-facet-memory-wall-f",
  on: "maito-facet-memory-wall-on",
  sr: "maito-facet-memory-wall-sr",
};

export type Memory = {
  id: string;
  text: string;
  /** 0 to 4 lit facets */
  strength?: number;
};

export type FacetMemoryWallProps = {
  memories?: Memory[];
  /** "hero" 56px cells, "panel" 40px, "mini" 24px */
  size?: "hero" | "panel" | "mini";
};

// each facet with the direction that points to the cell center
const SIDES = [
  ["top", 0, 1],
  ["right", -1, 0],
  ["left", 1, 0],
  ["bottom", 0, -1],
] as const;
const LAYOUT = { hero: [56, 6], panel: [40, 8], mini: [24, 12] } as const;
const FEEDBACK = "cubic-bezier(.22,1,.36,1)";
const SPRING = "cubic-bezier(.34,1.56,.64,1)";

const SAMPLE: [string, number][] = [
  ["Prefers short answers", 4],
  ["Writes in Spanish and English", 3],
  ["Works mostly in TypeScript", 3],
  ["Lives in Mexico City", 2],
  ["Uses dark mode everywhere", 3],
  ["Ships on Fridays", 1],
  ["Likes tables more than lists", 3],
  ["Allergic to peanuts", 2],
  ["Has a dog named Luna", 1],
  ["Wants sources for every claim", 4],
  ["Prefers metric units", 2],
  ["Building a component library", 3],
  ["Morning person", 1],
  ["Reads on a phone", 2],
  ["No emojis in replies", 3],
  ["Team of four designers", 2],
  ["Uses React 18", 3],
  ["Drinks coffee, not tea", 0],
  ["Deadline at quarter end", 2],
  ["Likes examples before rules", 3],
  ["Avoids jargon with clients", 2],
  ["Plays the piano", 1],
  ["Keeps notes in Markdown", 2],
  ["Reads changelogs first", 0],
];
export const DEFAULT_MEMORIES: Memory[] = SAMPLE.map(([text, strength], i) => ({ id: `m${i}`, text, strength }));

const clamp = (n: number) => Math.max(0, Math.min(4, Math.round(n)));
const cx = (...c: (string | false)[]) => c.filter(Boolean).join(" ");

export function FacetMemoryWall({ memories = DEFAULT_MEMORIES, size = "hero" }: FacetMemoryWallProps) {
  const [levels, setLevels] = useState<Record<string, number>>({});
  const [active, setActive] = useState(0);
  const [said, setSaid] = useState("");
  const cells = useRef<(HTMLButtonElement | null)[]>([]);
  const pops = useRef(new Map<Element, Animation>());
  const [cell, cols] = LAYOUT[size] ?? LAYOUT.hero;
  const level = (m: Memory) => levels[m.id] ?? clamp(m.strength ?? 2);

  // counter-move to the center, then spring out past rest; continues from where the facet is
  const pop = (el: Element | undefined, k: number, delay: number) => {
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const from = getComputedStyle(el).transform;
    pops.current.get(el)?.cancel();
    const d = cell * 0.055;
    const a = el.animate(
      [
        { transform: from, easing: FEEDBACK },
        { transform: `translate(${SIDES[k][1] * d}px, ${SIDES[k][2] * d}px)`, offset: 0.28, easing: SPRING },
        { transform: "none" },
      ],
      { duration: 480, delay, fill: "backwards" },
    );
    pops.current.set(el, a);
    a.onfinish = () => pops.current.delete(el);
  };

  const press = (m: Memory, i: number) => {
    const was = level(m);
    const next = was === 4 ? 0 : was + 1;
    setLevels(l => ({ ...l, [m.id]: next }));
    setSaid(`${m.text}, strength ${next} of 4`);
    const facets = cells.current[i]?.children;
    if (!facets || !next) return;
    pop(facets[was], was, 0);
    // the fourth facet completes the cell: the other three answer in a ripple
    if (next === 4) for (let k = 2; k >= 0; k--) pop(facets[k], k, (3 - k) * 40);
  };

  const nav = (e: KeyboardEvent<HTMLDivElement>) => {
    const step: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols };
    let to = active;
    if (e.key in step) to = active + step[e.key];
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = memories.length - 1;
    else return;
    e.preventDefault();
    if (to >= 0 && to < memories.length) cells.current[to]?.focus();
  };

  return (
    <div
      className={s.root}
      role="group"
      aria-label="Memory wall"
      data-size={size}
      style={{ "--fmw-cell": `${cell}px`, "--fmw-cols": cols } as CSSProperties}
      onKeyDown={nav}
    >
      {memories.map((m, i) => {
        const n = level(m);
        return (
          <button
            key={m.id}
            ref={el => {
              cells.current[i] = el;
            }}
            type="button"
            className={cx(s.cell, n === 4 && s.full)}
            tabIndex={i === Math.min(active, memories.length - 1) ? 0 : -1}
            aria-label={m.text}
            aria-description={`Strength ${n} of 4`}
            onFocus={() => setActive(i)}
            onClick={() => press(m, i)}
          >
            {SIDES.map(([side], k) => (
              <span key={side} className={cx(s.f, k < n && s.on)} data-side={side} style={{ "--fmw-k": k } as CSSProperties} />
            ))}
          </button>
        );
      })}
      <span className={s.sr} aria-live="polite">
        {said}
      </span>
    </div>
  );
}

export default FacetMemoryWall;
