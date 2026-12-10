// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./StarRating.css";
import "../../tokens.css";

const P = "maito-star-rating-";
const N = 5;
const STAGGER = 35;
export const DEFAULT_WORDS = ["Not rated", "Poor", "Fair", "Good", "Very good", "Excellent"];

/* five-point star with rounded tips */
const STAR = (() => {
  const cx = 50, cy = 55, R = 46, r = 24, pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, d = i % 2 ? r : R;
    pts.push([cx + d * Math.cos(a), cy + d * Math.sin(a)]);
  }
  const k = 0.3, f = (n: number) => n.toFixed(1);
  return pts.map((p, i) => {
    const a = pts[(i + 9) % 10], b = pts[(i + 1) % 10];
    const p1 = [p[0] + (a[0] - p[0]) * k, p[1] + (a[1] - p[1]) * k];
    const p2 = [p[0] + (b[0] - p[0]) * k, p[1] + (b[1] - p[1]) * k];
    return `${i ? "L" : "M"}${f(p1[0])} ${f(p1[1])} Q${f(p[0])} ${f(p[1])} ${f(p2[0])} ${f(p2[1])}`;
  }).join(" ") + "Z";
})();

const clamp = (v: number) => Math.max(0, Math.min(N, Math.round(v)));

export type StarRatingProps = {
  /** Rating from 0 to 5. */
  value?: number;
  /** Large stars or a small row. */
  size?: "large" | "small";
  onChange?: (value: number) => void;
  /** Spoken word for each rating, 0 to 5. */
  words?: string[];
  className?: string;
};

export function StarRating({ value = 4, size = "large", onChange, words = DEFAULT_WORDS, className }: StarRatingProps) {
  const gid = useId();
  /* prev = the rating before the last change; it sets the direction of the stagger */
  const [state, setState] = useState(() => ({ val: clamp(value), prev: clamp(value), n: 0 }));
  const [preview, setPreview] = useState<number | null>(null);
  const hopRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const { val, prev, n } = state;

  useEffect(() => {
    const v = clamp(value);
    setState((s) => (s.val === v ? s : { val: v, prev: s.val, n: s.n + 1 }));
  }, [value]);

  /* signature: the star that lands dips, hops, overshoots and rests. It starts from the current transform. */
  useEffect(() => {
    if (!n || val <= prev) return;
    const el = hopRefs.current[val - 1];
    if (!el || typeof el.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const from = getComputedStyle(el).transform;
    el.getAnimations().forEach((a) => a.cancel());
    el.animate(
      [
        { transform: from === "none" ? "translateY(0) scale(1)" : from, easing: "cubic-bezier(.22,1,.36,1)" },
        { transform: "translateY(3px) scale(1.06,.86)", offset: 0.18, easing: "cubic-bezier(.34,1.56,.64,1)" },
        { transform: "translateY(-9px) scale(.96,1.1)", offset: 0.52, easing: "ease-in-out" },
        { transform: "translateY(1px) scale(1.03,.97)", offset: 0.78, easing: "ease-in-out" },
        { transform: "translateY(0) scale(1)" },
      ],
      { duration: 620, delay: (val - 1 - prev) * STAGGER, fill: "backwards" },
    );
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (next: number) => {
    const v = clamp(next);
    if (v === val) return;
    setState((s) => ({ val: v, prev: s.val, n: s.n + 1 }));
    onChange?.(v);
  };

  const starOf = (e: { target: EventTarget }) => {
    const s = (e.target as Element).closest<HTMLElement>("[data-v]");
    return s ? Number(s.dataset.v) : null;
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const next: Record<string, number> = { ArrowRight: val + 1, ArrowUp: val + 1, ArrowLeft: val - 1, ArrowDown: val - 1, Home: 0, End: N };
    if (e.key in next) { e.preventDefault(); set(next[e.key]); }
  };

  const up = val > prev;
  const cls = [`${P}root`, size === "small" ? `${P}small` : "", className].filter(Boolean).join(" ");

  return (
    <div
      className={cls}
      role="slider" tabIndex={0} aria-label="Rating"
      aria-valuemin={0} aria-valuemax={N} aria-valuenow={val} aria-valuetext={`${val} of ${N}, ${words[val]}`}
      onPointerMove={(e: PointerEvent<HTMLDivElement>) => { if (e.pointerType === "mouse") setPreview(starOf(e)); }}
      onPointerLeave={() => setPreview(null)}
      onClick={(e) => { const v = starOf(e); if (v === null) return; set(v === val ? v - 1 : v); setPreview(null); }}
      onKeyDown={onKey}
    >
      <svg className={`${P}defs`} width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={gid} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop className={`${P}stop-a`} offset="0" />
            <stop className={`${P}stop-b`} offset="0.28" />
            <stop className={`${P}stop-c`} offset="0.64" />
            <stop className={`${P}stop-d`} offset="1" />
          </linearGradient>
        </defs>
      </svg>
      {Array.from({ length: N }, (_, i) => {
        const on = i < val;
        const pre = preview !== null && i >= val && i < preview;
        const step = up ? i - prev : val <= i && i < prev ? prev - 1 - i : 0;
        return (
          <span key={i} data-v={i + 1}
            className={[`${P}star`, on ? `${P}on` : "", pre ? `${P}pre` : ""].filter(Boolean).join(" ")}
            style={{ "--sr-delay": `${Math.max(0, step) * STAGGER}ms` } as CSSProperties}>
            <span className={`${P}hop`} ref={(el) => { hopRefs.current[i] = el; }}>
              <svg className={`${P}glyph`} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
                <path className={`${P}empty`} d={STAR} />
                <path className={`${P}hint`} d={STAR} />
                <path className={`${P}fill`} d={STAR} fill={`url(#${gid})`} />
              </svg>
            </span>
          </span>
        );
      })}
      <span className={`${P}sr`} aria-live="polite">{`${val} of ${N}`}</span>
    </div>
  );
}
