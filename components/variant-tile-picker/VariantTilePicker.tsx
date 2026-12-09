// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./VariantTilePicker.css";
import "../../tokens.css";

const P = "maito-variant-tile-picker-";
const c = (...names: (string | false | undefined)[]) => names.filter(Boolean).map(n => P + n).join(" ");

export type TileShape = "squircle" | "round";

export interface TileVariant {
  name: string;
}

export interface VariantTilePickerProps {
  /** Shape of the tiles: rounded squares or circles. */
  shape?: TileShape;
  /** Chosen variant, counted from 1. Clicking a tile changes it too. */
  variant?: number;
  /** Variants to show. Defaults to six sizes. */
  variants?: TileVariant[];
  /** Called when a variant is chosen. */
  onChange?: (index: number, variant: TileVariant) => void;
  className?: string;
}

const COLS = 3;
export const DEFAULT_VARIANTS: TileVariant[] = [
  { name: "XS" }, { name: "S" }, { name: "M" }, { name: "L" }, { name: "XL" }, { name: "2XL" },
];

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

export function VariantTilePicker({
  shape = "squircle", variant = 1, variants = DEFAULT_VARIANTS, onChange, className,
}: VariantTilePickerProps) {
  const N = variants.length;
  const toIndex = (v: number) => clamp(Math.round(v) - 1, 0, N - 1);

  const [sel, setSel] = useState(() => toIndex(variant));
  const [cur, setCur] = useState(sel);
  /* tile under the finger: the ring tucks in before it leaps */
  const [press, setPress] = useState<number | null>(null);
  /* tile the ring just reached: its label pops once */
  const [landed, setLanded] = useState<number | null>(null);
  const [live, setLive] = useState("");

  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const latest = useRef({ sel, variants, onChange });
  latest.current = { sel, variants, onChange };

  const select = (i: number) => {
    const { sel: s, variants: vs, onChange: cb } = latest.current;
    if (i === s || !vs[i]) return;
    latest.current.sel = i;
    setSel(i); setCur(i); setLanded(i);
    cb?.(i, vs[i]);
    setLive(vs[i].name);
  };

  /* control from props; the first run is skipped because state starts from it */
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    select(toIndex(variant));
  }, [variant]); // eslint-disable-line react-hooks/exhaustive-deps

  const idxOf = (e: { target: EventTarget }) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>("[data-i]");
    return t ? Number(t.dataset.i) : null;
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = idxOf(e);
    if (i === null) return;
    const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: COLS, ArrowUp: -COLS };
    const move = moves[e.key];
    if (move !== undefined) {
      e.preventDefault();
      const j = i + move;
      if (j >= 0 && j < N) { setCur(j); tileRefs.current[j]?.focus(); }
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      select(i);
    }
  };

  const at = Math.min(sel, N - 1);
  const ringStyle = { "--vtp-col": at % COLS, "--vtp-row": Math.floor(at / COLS) } as CSSProperties;

  return (
    <div className={c("root") + (className ? " " + className : "")} data-shape={shape}>
      <div
        className={c("grid")} role="radiogroup" aria-label="Variant"
        onPointerDown={e => { const i = idxOf(e); setPress(i !== null && i !== latest.current.sel ? i : null); }}
        onPointerLeave={() => setPress(null)}
        onPointerCancel={() => setPress(null)}
        onClick={e => {
          setPress(null);
          const i = idxOf(e);
          if (i !== null) select(i);
        }}
        onFocus={e => { const i = idxOf(e); if (i !== null) setCur(i); }}
        onKeyDown={onKey}
      >
        <span className={c("mover")} style={ringStyle} aria-hidden="true">
          <span className={c("ring", press !== null && "brace")} />
        </span>
        {variants.map((v, i) => (
          <button
            key={v.name} type="button" role="radio" data-i={i}
            ref={el => { tileRefs.current[i] = el; }}
            className={c("tile")}
            aria-checked={i === sel} tabIndex={i === cur ? 0 : -1} aria-label={v.name}
          >
            <span
              className={c("label", i === landed && i === sel && "land")} aria-hidden="true"
              onAnimationEnd={() => setLanded(l => (l === i ? null : l))}
            >
              <span className={c("off")}>{v.name}</span>
              <span className={c("on")}>{v.name}</span>
            </span>
          </button>
        ))}
      </div>
      <div className={c("sr")} aria-live="polite">{live}</div>
    </div>
  );
}

export default VariantTilePicker;
