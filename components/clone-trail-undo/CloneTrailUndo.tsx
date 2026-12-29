// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./CloneTrailUndo.css";
import "../../tokens.css";

const p = "maito-clone-trail-undo-";
const CAP = 13;
const A = 13, W = (Math.sqrt(3) / 2) * A, H = A / 2;
const pts = (arr: number[][]) => arr.map((q) => q.map((v) => +v.toFixed(2)).join(",")).join(" ");
const LEFT = pts([[-W, -A], [0, -A + H], [0, H], [-W, 0]]);
const RIGHT = pts([[0, -A + H], [W, -A], [W, 0], [0, H]]);
const TOP = pts([[0, -A - H], [W, -A], [0, -A + H], [-W, -A]]);
const SPRING = "cubic-bezier(.34,1.56,.64,1)";
const OUT = "cubic-bezier(.22,1,.36,1)";

type Trail = { seed: number; len: number; cur: number; tick: number };
type Grab = { drag: boolean; touch: boolean; startX: number; off: number; slot: number; left: number; x: number; t: number; v: number };

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const init = (seed: number): Trail => ({ seed, len: seed + 1, cur: seed, tick: 0 });
const calm = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export type CloneTrailUndoProps = {
  /** Edits already in the history when it mounts. */
  steps?: number;
  /** Raise by one to record a new edit. */
  add?: number;
  className?: string;
};

