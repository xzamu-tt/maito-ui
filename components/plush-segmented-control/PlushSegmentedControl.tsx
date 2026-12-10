// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./PlushSegmentedControl.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const s = {
  root: "maito-plush-segmented-control-root",
  sr: "maito-plush-segmented-control-sr",
  tray: "maito-plush-segmented-control-tray",
  seg: "maito-plush-segmented-control-seg",
  face: "maito-plush-segmented-control-face",
  pop: "maito-plush-segmented-control-pop",
  txt: "maito-plush-segmented-control-txt",
  lo: "maito-plush-segmented-control-lo",
  hi: "maito-plush-segmented-control-hi",
};

export type SelectionMode = "one" | "many";

export type PlushSegmentedControlProps = {
  /** One segment at a time, or several at once. */
  mode?: SelectionMode;
  /** Which segment is picked in "one" mode (1 is the first); how many segments are picked, counted from the first, in "many" mode. */
  selected?: number;
  ariaLabel?: string;
  /** Called with the picked option ids whenever the selection or the mode changes. */
  onChange?: (picked: string[], mode: SelectionMode) => void;
  /** The segments, in order. */
  options?: PlushSegmentOption[];
  className?: string;
};

export type PlushSegmentOption = { id: string; label: string };

export const DEFAULT_OPTIONS: PlushSegmentOption[] = [
  { id: "food", label: "Food" },
  { id: "fun", label: "Fun" },
  { id: "home", label: "Home" },
  { id: "travel", label: "Travel" },
];
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const fromCount = (IDS: string[], mode: SelectionMode, n: number) => {
  const k = clamp(Math.round(n) || 1, 1, IDS.length);
  return mode === "one" ? [IDS[k - 1]] : IDS.slice(0, k);
};

export function PlushSegmentedControl({
  mode: modeProp = "one",
  selected = 1,
  ariaLabel = "Category",
  onChange,
  options: OPTIONS = DEFAULT_OPTIONS,
  className,
}: PlushSegmentedControlProps) {
  const IDS = OPTIONS.map((o) => o.id);
  const [mode, setModeState] = useState<SelectionMode>(modeProp);
  const [picked, setPicked] = useState<string[]>(() => fromCount(IDS, modeProp, selected));
  const [focus, setFocus] = useState<string>(() => fromCount(IDS, modeProp, selected).slice(-1)[0]);
  const [notice, setNotice] = useState("");

  const segs = useRef<(HTMLButtonElement | null)[]>([]);
  const prevPicked = useRef(picked);
  const timers = useRef<number[]>([]);
  const cb = useRef(onChange);
  cb.current = onChange;
  const first = useRef(true);

  const pick = (id: string) => {
    if (mode === "one") {
      if (picked[0] !== id) { setPicked([id]); setFocus(id); }
    } else if (!picked.includes(id)) {
      setPicked([...picked, id]); setFocus(id);
    } else if (picked.length > 1) {
      setPicked(picked.filter((p) => p !== id)); setFocus(id);
    }
  };

  /* props drive the state */
  useEffect(() => {
    setModeState(modeProp);
    setPicked((p) => (modeProp === "one" ? p.slice(-1) : p));
  }, [modeProp]);
  useEffect(() => {
    if (first.current) return;
    const next = fromCount(IDS, modeProp, selected);
    setModeState(modeProp);
    setPicked(next);
    setFocus(next[next.length - 1]);
  }, [selected]);

  /* every change of the pick: the neighbours give way, then settle back */
  useEffect(() => {
    const prev = prevPicked.current;
    prevPicked.current = picked;
    if (first.current) return;
    if (!reduced()) {
      IDS.forEach((id, i) => {
        if (!picked.includes(id) || prev.includes(id)) return;
        [i - 1, i + 1].forEach((n) => {
          const nb = segs.current[n];
          if (!nb) return;
          nb.style.setProperty("--psc-nx", (n < i ? -3 : 3) + "px");
          timers.current.push(window.setTimeout(() => nb.style.setProperty("--psc-nx", "0px"), 160));
        });
      });
    }
    setNotice(OPTIONS.filter((o) => picked.includes(o.id)).map((o) => o.label).join(", "));
    cb.current?.(picked, mode);
  }, [picked]);
  useEffect(() => { if (!first.current) cb.current?.(picked, mode); }, [mode]);
  useEffect(() => {
    first.current = false;
    return () => timers.current.forEach((t) => window.clearTimeout(t));
  }, []);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const seg = (e.target as HTMLElement).closest<HTMLElement>("[data-id]");
    if (!seg) return;
    const i = IDS.indexOf(seg.dataset.id!);
    let to: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") to = Math.min(i + 1, IDS.length - 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") to = Math.max(i - 1, 0);
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = IDS.length - 1;
    if (to === null) return;
    e.preventDefault();
    if (mode === "one") pick(IDS[to]); else setFocus(IDS[to]);
    segs.current[to]?.focus();
  };

  return (
    <div className={className ? `${s.root} ${className}` : s.root}>
      <div className={s.tray} role={mode === "one" ? "radiogroup" : "group"} aria-label={ariaLabel} onKeyDown={onKey}>
        {OPTIONS.map((o, i) => {
          const on = picked.includes(o.id);
          const tab = mode === "one" ? (on ? 0 : -1) : o.id === focus ? 0 : -1;
          return (
            <button
              key={o.id}
              ref={(el) => { segs.current[i] = el; }}
              type="button"
              className={s.seg}
              data-id={o.id}
              role={mode === "one" ? "radio" : "checkbox"}
              aria-label={o.label}
              aria-checked={on}
              tabIndex={tab}
              onClick={() => pick(o.id)}
              onFocus={() => { if (mode === "many") setFocus(o.id); }}
            >
              <span className={s.face} />
              <span className={s.pop} />
              <span className={`${s.txt} ${s.lo}`} aria-hidden="true">{o.label}</span>
              <span className={`${s.txt} ${s.hi}`} aria-hidden="true">{o.label}</span>
            </button>
          );
        })}
      </div>
      <div className={s.sr} aria-live="polite">{notice}</div>
    </div>
  );
}

export default PlushSegmentedControl;
