// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, FocusEvent, KeyboardEvent, MouseEvent, PointerEvent } from "react";
import "./ViewfinderSelect.css";
import "../../tokens.css";

const P = "maito-viewfinder-select-";
const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).map((n) => P + n).join(" ");
const pad = (i: number) => String(i + 1).padStart(2, "0");

type Mode = "hover" | "drag" | "kb";
/** A frame spans the rectangle of cells between tile indexes a and b. */
type Frame = { a: number; b: number; mode: Mode };
type Box = { l: number; t: number; r: number; b: number };

const LONG_PRESS = 350;
const SHUTTER = 150;
const CORNER = 14;
const OUT = 5;
const CORNERS = ["tl", "tr", "bl", "br"] as const;

function cellsIn(f: Frame | null, cols: number, n: number): number[] {
  if (!f) return [];
  const r0 = Math.min(Math.floor(f.a / cols), Math.floor(f.b / cols));
  const r1 = Math.max(Math.floor(f.a / cols), Math.floor(f.b / cols));
  const c0 = Math.min(f.a % cols, f.b % cols);
  const c1 = Math.max(f.a % cols, f.b % cols);
  const out: number[] = [];
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (r * cols + c < n) out.push(r * cols + c);
  return out;
}

export type ViewfinderSelectProps = {
  /** How many tiles the grid shows (up to 12). */
  count?: number;
  /** Columns of the grid. */
  columns?: number;
  /** Called with the selected tile labels, in grid order. */
  onChange?: (picked: string[]) => void;
  className?: string;
};

