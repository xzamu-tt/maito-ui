// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import "./GraphPaperPlanner.css";
import "../../tokens.css";

const P = "maito-graph-paper-planner";
const FEEDBACK = "cubic-bezier(.22, 1, .36, 1)";
const SPRING = "cubic-bezier(.34, 1.56, .64, 1)";
const START = { w: 3, h: 2 };
const INSET = 3;
const BAND = 28;

type Vars = CSSProperties & Record<`--${string}`, string | number>;
type Drag = { W: number; H: number; w: number; h: number };
type Grab = { x: number; y: number; W: number; H: number; cell: number; moved: boolean; last: Drag };

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
/* past a limit the block keeps following, with less and less travel */
const soft = (over: number) => (1 - 1 / ((over * 0.55) / BAND + 1)) * BAND;
const band = (v: number, lo: number, hi: number) => (v < lo ? lo - soft(lo - v) : v > hi ? hi + soft(v - hi) : v);

function Roll({ value }: { value: number }) {
  const d = String(value).split("");
  return (
    <span className={`${P}-roll`} aria-hidden="true">
      {d.map((n, i) => (
        <span key={d.length - i} className={`${P}-digit`}>
          <span className={`${P}-strip`} style={{ transform: `translateY(${-Number(n) * 10}%)` }}>
            {"0123456789".split("").map(k => <span key={k}>{k}</span>)}
          </span>
        </span>
      ))}
    </span>
  );
}

export interface GraphPaperPlannerProps {
  cols?: number;
  rows?: number;
  unit?: string;
  reset?: number;
}