export function CloneTrailUndo({ steps = 7, add = 0, className }: CloneTrailUndoProps) {
  const seed = clamp(Math.round(steps) || 1, 1, CAP - 1);
  const [st, setSt] = useState<Trail>(() => init(seed));
  const [drag, setDrag] = useState<number | null>(null);
  if (st.seed !== seed) setSt(init(seed));
  const stRef = useRef(st);
  stRef.current = st;
  const hopRef = useRef<HTMLSpanElement>(null);
  const grab = useRef<Grab | null>(null);
  const gid = useId().replace(/:/g, "");

  /* Plays keyframes on the present cube, starting from wherever it is now. */
  const play = (frames: Keyframe[], duration: number) => {
    const el = hopRef.current;
    if (!el || calm()) return;
    const from = getComputedStyle(el).transform;
    el.getAnimations().forEach((a) => a.cancel());
    el.animate([{ transform: from, easing: OUT }, ...frames, { transform: "none" }], { duration });
  };
  const land = () => play([{ transform: "scale(1.1,.88)", offset: 0.35, easing: SPRING }], 380);
  const nudge = (dir: number) => play([{ transform: `translateX(${dir * 5}px) scale(.96,1.03)`, offset: 0.3, easing: SPRING }], 420);

  useEffect(() => {
    if (!st.tick) return;
    play([
      { transform: "translateY(1px) scale(1.1,.84)", offset: 0.16, easing: OUT },
      { transform: "translateY(-9px) scale(.94,1.1)", offset: 0.5, easing: "ease-in" },
      { transform: "translateY(0) scale(1.08,.9)", offset: 0.78, easing: SPRING },
    ], 480);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st.tick]);

  const seen = useRef(add);
  useEffect(() => {
    if (add > seen.current) setSt((s) => {
      const len = Math.min(CAP, s.cur + 2);
      return { ...s, len, cur: len - 1, tick: s.tick + 1 };
    });
    seen.current = add;
  }, [add]);

  const go = (to: number) => {
    const s = stRef.current, j = clamp(to, 0, s.len - 1);
    if (j === s.cur) { nudge(to < s.cur ? -1 : 1); return; }
    setSt({ ...s, cur: j, tick: s.tick + 1 });
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const r = e.currentTarget.getBoundingClientRect(), slot = r.width / CAP, s = stRef.current;
    const onHead = Math.floor((e.clientX - r.left) / slot) === s.cur;
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = { drag: onHead, touch: e.pointerType !== "mouse", startX: e.clientX, off: e.clientX - s.cur * slot, slot, left: r.left, x: s.cur * slot, t: e.timeStamp, v: 0 };
    if (onHead) setDrag(s.cur * slot);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const g = grab.current;
    if (!g) return;
    if (!g.drag) {
      if (!g.touch || Math.abs(e.clientX - g.startX) < 6) return;
      g.drag = true; g.off = g.left + g.slot / 2; // the cube comes to the finger
    }
    const s = stRef.current, hi = (s.len - 1) * g.slot, raw = e.clientX - g.off;
    const x = raw < 0 ? raw * 0.3 : raw > hi ? hi + (raw - hi) * 0.3 : raw;
    const dt = Math.max(1, e.timeStamp - g.t);
    g.v = g.v * 0.5 + ((x - g.x) / dt) * 0.5; g.x = x; g.t = e.timeStamp;
    setDrag(x);
    const near = clamp(Math.round(x / g.slot), 0, s.len - 1);
    if (near !== s.cur) setSt({ ...s, cur: near });
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const g = grab.current;
    if (!g) return;
    grab.current = null;
    const s = stRef.current;
    if (!g.drag) {
      if (e.type === "pointerup" && Math.abs(e.clientX - g.startX) < 5) go(Math.min(s.len - 1, Math.floor((e.clientX - g.left) / g.slot)));
      return;
    }
    const to = clamp(Math.round((g.x + g.v * 140) / g.slot), 0, s.len - 1);
    if (to !== s.cur) setSt({ ...s, cur: to });
    setDrag(null);
    land();
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const c = stRef.current.cur;
    const map: Record<string, number> = { ArrowLeft: c - 1, ArrowDown: c - 1, ArrowRight: c + 1, ArrowUp: c + 1, Home: 0, End: CAP };
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") { e.preventDefault(); go(e.shiftKey ? c + 1 : c - 1); }
    else if (e.key in map) { e.preventDefault(); go(map[e.key]); }
  };

  const { len, cur } = st;
  const text = `Step ${cur} of ${len - 1}`;
  return (
    <div className={`${p}root${className ? ` ${className}` : ""}`}>
      <div
        className={`${p}track`} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        role="slider" tabIndex={0} aria-label="History position" aria-orientation="horizontal"
        aria-valuemin={0} aria-valuemax={len - 1} aria-valuenow={cur} aria-valuetext={text}
        onKeyDown={onKey}
      >
        {Array.from({ length: CAP }, (_, i) => {
          const d = Math.abs(i - cur), on = i < len && i !== cur;
          const style = { "--s": on ? 1 - (0.5 * Math.min(d, 7)) / 7 : 0, "--o": on ? (i < cur ? 1 - 0.09 * Math.min(d, 7) : 0.55) : 0, "--d": `${Math.min(d, 6) * 30}ms` } as CSSProperties;
          return (
            <span key={i} className={`${p}slot${i > cur ? ` ${p}future` : ""}`} style={style}>
              <svg className={`${p}cube`} viewBox="-14 -22 28 32" aria-hidden="true">
                <polygon className={`${p}face-l`} points={LEFT} />
                <polygon className={`${p}face-r`} points={RIGHT} />
                <polygon className={`${p}face-t`} points={TOP} />
              </svg>
            </span>
          );
        })}
        <div
          className={`${p}head${drag !== null ? ` ${p}drag` : ""}`}
          style={{ transform: drag !== null ? `translateX(${drag.toFixed(1)}px)` : `translateX(${cur * 100}%)` }}
        >
          <span className={`${p}hop`} ref={hopRef}>
            <svg className={`${p}cube ${p}now`} viewBox="-14 -22 28 32" aria-hidden="true">
              <defs>
                <linearGradient id={`${gid}t`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" className={`${p}g0`} /><stop offset="1" className={`${p}g1`} /></linearGradient>
                <linearGradient id={`${gid}l`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" className={`${p}g1`} /><stop offset="1" className={`${p}g2`} /></linearGradient>
                <linearGradient id={`${gid}r`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" className={`${p}g2`} /><stop offset="1" className={`${p}g3`} /></linearGradient>
              </defs>
              <polygon points={LEFT} fill={`url(#${gid}l)`} />
              <polygon points={RIGHT} fill={`url(#${gid}r)`} />
              <polygon points={TOP} fill={`url(#${gid}t)`} />
            </svg>
          </span>
        </div>
      </div>
      <p className={`${p}sr`} aria-live="polite">{text}</p>
    </div>
  );
}