export function ViewfinderSelect({ count = 8, columns = 4, onChange, className = "" }: ViewfinderSelectProps) {
  const uid = useId();
  const n = Math.max(1, Math.min(12, Math.round(count)));
  const cols = Math.max(2, Math.min(4, Math.round(columns)));

  const [picks, setPicks] = useState<number[]>([1, 4]);
  const [frame, setFrameState] = useState<Frame | null>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [on, setOn] = useState(false);
  const [shot, setShot] = useState(false);
  const [last, setLast] = useState<number[]>([]);
  const [active, setActive] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<Frame | null>(null);
  const picksRef = useRef(picks);
  const drag = useRef<{ id: number; a: number } | null>(null);
  const press = useRef<{ x: number; y: number; i: number; timer: number } | null>(null);
  const hover = useRef<number | null>(null);
  const timer = useRef(0);
  const raf = useRef(0);

  const setFrame = (f: Frame | null) => {
    frameRef.current = f;
    setFrameState(f);
  };
  const tiles = () => Array.from(gridRef.current?.children ?? []) as HTMLElement[];

  /** Nearest tile to a viewport point, so gaps and overshoot still resolve. */
  const cellAt = (x: number, y: number) => {
    let best = 0;
    let dist = Infinity;
    tiles().forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const dx = Math.max(r.left - x, 0, x - r.right);
      const dy = Math.max(r.top - y, 0, y - r.bottom);
      if (dx * dx + dy * dy < dist) {
        dist = dx * dx + dy * dy;
        best = i;
      }
    });
    return best;
  };

  const measure = () => {
    const f = frameRef.current;
    const cells = cellsIn(f, cols, n);
    const els = tiles();
    if (!cells.length || !els.length) return;
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    for (const i of cells) {
      const el = els[i];
      if (!el) continue;
      l = Math.min(l, el.offsetLeft);
      t = Math.min(t, el.offsetTop);
      r = Math.max(r, el.offsetLeft + el.offsetWidth);
      b = Math.max(b, el.offsetTop + el.offsetHeight);
    }
    setBox({ l, t, r, b });
  };

  // Place the corners first, then reveal them a frame later so they never fly in from a stale spot.
  useLayoutEffect(() => {
    cancelAnimationFrame(raf.current);
    if (!frame) {
      setOn(false);
      return;
    }
    measure();
    if (!on) raf.current = requestAnimationFrame(() => setOn(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame, cols, n]);

  useEffect(() => {
    const root = rootRef.current;
    const grid = gridRef.current;
    if (!root || !grid) return;
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(root);
    const stop = (e: TouchEvent) => {
      if (drag.current) e.preventDefault();
    };
    grid.addEventListener("touchmove", stop, { passive: false });
    return () => {
      ro?.disconnect();
      grid.removeEventListener("touchmove", stop);
      window.clearTimeout(timer.current);
      window.clearTimeout(press.current?.timer);
      cancelAnimationFrame(raf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cols, n]);

  /** Release the shutter: toggle the framed tiles, pinch the corners, then let go. */
  const shoot = (cells: number[], next: Frame | null) => {
    if (!cells.length) return;
    const cur = picksRef.current.filter((i) => i < n);
    const allIn = cells.every((i) => cur.includes(i));
    const out = (allIn ? cur.filter((i) => !cells.includes(i)) : [...cur, ...cells.filter((i) => !cur.includes(i))]).sort((x, y) => x - y);
    picksRef.current = out;
    setPicks(out);
    setLast(cells);
    onChange?.(out.map(pad));
    window.clearTimeout(timer.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFrame(next);
      return;
    }
    setShot(true);
    timer.current = window.setTimeout(() => {
      setShot(false);
      if (!drag.current) setFrame(frameRef.current?.mode === "kb" ? frameRef.current : next);
    }, SHUTTER);
  };

  const begin = (i: number, id: number) => {
    press.current = null;
    drag.current = { id, a: i };
    setActive(i);
    setFrame({ a: i, b: i, mode: "drag" });
    try {
      gridRef.current?.setPointerCapture(id);
    } catch {
      /* pointer already gone */
    }
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || drag.current) return;
    const i = cellAt(e.clientX, e.clientY);
    if (e.pointerType === "touch") {
      hover.current = null;
      const id = e.pointerId;
      window.clearTimeout(press.current?.timer);
      press.current = { x: e.clientX, y: e.clientY, i, timer: window.setTimeout(() => begin(i, id), LONG_PRESS) };
    } else begin(i, e.pointerId);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d) {
      if (e.pointerId !== d.id) return;
      const i = cellAt(e.clientX, e.clientY);
      if (frameRef.current?.b !== i) setFrame({ a: d.a, b: i, mode: "drag" });
    } else if (press.current) {
      const p = press.current;
      if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 8) {
        window.clearTimeout(p.timer);
        press.current = null;
      }
    } else if (e.pointerType === "mouse") {
      const i = cellAt(e.clientX, e.clientY);
      hover.current = i;
      const f = frameRef.current;
      if (!shot && f?.mode !== "kb" && !(f?.mode === "hover" && f.a === i)) setFrame({ a: i, b: i, mode: "hover" });
    }
  };

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (p) {
      window.clearTimeout(p.timer);
      press.current = null;
      setActive(p.i);
      setFrame({ a: p.i, b: p.i, mode: "drag" });
      shoot([p.i], null);
      return;
    }
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    const h = e.pointerType === "mouse" ? cellAt(e.clientX, e.clientY) : null;
    hover.current = h;
    shoot(cellsIn(frameRef.current, cols, n), h === null ? null : { a: h, b: h, mode: "hover" });
  };

  const onCancel = () => {
    window.clearTimeout(press.current?.timer);
    press.current = null;
    drag.current = null;
    setFrame(null);
  };

  const onLeave = () => {
    hover.current = null;
    if (frameRef.current?.mode === "hover") setFrame(null);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const f = frameRef.current?.mode === "kb" ? frameRef.current : { a: active, b: active, mode: "kb" as Mode };
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key];
    if (step !== undefined) {
      e.preventDefault();
      const to = f.b + step;
      if (to < 0 || to >= n || (Math.abs(step) === 1 && Math.floor(to / cols) !== Math.floor(f.b / cols))) return;
      setFrame({ a: e.shiftKey ? f.a : to, b: to, mode: "kb" });
      setActive(to);
      tiles()[to]?.focus();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setFrame(f);
      shoot(cellsIn(f, cols, n), { a: f.b, b: f.b, mode: "kb" });
    } else if (e.key === "Escape") {
      setFrame({ a: f.b, b: f.b, mode: "kb" });
    }
  };

  const onFocus = (e: FocusEvent<HTMLDivElement>) => {
    const i = tiles().indexOf(e.target as HTMLElement);
    if (i < 0 || drag.current || frameRef.current?.mode === "kb") return;
    if (!(e.target as HTMLElement).matches(":focus-visible")) return;
    setActive(i);
    setFrame({ a: i, b: i, mode: "kb" });
  };

  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (frameRef.current?.mode === "kb" && !e.currentTarget.contains(e.relatedTarget as Node | null)) setFrame(null);
  };

  // Assistive tech activates without pointer events: toggle that one tile.
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.detail !== 0) return;
    const i = tiles().indexOf(e.target as HTMLElement);
    if (i >= 0) shoot([i], frameRef.current);
  };

  const shown = picks.filter((i) => i < n);
  const framed = cellsIn(frame, cols, n);
  const focusAt = Math.min(active, n - 1);
  const b = box ?? { l: 0, t: 0, r: 0, b: 0 };
  const at = {
    tl: [b.l - OUT, b.t - OUT],
    tr: [b.r + OUT - CORNER, b.t - OUT],
    bl: [b.l - OUT, b.b + OUT - CORNER],
    br: [b.r + OUT - CORNER, b.b + OUT - CORNER],
  };

  return (
    <div
      ref={rootRef}
      className={cx("root") + (className ? " " + className : "")}
      style={{ "--vfs-cols": cols } as CSSProperties}
    >
      <div
        ref={gridRef}
        className={cx("grid")}
        role="listbox"
        aria-multiselectable="true"
        aria-label="Frame tiles to select"
        aria-describedby={uid + "-live"}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
        onPointerLeave={onLeave}
        onKeyDown={onKey}
        onFocus={onFocus}
        onBlur={onBlur}
        onClick={onClick}
      >
        {Array.from({ length: n }, (_, i) => {
          const sel = shown.includes(i);
          const inFrame = framed.includes(i);
          return (
            <button
              key={i}
              type="button"
              role="option"
              aria-selected={sel}
              tabIndex={i === focusAt ? 0 : -1}
              className={cx(
                "tile",
                sel && "is-on",
                inFrame && frame?.mode === "hover" && "is-hover",
                inFrame && frame?.mode !== "hover" && "is-framed",
              )}
              style={{ "--vfs-i": Math.max(0, last.indexOf(i)) } as CSSProperties}
            >
              <span className={cx("glow")} />
              <span className={cx("num")}>{pad(i)}</span>
            </button>
          );
        })}
      </div>
      <span className={cx("finder", on && frame && "is-live", shot && "is-shot")} aria-hidden="true">
        {CORNERS.map((k) => (
          <span key={k} className={cx("corner")} style={{ transform: `translate(${at[k][0]}px, ${at[k][1]}px)` }}>
            <span className={cx("mark", "mark-" + k)} />
          </span>
        ))}
      </span>
      <span id={uid + "-live"} className={cx("live")} aria-live="polite">
        {shown.length} selected
      </span>
    </div>
  );
}
