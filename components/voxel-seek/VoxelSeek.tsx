// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import "./VoxelSeek.css";
import "../../tokens.css";

const p = "maito-voxel-seek";

export type VoxelSeekProps = {
  size?: "default" | "compact";
  query?: string;
  placeholder?: string;
};

// the magnifier, one cube per "#", sorted left to right so the left cubes build the left bracket
const LENS = [
  "..###...",
  ".#...#..",
  "#.....#.",
  "#.....#.",
  "#.....#.",
  ".#...#..",
  "..###.#.",
  "......##",
]
  .flatMap((row, r) => [...row].flatMap((ch, c) => (ch === "#" ? [[c, r] as const] : [])))
  .sort((a, b) => a[0] - b[0] || a[1] - b[1]);

const CUBE = 8;
const GAP = 10;
const STAGGER_MS = 25;
const LEFT = Math.ceil(LENS.length / 2);
const round = (n: number) => Math.round(n * 100) / 100;

// two round brackets of cubes that hug the ends of the pill
function bracketSlots(w: number, h: number) {
  const mid = h / 2;
  const radius = mid - 8;
  const quarter = (Math.PI * radius) / 2;
  const at = (s: number): [number, number] => {
    const d = Math.abs(s);
    const dir = Math.sign(s);
    if (d <= quarter) return [mid - radius * Math.cos(d / radius), mid + dir * radius * Math.sin(d / radius)];
    return [mid + (d - quarter), mid + dir * radius];
  };
  return LENS.map((_, k) => {
    const left = k < LEFT;
    const n = left ? LEFT : LENS.length - LEFT;
    const j = left ? k : k - LEFT;
    const [x, y] = at((j - (n - 1) / 2) * GAP);
    return [round((left ? x : w - x) - CUBE / 2), round(y - CUBE / 2)] as const;
  });
}

export function VoxelSeek({ size = "default", query = "", placeholder = "Search" }: VoxelSeekProps) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [width, setWidth] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  const keepFocus = useRef(false);
  const lastQuery = useRef("");
  const inputId = useId();

  const height = size === "compact" ? 40 : 48;

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => setWidth(root.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  // a query from outside opens the field with that text, without stealing focus
  useEffect(() => {
    const before = lastQuery.current;
    lastQuery.current = query;
    if (query === before) return;
    keepFocus.current = true;
    setValue(query);
    setOpen(true);
  }, [query]);

  useEffect(() => {
    if (open) {
      if (!keepFocus.current) inputRef.current?.focus();
    } else if (returnFocus.current) {
      buttonRef.current?.focus();
    }
    keepFocus.current = false;
    returnFocus.current = false;
  }, [open]);

  const close = (refocus: boolean) => {
    returnFocus.current = refocus;
    setValue("");
    setOpen(false);
  };

  const slots = bracketSlots(width, height);
  const inset = (height - 32) / 2;
  const last = LENS.length - 1;
  const vars = {
    "--vs-h": `${height}px`,
    "--vs-w": `${width}px`,
    "--vs-pad": `${Math.round(height / 2 + ((LEFT - 1) * GAP - Math.PI * (height / 2 - 8)) / 2 + 14)}px`,
  } as CSSProperties;

  return (
    <div
      ref={rootRef}
      className={p}
      data-open={open || undefined}
      style={vars}
      onPointerDown={(e) => {
        if (e.target !== inputRef.current && e.target !== buttonRef.current) e.preventDefault();
      }}
      onBlur={(e) => {
        if (open && e.target === inputRef.current && !e.currentTarget.contains(e.relatedTarget as Node | null)) close(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className={`${p}-lens`}
        aria-label="Open search"
        aria-expanded={open}
        aria-controls={inputId}
        tabIndex={open ? -1 : 0}
        onClick={() => setOpen(true)}
      />
      <span className={`${p}-pill`} aria-hidden="true">
        <span className={`${p}-cap`} />
        <span className={`${p}-cap ${p}-cap-end`} />
        <span className={`${p}-mid`} />
      </span>
      <span className={`${p}-layer`} aria-hidden="true">
        {LENS.map(([c, r], k) => {
          const [x, y] = slots[k];
          const style = {
            translate: open ? `${x}px ${y}px` : `${inset + c * 4}px ${inset + r * 4}px`,
            "--vs-d": `${(open ? k : last - k) * STAGGER_MS}ms`,
          } as CSSProperties;
          return (
            <span key={k} className={`${p}-piece`} style={style}>
              <span className={`${p}-cube`} />
              <span className={`${p}-cube ${p}-cube-lit`} />
            </span>
          );
        })}
      </span>
      <input
        ref={inputRef}
        id={inputId}
        className={`${p}-input`}
        type="text"
        enterKeyHint="search"
        aria-label="Search"
        aria-hidden={!open}
        autoComplete="off"
        spellCheck={false}
        tabIndex={open ? 0 : -1}
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.preventDefault();
          close(true);
        }}
      />
      <span className={`${p}-sr`} aria-live="polite">
        {open ? "Search open" : "Search closed"}
      </span>
    </div>
  );
}

export default VoxelSeek;
