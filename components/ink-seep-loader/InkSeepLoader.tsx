// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./InkSeepLoader.css";
import "../../tokens.css";

const P = "maito-ink-seep-loader-";

export type InkSeepStatus = "run" | "done" | "fail";
export type InkSeepSize = "inline" | "card" | "large";

export type InkSeepLoaderProps = {
  /** Small, medium or large. */
  size?: InkSeepSize;
  /** Index of the current step, starting at 0. */
  step?: number;
  /** Running, finished or failed. */
  status?: InkSeepStatus;
  /** One short verb per step, read out to screen readers. */
  steps?: string[];
  /** Read out when the job fails. */
  error?: string;
  className?: string;
};

type Phase = "open" | "brace" | "merged";

export const DEFAULT_STEPS = ["Reading", "Sorting", "Matching", "Drafting", "Checking"];
const ALL = (v: boolean) => Array<boolean>(9).fill(v);

/* ink spreads from a seed drop to its neighbours; runs only inside an effect */
function spreadOrder() {
  const seed = Math.floor(Math.random() * 9), level: number[] = Array(9).fill(-1), queue = [seed];
  level[seed] = 0;
  while (queue.length) {
    const i = queue.shift() as number, c = i % 3, r = Math.floor(i / 3);
    [[c - 1, r], [c + 1, r], [c, r - 1], [c, r + 1]].forEach(([x, y]) => {
      if (x < 0 || x > 2 || y < 0 || y > 2) return;
      const j = y * 3 + x;
      if (level[j] < 0) { level[j] = level[i] + 1; queue.push(j); }
    });
  }
  return level;
}

export function InkSeepLoader({
  size = "card",
  step = 2,
  status = "run",
  steps = DEFAULT_STEPS,
  error = "The job failed",
  className,
}: InkSeepLoaderProps) {
  const cur = Math.max(0, Math.min(steps.length - 1, Math.round(step)));
  const ended = status !== "run";
  const [wet, setWet] = useState<boolean[]>(() => ALL(ended));
  const [set, setSet] = useState<boolean[]>(() => ALL(ended));
  const [phase, setPhase] = useState<Phase>(ended ? "merged" : "open");
  const [pulse, setPulse] = useState(0);
  const first = useRef(true);

  /* each step seeps in once and holds; the end braces, then pulls the drops into the seal */
  useEffect(() => {
    const isFirst = first.current;
    first.current = false;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (ended) {
      setWet(ALL(true));
      setSet(ALL(true));
      if (isFirst || still) setPhase("merged");
      else {
        setPhase("brace");
        timers.push(setTimeout(() => { setPhase("merged"); setPulse((n) => n + 1); }, 150));
      }
    } else if (still) {
      setPhase("open");
      setWet(ALL(true));
      setSet(ALL(true));
    } else {
      setPhase("open");
      setWet(ALL(false));
      setSet(ALL(false));
      spreadOrder().forEach((lv, i) => {
        const t = 140 + lv * 200 + i * 30;
        timers.push(setTimeout(() => setWet((w) => w.map((v, k) => (k === i ? true : v))), t));
        timers.push(setTimeout(() => setSet((w) => w.map((v, k) => (k === i ? true : v))), t + 420));
      });
    }
    return () => timers.forEach(clearTimeout);
  }, [cur, status]); // eslint-disable-line react-hooks/exhaustive-deps

  const verb = status === "done" ? "Done" : status === "fail" ? "Failed" : steps[cur];

  return (
    <div className={[`${P}root`, `${P}${size}`, className].filter(Boolean).join(" ")}
      data-status={status} aria-busy={status === "run"}>
      <div className={`${P}grid ${P}${phase}`} aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className={[`${P}drop`, wet[i] ? `${P}wet` : "", set[i] ? `${P}set` : ""].filter(Boolean).join(" ")}
            style={{ "--isl-mx": 1 - (i % 3), "--isl-my": 1 - Math.floor(i / 3) } as CSSProperties}>
            <i className={`${P}f`} /><i className={`${P}s`} />
          </span>
        ))}
      </div>
      <span key={pulse} className={`${P}ring${pulse ? ` ${P}pulse` : ""}`} aria-hidden="true" />
      <span className={`${P}seal${phase === "merged" ? ` ${P}on` : ""}`} aria-hidden="true">
        <svg className={`${P}glyph`} viewBox="0 0 40 40">
          {status === "fail" ? <path d="M13 27L27 13" /> : <path d="M12 20.5l5.5 5.5L28 14" />}
        </svg>
      </span>
      <span className={`${P}sr`} role="status" aria-live="polite">{status === "fail" ? error : verb}</span>
    </div>
  );
}
