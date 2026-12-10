// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./CutoutPicker.css";
import "../../tokens.css";

export interface CutoutPickerProps {
  /** How many items can be picked. */
  max?: number;
  /** The items: a name and a line drawing path in a 100 by 100 box. */
  items?: CutoutItem[];
  className?: string;
}

const P = "maito-cutout-picker";
const COLS = 3;
const CUT_MS = 240;
const ring = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
/* each item: one line drawing in a 100 × 100 box */
export type CutoutItem = { name: string; d: string };

export const DEFAULT_ITEMS: CutoutItem[] = [
  { name: "mug", d: "M28 34h40v38a8 8 0 0 1-8 8H36a8 8 0 0 1-8-8zM68 42h6a8 8 0 0 1 0 16h-6M40 27c-4-6 4-8 0-14M52 27c-4-6 4-8 0-14M28 42h40" },
  { name: "camera", d: "M16 36h68v42H16zM34 36l6-9h20l6 9" + ring(50, 57, 14) + ring(50, 57, 7) + "M70 43h8" },
  { name: "sneakers", d: "M14 76V68c0-10 4-22 10-28l16 4c6 8 16 12 30 14 10 2 18 6 18 12v6zM14 68h74M30 47l9 6M35 43l9 6M40 40l8 6" },
  { name: "cap", d: "M24 64c0-20 12-34 28-34s26 14 26 34zM24 64c-8 0-14 2-14 6 6 3 20 2 26-2M51 30v34M38 34c-4 8-5 18-5 30M64 34c4 8 5 18 5 30" },
  { name: "backpack", d: "M28 32a10 10 0 0 1 10-10h24a10 10 0 0 1 10 10v50H28zM42 22v-7h16v7M28 42h44M36 54h28v20H36zM36 62h28" },
  { name: "headphones", d: "M16 54h12v26H16zM72 54h12v26H72zM22 54c0-20 12-34 28-34s28 14 28 34" },
  { name: "glasses", d: ring(31, 54, 15) + ring(69, 54, 15) + "M46 52c2-5 6-5 8 0M16 50l-6-8M84 50l6-8" },
  { name: "watch", d: "M40 12h20v22H40zM40 66h20v22H40z" + ring(50, 50, 18) + "M50 50V40M50 50l7 4M68 47h4v6h-4" },
  { name: "plant", d: "M34 64h32l-4 22H38zM30 58h40v7H30zM50 58c-2-14-12-22-22-22 2 12 10 20 22 22M50 58c2-16 12-26 26-26-2 14-12 24-26 26" },
];
const EDGES = ["top", "right", "bottom", "left"];

const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function CutoutPicker({ max = 4, items = DEFAULT_ITEMS, className }: CutoutPickerProps) {
  const cap = Math.max(1, Math.min(9, Math.round(max)));
  const [picked, setPicked] = useState<number[]>([]);
  const [cutting, setCutting] = useState<number[]>([]);
  const [focus, setFocus] = useState(0);
  const [msg, setMsg] = useState("");
  const cells = useRef<(HTMLDivElement | null)[]>([]);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);
  /* a lower limit puts back what no longer fits */
  useEffect(() => { setPicked(p => (p.length > cap ? p.slice(0, cap) : p)); }, [cap]);

  const endCut = (i: number) => {
    clearTimeout(timers.current.get(i));
    timers.current.delete(i);
    setCutting(c => c.filter(x => x !== i));
  };
  const toggle = (i: number) => {
    const has = picked.includes(i);
    if (!has && picked.length >= cap) {
      if (!reduced()) cells.current[i]?.animate(
        [{ transform: "translateX(0)" }, { transform: "translateX(-4px)" }, { transform: "translateX(3px)" }, { transform: "translateX(0)" }],
        { duration: 260, easing: "cubic-bezier(.22,1,.36,1)" },
      );
      setMsg(`Limit of ${cap} reached`);
      return;
    }
    const next = has ? picked.filter(x => x !== i) : [...picked, i];
    setPicked(next);
    setMsg(`${items[i].name} ${has ? "put back" : "cut out"}, ${next.length} of ${cap}`);
    if (has) endCut(i);
    else if (!reduced()) {
      /* the tile stays pressed while the cut line runs, then springs up */
      setCutting(c => [...c, i]);
      timers.current.set(i, setTimeout(() => endCut(i), CUT_MS));
    }
  };
  const focusCell = (i: number) => { setFocus(i); cells.current[i]?.focus(); };
  const onKey = (i: number) => (e: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: COLS, ArrowUp: -COLS };
    if (moves[e.key] !== undefined) { const j = i + moves[e.key]; if (j >= 0 && j < items.length) focusCell(j); }
    else if (e.key === "Home") focusCell(0);
    else if (e.key === "End") focusCell(items.length - 1);
    else if (e.key === " " || e.key === "Enter") toggle(i);
    else return;
    e.preventDefault();
  };

  const full = picked.length >= cap;
  return (
    <div className={[P, className].filter(Boolean).join(" ")}>
      <div className={`${P}-grid`} role="listbox" aria-multiselectable="true" aria-label="Items">
        {items.map((it, i) => {
          const on = picked.includes(i);
          const cls = [`${P}-cell`, on && `${P}-on`, cutting.includes(i) && `${P}-cutting`, !on && full && `${P}-off`].filter(Boolean).join(" ");
          return (
            <div
              key={it.name} ref={el => { cells.current[i] = el; }} className={cls} role="option"
              aria-selected={on} aria-disabled={!on && full} aria-label={it.name} tabIndex={i === focus ? 0 : -1}
              onClick={() => { setFocus(i); toggle(i); }} onKeyDown={onKey(i)}
            >
              <span className={`${P}-hole`} aria-hidden="true" />
              {EDGES.map(e => <span key={e} className={`${P}-edge ${P}-edge-${e}`} aria-hidden="true"><span className={`${P}-dash`} /></span>)}
              <span className={`${P}-card`} aria-hidden="true">
                <svg viewBox="0 0 100 100" className={`${P}-draw`}><path d={it.d} /></svg>
              </span>
            </div>
          );
        })}
      </div>
      <p className={`${P}-sr`} aria-live="polite">{msg}</p>
    </div>
  );
}
