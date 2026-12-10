// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import "./HugFilter.css";
import "../../tokens.css";

const p = "maito-hug-filter-";

export type HugFilterItem = { id: string; label: string };

/* sized for four chips */
export const DEFAULT_FILTERS: HugFilterItem[] = [
  { id: "design", label: "Design" },
  { id: "urgent", label: "Urgent" },
  { id: "mine", label: "Mine" },
  { id: "late", label: "Late" },
];
const W = 78; // chip width
const GAP = 6; // gap between loose chips
const HUG = 16; // overlap of two hugging chips (all)
const LINK = 10; // gap bridged by a link (any)

type Mode = "and" | "or";

/* x of every chip and of the three seams, for a selection in pick order */
function layout(sel: string[], mode: Mode, FILTERS: HugFilterItem[]) {
  const TOTAL = FILTERS.length * W + (FILTERS.length - 1) * GAP;
  const n = sel.length;
  const step = mode === "and" ? W - HUG : W + LINK;
  const cluster = n ? (n - 1) * step + W : 0;
  const rest = FILTERS.filter((f) => !sel.includes(f.id));
  const restStart = n ? cluster + GAP : 0;
  const total = rest.length ? restStart + rest.length * (W + GAP) - GAP : cluster;
  const off = (TOTAL - total) / 2;
  const x: Record<string, number> = {};
  sel.forEach((id, i) => { x[id] = off + i * step; });
  rest.forEach((f, i) => { x[f.id] = off + restStart + i * (W + GAP); });
  const seams = [1, 2, 3].map((i) => (i < n ? off + i * step + (mode === "and" ? 0 : -(LINK + HUG) / 2) : off + Math.max(cluster - HUG, 0)));
  return { x, seams };
}

export function HugFilter({
  mode = "and",
  shuffle = 0,
  clear = 0,
  filters: FILTERS = DEFAULT_FILTERS,
}: {
  mode?: "and" | "or";
  shuffle?: number;
  clear?: number;
  /** The chips, four fit the row. The first two start selected. */
  filters?: HugFilterItem[];
}) {
  const [sel, setSel] = useState<string[]>(() => FILTERS.slice(0, 2).map((f) => f.id));
  const [wind, setWind] = useState<{ id: string; dir: number } | null>(null);
  const [squeeze, setSqueeze] = useState<string | null>(null);
  const selRef = useRef(sel);
  const modeRef = useRef<Mode>(mode);
  modeRef.current = mode;
  const pending = useRef<{ next: string[]; id: string; t: ReturnType<typeof setTimeout> } | null>(null);
  const sqT = useRef<ReturnType<typeof setTimeout> | null>(null);

  const apply = (next: string[], joined?: string) => {
    selRef.current = next;
    setSel(next);
    setWind(null);
    if (sqT.current) clearTimeout(sqT.current);
    setSqueeze(null);
    /* follow-through: the chip it lands on gives way, then springs back */
    if (joined && next.length > 1 && next[next.length - 1] === joined) {
      const hugged = next[next.length - 2];
      sqT.current = setTimeout(() => {
        setSqueeze(hugged);
        sqT.current = setTimeout(() => setSqueeze(null), 140);
      }, 170);
    }
  };
  const flush = () => {
    const q = pending.current;
    if (!q) return;
    clearTimeout(q.t);
    pending.current = null;
    apply(q.next);
  };
  const still = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  const toggle = (id: string) => {
    flush();
    const cur = selRef.current;
    const next = cur.includes(id) ? cur.filter((s) => s !== id) : [...cur, id];
    if (still()) { apply(next); return; }
    /* anticipation: lean away from where it is about to go */
    const dir = Math.sign(layout(next, modeRef.current, FILTERS).x[id] - layout(cur, modeRef.current, FILTERS).x[id]);
    setWind({ id, dir });
    pending.current = { next, id, t: setTimeout(() => { pending.current = null; apply(next, id); }, 110) };
  };

  const first = useRef(true);
  const lastShuffle = useRef(shuffle);
  const lastClear = useRef(clear);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (shuffle !== lastShuffle.current) {
      lastShuffle.current = shuffle;
      flush();
      const pool = FILTERS.map((f) => f.id);
      const pick: string[] = [];
      const n = 2 + Math.floor(Math.random() * 2);
      while (pick.length < n) pick.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      apply(pick);
    }
    if (clear !== lastClear.current) {
      lastClear.current = clear;
      flush();
      apply([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shuffle, clear]);
  useEffect(() => () => {
    if (pending.current) clearTimeout(pending.current.t);
    if (sqT.current) clearTimeout(sqT.current);
  }, []);

  const { x, seams } = layout(sel, mode, FILTERS);
  const names = sel.map((id) => FILTERS.find((f) => f.id === id)?.label ?? id);
  const said = names.length ? names.join(mode === "and" ? " and " : " or ") : "No filters";

  return (
    <div className={`${p}root ${p}${mode}`} role="group" aria-label="Filters">
      <div className={`${p}row`}>
        {FILTERS.map((f) => {
          const i = sel.indexOf(f.id);
          const on = i >= 0;
          const w = wind && wind.id === f.id ? wind.dir : null;
          return (
            <button
              key={f.id}
              type="button"
              className={`${p}chip${on ? ` ${p}on` : ""}${w !== null ? ` ${p}wind` : ""}${squeeze === f.id ? ` ${p}squeeze` : ""}`}
              aria-pressed={on}
              style={{ transform: `translateX(${x[f.id]}px)`, zIndex: w !== null ? 8 : on ? 1 + i : 0 }}
              onClick={() => toggle(f.id)}
            >
              <span className={`${p}face`} style={w ? { transform: `translateX(${-w * 5}px) scale(.97)` } : undefined}>{f.label}</span>
            </button>
          );
        })}
        {seams.map((sx, i) => (
          <span key={i} className={`${p}seam${i + 1 < sel.length ? ` ${p}on` : ""}`} style={{ transform: `translateX(${sx}px)` }} aria-hidden="true">
            <span className={`${p}lens`} />
            <span className={`${p}link`} />
          </span>
        ))}
      </div>
      <span className={`${p}sr`} aria-live="polite">{said}</span>
    </div>
  );
}

export default HugFilter;
