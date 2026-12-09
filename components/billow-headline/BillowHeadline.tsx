// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./BillowHeadline.css";
import "../../tokens.css";

const p = "maito-billow-headline";
const FONT = "Inter";
const VW = 360;
const VH = 340;
const W = { x: 30, y: 27, w: 300, h: 286 };
const POINTS = `${W.x},${W.y + W.h * 0.31} ${W.x + W.w},${W.y} ${W.x + W.w * 0.68},${W.y + W.h * 0.76} ${W.x},${W.y + W.h}`;
const AURORA = ["bg", "haze", "orchid", "indigo"];

export type BillowHeadlineProps = {
  words?: string[];
  index?: number;
  as?: "h1" | "h2";
  onIndexChange?: (index: number) => void;
  className?: string;
};

let ruler: CanvasRenderingContext2D | null = null;
function measure(word: string, ready: number) {
  if (!ready) return word.length * 60;
  ruler ??= document.createElement("canvas").getContext("2d");
  if (!ruler) return word.length * 60;
  ruler.font = `600 100px ${FONT}, system-ui, sans-serif`;
  return ruler.measureText(word).width - 2 * Math.max(0, word.length - 1);
}

function fit(word: string, ready: number): CSSProperties {
  const size = Math.min(W.h * 0.56, (W.w * 0.55 * 100) / Math.max(1, measure(word, ready)));
  return { fontSize: size, letterSpacing: size * -0.02 };
}

export function BillowHeadline({
  words = ["79", "2027", "New", "Hello"],
  index = 0,
  as: Heading = "h2",
  onIndexChange,
  className,
}: BillowHeadlineProps) {
  const n = Math.max(1, words.length);
  const wrap = (i: number) => ((i % n) + n) % n;
  const [i, setI] = useState(wrap(index));
  const [gen, setGen] = useState(0);
  const [ready, setReady] = useState(0);
  const glow = useRef<SVGPolygonElement>(null);
  const first = useRef(true);

  useEffect(() => setI(wrap(index)), [index, n]);

  useEffect(() => {
    let live = true;
    setReady(1);
    document.fonts?.load(`600 100px ${FONT}`).then(() => live && setReady(2));
    return () => void (live = false);
  }, []);

  // Aurora flash behind the cut letters: starts from wherever the last flash is.
  useEffect(() => {
    if (first.current) return void (first.current = false);
    const el = glow.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const from = getComputedStyle(el).opacity;
    el.getAnimations().forEach((a) => a.cancel());
    el.animate(
      [
        { opacity: from, easing: "cubic-bezier(.22,1,.36,1)" },
        { opacity: 1, offset: 0.18, easing: "ease-in-out" },
        { opacity: 0 },
      ],
      { duration: 900 },
    );
  }, [i]);

  const step = (d: number) => {
    const next = wrap(i + d);
    setI(next);
    setGen((g) => g + 1);
    onIndexChange?.(next);
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") step(1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") step(-1);
    else return;
    e.preventDefault();
  };

  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const cut = `${p}-cut${uid}`;
  const aurora = `${p}-aurora${uid}`;
  const word = words[i] ?? "";

  return (
    <div className={[p, className].filter(Boolean).join(" ")}>
      <Heading className={`${p}-sr`}>{word}</Heading>
      <button type="button" className={`${p}-button`} aria-label="Next word" onClick={() => step(1)} onKeyDown={onKey}>
        <svg className={`${p}-svg`} viewBox={`0 0 ${VW} ${VH}`} aria-hidden="true">
          <defs>
            <linearGradient id={aurora} x1="0" y1="1" x2="1" y2="0">
              {AURORA.map((c, k) => (
                <stop key={c} offset={k / 3} style={{ stopColor: `var(--bh-${c})` }} />
              ))}
            </linearGradient>
            <mask id={cut} maskUnits="userSpaceOnUse" x="0" y="0" width={VW} height={VH}>
              <rect width={VW} height={VH} fill="white" />
              {words.map((w, k) => {
                const d = wrap(k - i);
                return (
                  <text
                    key={k}
                    className={`${p}-word`}
                    data-at={d === 0 ? "now" : d <= n / 2 ? "next" : "prev"}
                    x={W.x + W.w * 0.08}
                    y={W.y + W.h * 0.79}
                    fill="black"
                    style={fit(w, ready)}
                  >
                    {w}
                  </text>
                );
              })}
            </mask>
          </defs>
          <g className={`${p}-wedge`}>
            <polygon className={`${p}-ring`} points={POINTS} />
            <polygon className={`${p}-back`} points={POINTS} />
            <polygon ref={glow} className={`${p}-glow`} points={POINTS} fill={`url(#${aurora})`} />
            <polygon className={`${p}-face`} points={POINTS} mask={`url(#${cut})`} />
          </g>
        </svg>
      </button>
      <span className={`${p}-sr`} aria-live="polite">{gen > 0 ? word : ""}</span>
    </div>
  );
}

export default BillowHeadline;
