// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./ExhaleProgress.css";
import "../../tokens.css";

const p = "maito-exhale-progress";
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const clampTotal = (n: number) => Math.max(4, Math.min(24, Math.round(n)));
const clampDone = (d: number, n: number) => Math.max(0, Math.min(n, Math.round(d)));

export type ExhaleProgressProps = {
  /** Completed steps. */
  done?: number;
  /** Total steps, 4 to 24. */
  total?: number;
  /** One or two words beside the number. */
  label?: string;
  className?: string;
};

type Move = { from: number; to: number; quick: boolean };

export function ExhaleProgress({ done = 18, total = 24, label = "Lessons", className }: ExhaleProgressProps) {
  const N = clampTotal(total);
  const seed = clampDone(done, N);
  const [move, setMove] = useState<Move>({ from: seed, to: seed, quick: true });
  const [seen, setSeen] = useState(seed);
  const [say, setSay] = useState("");
  const trackRef = useRef<HTMLDivElement>(null);
  const press = useRef<{ x: number; y: number; on: boolean } | null>(null);

  /* a new prop value moves the bar from where it is now */
  if (seen !== seed) {
    setSeen(seed);
    if (seed !== move.to) setMove({ from: move.to, to: seed, quick: false });
  }
  const D = Math.min(move.to, N);
  const from = Math.min(move.from, N);
  const go = (to: number, quick: boolean) => setMove(m => (m.to === to ? m : { from: m.to, to, quick }));

  /* the inhale: the track draws in a little before the new steps are let out */
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setSay(D === N ? `All ${N} complete` : `${D} of ${N}`);
    const el = trackRef.current;
    if (!el || move.quick || D <= from || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate(
      [
        { transform: "scaleX(1)", easing: "cubic-bezier(.22,1,.36,1)" },
        { transform: "scaleX(.975)", offset: 0.24, easing: "cubic-bezier(.34,1.56,.64,1)" },
        { transform: "scaleX(1)" },
      ],
      { duration: 520 },
    );
  }, [D, N, from, move.quick]);

  const fromPointer = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    go(clampDone(Math.ceil(((e.clientX - r.left) / r.width) * N), N), true);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    let to = D;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") to = D + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") to = D - 1;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = N;
    else return;
    e.preventDefault();
    go(clampDone(to, N), false);
  };

  /* steps leave one after another; a long run is squeezed so it never drags */
  const span = Math.abs(D - from);
  const gap = Math.min(30, 360 / Math.max(1, span));
  const lead = move.quick ? 0 : 90;
  const delay = (k: number) => {
    if (D > from) return k >= from ? lead + (k - from) * gap : D === N ? lead + k * 25 : 0;
    return k >= D && k < from ? (from - 1 - k) * gap : 0;
  };

  const places = String(N).length;
  const shown = String(D).padStart(places, "0");

  return (
    <div className={className ? `${p} ${className}` : p}>
      <div className={`${p}-head`} aria-hidden="true">
        <span className={`${p}-label`}>{label}</span>
        <span className={`${p}-num`}>
          <span className={`${p}-n`}>
            {shown.split("").map((c, i) => (
              <span key={i} className={i < places - String(D).length ? `${p}-digit ${p}-blank` : `${p}-digit`}>
                <span className={`${p}-roll`} style={{ transform: `translateY(${-Number(c) * 10}%)` }}>
                  {DIGITS.map(d => <span key={d}>{d}</span>)}
                </span>
              </span>
            ))}
          </span>
          <span className={`${p}-of`}>/ {N}</span>
        </span>
      </div>
      <div
        ref={trackRef}
        className={`${p}-track`}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={N}
        aria-valuenow={D}
        aria-valuetext={`${D} of ${N}`}
        onKeyDown={onKey}
        onPointerDown={e => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const mouse = e.pointerType === "mouse";
          press.current = { x: e.clientX, y: e.clientY, on: mouse };
          if (mouse) fromPointer(e);
        }}
        onPointerMove={e => {
          const s = press.current;
          if (!s) return;
          if (!s.on) {
            /* a finger commits only once it moves sideways, so scrolling past never changes the count */
            const dx = Math.abs(e.clientX - s.x);
            if (dx < 6 || dx < Math.abs(e.clientY - s.y)) return;
            s.on = true;
          }
          fromPointer(e);
        }}
        onPointerUp={e => {
          const s = press.current;
          press.current = null;
          if (s && !s.on && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 10) fromPointer(e);
        }}
        onPointerCancel={() => { press.current = null; }}
      >
        {Array.from({ length: N }, (_, k) => (
          <span
            key={k}
            className={`${p}-step`}
            data-on={k < D ? "" : undefined}
            data-lit={k < D && (k === D - 1 || D === N) ? "" : undefined}
            style={{ "--ep-d": `${Math.round(delay(k))}ms` } as CSSProperties}
          >
            <span className={`${p}-fill`} />
            <span className={`${p}-aura`} />
          </span>
        ))}
      </div>
      <p className={`${p}-sr`} aria-live="polite">{say}</p>
    </div>
  );
}
