// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import "./LandmarkGoal.css";
import "../../tokens.css";

const P = "maito-landmark-goal";

export type LandmarkGoalShape = "tower" | "peak" | "home";

export type LandmarkGoalProps = {
  /** The landmark that sharpens out of the haze as the goal fills. */
  landmark?: LandmarkGoalShape;
  /** Target amount. */
  goal?: number;
  /** How many contributions from `amounts` have been made. */
  count?: number;
  /** Contribution amounts, in order. The sum is capped at the goal. */
  amounts?: number[];
  /** Currency symbol before amounts. */
  currency?: string;
  ariaLabel?: string;
  className?: string;
};

/* landmarks drawn in a 100 × 160 box, base at y = 160 */
const LANDMARKS: Record<LandmarkGoalShape, { name: string; d: string }> = {
  tower: {
    name: "Trip goal",
    d: "M50,0 L52,16 L55,44 L60,72 L63,84 L69,84 L69,89 L65,89 L71,110 L81,138 L92,160 L74,160 C70,147 61,138 50,138 C39,138 30,147 26,160 L8,160 L19,138 L29,110 L35,89 L31,89 L31,84 L37,84 L40,72 L45,44 L48,16 Z",
  },
  peak: {
    name: "Summit goal",
    d: "M-6,160 L18,104 L28,112 L52,34 L60,46 L66,40 L106,160 Z",
  },
  home: {
    name: "Home goal",
    d: "M6,160 L6,96 L50,56 L66,70 L66,60 L76,60 L76,79 L94,96 L94,160 Z",
  },
};

const DEFAULT_AMOUNTS = [2500, 1800, 3000, 1200, 2200, 900, 1600, 2400, 1500, 1300, 800, 1500, 1200, 800, 1500, 1200];
const VIEW = "-10 -6 120 170";
const SPRING = "cubic-bezier(.34,1.56,.64,1)";
const FEEDBACK = "cubic-bezier(.22,1,.36,1)";

export function LandmarkGoal({
  landmark = "tower",
  goal = 25000,
  count = 10,
  amounts = DEFAULT_AMOUNTS,
  currency = "$",
  ariaLabel = "",
  className = "",
}: LandmarkGoalProps) {
  const uid = "lg" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const L = LANDMARKS[landmark] ?? LANDMARKS.tower;
  const target = Math.max(1, goal);

  let total = 0;
  for (const a of amounts.slice(0, Math.max(0, Math.round(count)))) total = Math.min(target, total + Math.max(0, a));
  const p = total / target;
  const done = p >= 1;

  const money = (n: number) => currency + Math.round(n).toLocaleString("en-US");

  const [shown, setShown] = useState(total);
  const [peek, setPeek] = useState(false);
  const [live, setLive] = useState("");
  const pulseRef = useRef<HTMLDivElement>(null);
  const prev = useRef(total);
  const shownRef = useRef(total);
  const raf = useRef(0);

  useEffect(() => {
    const from = prev.current;
    if (from === total) return;
    prev.current = total;
    setLive(done ? `Goal reached, ${money(total)}` : `${money(total)} of ${money(target)}`);
    cancelAnimationFrame(raf.current);
    if (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shownRef.current = total;
      setShown(total);
      return;
    }

    /* the number rolls from wherever it is */
    const start = shownRef.current, t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 700);
      shownRef.current = start + (total - start) * (1 - Math.pow(1 - k, 4));
      setShown(shownRef.current);
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);

    /* signature: dip, spring up past rest, settle. Starts from the live transform. */
    const el = pulseRef.current;
    if (el?.animate) {
      const now = getComputedStyle(el).transform;
      el.getAnimations().forEach((a) => a.cancel());
      const up = total > from;
      const peak = done ? "translateY(-6px) scale(1.07)" : up ? "translateY(-3px) scale(1.035)" : "scale(1.01)";
      el.animate(
        [
          { transform: now === "none" ? "translateY(0) scale(1)" : now, easing: FEEDBACK },
          { transform: up ? "translateY(2px) scale(.96)" : "translateY(1px) scale(.98)", offset: 0.2, easing: SPRING },
          { transform: peak, offset: 0.62, easing: "ease-in-out" },
          { transform: "translateY(0) scale(1)" },
        ],
        { duration: done ? 900 : 760 },
      );
    }
  }, [total, target]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (!e.repeat) setPeek(true);
  };
  const release = () => setPeek(false);

  const shape = (cls: string, fill: string) => (
    <svg className={`${P}-shape ${P}-${cls}`} viewBox={VIEW} aria-hidden="true">
      <path d={L.d} fill={fill} />
    </svg>
  );

  return (
    <div
      className={`${P} ${className}`.trim()}
      data-done={done}
      data-peek={peek}
      tabIndex={0}
      role="meter"
      aria-label={ariaLabel || L.name}
      aria-valuemin={0}
      aria-valuemax={target}
      aria-valuenow={total}
      aria-valuetext={`${money(total)} of ${money(target)}`}
      style={{
        ["--lg-fog-o" as string]: Math.pow(1 - p, 1.4).toFixed(3),
        ["--lg-sharp-o" as string]: Math.pow(p, 1.3).toFixed(3),
        ["--lg-blur" as string]: `${((1 - p) * 7).toFixed(2)}px`,
      }}
      onKeyDown={onKey}
      onKeyUp={release}
      onBlur={release}
      onPointerDown={() => setPeek(true)}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
    >
      <div className={`${P}-lift`}>
        <div className={`${P}-pulse`} ref={pulseRef}>
          {shape("fog", "currentColor")}
          {shape("sharp", "currentColor")}
          <svg className={`${P}-shape ${P}-aurora`} viewBox={VIEW} aria-hidden="true">
            <defs>
              <linearGradient id={`${uid}a`} x1="0.2" y1="-0.12" x2="0.8" y2="1">
                <stop offset="0" className={`${P}-a0`} />
                <stop offset=".22" className={`${P}-a1`} />
                <stop offset=".62" className={`${P}-a2`} />
                <stop offset="1" className={`${P}-a3`} />
              </linearGradient>
            </defs>
            <path d={L.d} fill={`url(#${uid}a)`} />
          </svg>
        </div>
      </div>
      <div className={`${P}-read`} aria-hidden="true">
        <span className={`${P}-num`}>{money(shown)}</span>
        <span className={`${P}-of`}>of {money(target)}</span>
      </div>
      <span className={`${P}-sr`} aria-live="polite">{live}</span>
    </div>
  );
}
