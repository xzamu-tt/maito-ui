// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./BurstCheck.css";
import "../../tokens.css";

const s = {
  root: "maito-burst-check",
  done: "maito-burst-check-done",
  box: "maito-burst-check-box",
  fill: "maito-burst-check-fill",
  wipe: "maito-burst-check-wipe",
  ring: "maito-burst-check-ring",
  burst: "maito-burst-check-burst",
  p: "maito-burst-check-p",
  label: "maito-burst-check-label",
  sr: "maito-burst-check-sr",
};

export type BurstCheckShape = "square" | "round";

export interface BurstCheckProps {
  /** Shape of the check box. */
  shape?: BurstCheckShape;
  /** Text next to the box. */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

const SPARKS = 9;
const RADIUS = 30;
const feedback = "cubic-bezier(.22,1,.36,1)";

export function BurstCheck({ shape = "square", label = "Ship it", className, style }: BurstCheckProps) {
  const [on, setOn] = useState(false);
  const [announce, setAnnounce] = useState("");
  const burstRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);

  const reducedRef = useRef(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { reducedRef.current = mq.matches; };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  /* follow-through: a ring leaves the box and a ring of sparks flies out, then everything is removed */
  const burst = () => {
    const layer = burstRef.current;
    if (!layer || reducedRef.current) return;
    ringRef.current?.animate(
      [
        { transform: "scale(.7)", opacity: 0.9 },
        { transform: "scale(2.1)", opacity: 0 },
      ],
      { duration: 520, delay: 60, easing: feedback },
    );
    const offset = Math.random() * Math.PI * 2;
    for (let k = 0; k < SPARKS; k++) {
      const p = document.createElement("span");
      p.className = s.p;
      p.dataset.kind = String(k % 3);
      const a = offset + (k / SPARKS) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const d = RADIUS * (0.7 + Math.random() * 0.3);
      const x = Math.cos(a) * d, y = Math.sin(a) * d;
      const rot = (a * 180) / Math.PI + 90;
      layer.append(p);
      p.animate(
        [
          { transform: `translate(0,0) rotate(${rot}deg) scale(.3)`, opacity: 0 },
          { transform: `translate(${x * 0.6}px,${y * 0.6}px) rotate(${rot}deg) scale(1)`, opacity: 1, offset: 0.3 },
          { transform: `translate(${x}px,${y}px) rotate(${rot}deg) scale(.4)`, opacity: 0 },
        ],
        { duration: 520 + Math.random() * 160, delay: 60 + k * 6, easing: feedback, fill: "backwards" },
      ).finished.then(() => p.remove(), () => p.remove());
    }
  };

  const toggle = () => {
    const next = !on;
    setOn(next);
    setAnnounce(next ? "Checked" : "Unchecked");
    if (next) burst();
  };

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      className={[s.root, on ? s.done : "", className].filter(Boolean).join(" ")}
      data-shape={shape}
      style={style}
      onClick={toggle}
    >
      <span className={s.box} aria-hidden="true">
        <span className={s.fill} />
        <span className={s.wipe}>
          <span>
            <svg viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 11.5l3.4 3.4L16.2 7.6" />
            </svg>
          </span>
        </span>
        <span className={s.ring} ref={ringRef} />
        <span className={s.burst} ref={burstRef} />
      </span>
      <span className={s.label}>{label}</span>
      <span className={s.sr} aria-live="polite">{announce}</span>
    </button>
  );
}

export default BurstCheck;