export function GraphPaperPlanner({ cols = 10, rows = 4, unit = "h", reset = 0 }: GraphPaperPlannerProps) {
  const C = clamp(Math.round(cols), 4, 14);
  const R = clamp(Math.round(rows), 2, 10);
  const [size, setSize] = useState(START);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [press, setPress] = useState(false);
  const [say, setSay] = useState("");

  const grid = useRef<HTMLDivElement>(null);
  const block = useRef<HTMLButtonElement>(null);
  const face = useRef<HTMLSpanElement>(null);
  const grab = useRef<Grab | null>(null);
  const dragged = useRef(false);
  const from = useRef<{ W: number; H: number } | null>(null);
  const first = useRef(true);

  const w = Math.min(size.w, C), h = Math.min(size.h, R);
  const tw = drag ? drag.w : w, th = drag ? drag.h : h;

  /* where the block is drawn right now, mid-spring included */
  function freeze() {
    const el = block.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    el.getAnimations().forEach(a => a.cancel());
    return { W: r.width, H: r.height };
  }
  function commit(next: { w: number; h: number }, start = freeze()) {
    from.current = start;
    setDrag(null);
    setPress(false);
    setSize(next);
    if (next.w !== w || next.h !== h) setSay(`${next.w * next.h} ${unit}`);
  }

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    commit(START);
  }, [reset]); // eslint-disable-line react-hooks/exhaustive-deps

  /* release: the block springs from the dragged size to the cells it snapped to */
  useLayoutEffect(() => {
    const a = from.current, el = block.current;
    if (drag || !a || !el) return;
    from.current = null;
    if (reduced()) return;
    const sx = a.W / el.offsetWidth, sy = a.H / el.offsetHeight;
    if (Math.abs(sx - 1) < 0.005 && Math.abs(sy - 1) < 0.005) return;
    el.animate([{ transform: `scale(${sx}, ${sy})` }, { transform: "none" }], { duration: 460, easing: SPRING });
  }, [drag, size, C, R]);

  function nudge(x: number, y: number) {
    if (reduced()) return;
    face.current?.animate(
      [{ transform: "none" }, { transform: `translate(${x * 4}px, ${y * 4}px)` }, { transform: "none" }],
      { duration: 200, easing: FEEDBACK });
  }

  function onKey(e: KeyboardEvent<HTMLButtonElement>) {
    const k = e.key;
    if (k === "Home") { e.preventDefault(); commit(START); return; }
    if (!k.startsWith("Arrow")) return;
    e.preventDefault();
    const dx = k === "ArrowRight" ? 1 : k === "ArrowLeft" ? -1 : 0;
    const dy = k === "ArrowDown" ? 1 : k === "ArrowUp" ? -1 : 0;
    const nw = clamp(w + dx, 1, C), nh = clamp(h + dy, 1, R);
    if (nw === w && nh === h) return nudge(dx, dy);
    commit({ w: nw, h: nh });
  }

  /* one tap: the block stretches to the tapped cell */
  function onTap(e: MouseEvent<HTMLDivElement>) {
    if (dragged.current || e.detail === 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    const nw = clamp(Math.ceil(((e.clientX - r.left) / r.width) * C), 1, C);
    const nh = clamp(Math.ceil(((e.clientY - r.top) / r.height) * R), 1, R);
    const a = nw === w && nh === h ? null : freeze();
    if (a) commit({ w: nw, h: nh }, a);
  }

  function onDown(e: PointerEvent<HTMLButtonElement>) {
    dragged.current = false;
    if (e.button !== 0 || !grid.current) return;
    /* a finger drags from the corner handle only; the rest of the block lets the page scroll */
    if (e.pointerType === "touch" && !(e.target as Element).closest(`.${P}-handle`)) return;
    const a = freeze();
    if (!a) return;
    const last = { ...a, w, h };
    grab.current = { x: e.clientX, y: e.clientY, ...a, cell: grid.current.getBoundingClientRect().width / C, moved: false, last };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus({ preventScroll: true });
    e.preventDefault();
    setDrag(last);
    setPress(true);
  }

  function onMove(e: PointerEvent<HTMLButtonElement>) {
    const g = grab.current;
    if (!g) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.moved && Math.hypot(dx, dy) < 3) return;
    if (!g.moved) { g.moved = true; dragged.current = true; setPress(false); }
    const lo = g.cell - 2 * INSET;
    const W = band(g.W + dx, lo, C * g.cell - 2 * INSET), H = band(g.H + dy, lo, R * g.cell - 2 * INSET);
    g.last = { W, H, w: clamp(Math.round((W + 2 * INSET) / g.cell), 1, C), h: clamp(Math.round((H + 2 * INSET) / g.cell), 1, R) };
    setDrag(g.last);
  }

  function onUp(cancel = false) {
    const g = grab.current;
    grab.current = null;
    if (!g) return;
    commit(cancel || !g.moved ? { w, h } : { w: g.last.w, h: g.last.h }, { W: g.last.W, H: g.last.H });
  }

  const vars: Vars = { "--cols": C, "--rows": R, "--w": w, "--h": h };

  return (
    <div className={P} style={vars}>
      <div className={`${P}-board`}>
        {drag && (
          <span className={`${P}-peek`} aria-hidden="true">
            {tw * th} {unit}
          </span>
        )}
        <div ref={grid} className={`${P}-grid`} onClick={onTap}>
          {Array.from({ length: C * R }, (_, i) => (
            <span key={i} className={cx(`${P}-cell`, i % C < tw && Math.floor(i / C) < th && `${P}-on`)} aria-hidden="true" />
          ))}
          <button
            ref={block}
            type="button"
            className={cx(`${P}-block`, drag && `${P}-held`, press && `${P}-press`)}
            style={drag ? { width: `${drag.W}px`, height: `${drag.H}px` } : undefined}
            aria-label={`${w} by ${h}, ${w * h} ${unit}`}
            aria-keyshortcuts="ArrowRight ArrowLeft ArrowDown ArrowUp Home"
            onKeyDown={onKey}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={() => onUp()}
            onPointerCancel={() => onUp(true)}
          >
            <span ref={face} className={`${P}-face`}>
              <span className={`${P}-aurora`} aria-hidden="true" />
              <span className={`${P}-value`} aria-hidden="true">
                <Roll value={tw * th} />
                <span className={`${P}-unit`}>{unit}</span>
              </span>
              <span className={`${P}-grip`} aria-hidden="true" />
            </span>
            <span className={`${P}-handle`} aria-hidden="true" />
          </button>
        </div>
      </div>
      <span className={`${P}-sr`} aria-live="polite">{say}</span>
    </div>
  );
}
