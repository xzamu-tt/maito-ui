// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./StageCircuit.css";
import "../../tokens.css";

const P = "maito-stage-circuit-";

/* simulated data */
const FLOWS = {
  deploy: { title: "Deploy", stages: ["Code", "Tests", "Build", "Review", "Live"] },
  order: { title: "Order", stages: ["Paid", "Shipped", "Delivered"] },
} as const;

export interface StageCircuitProps {
  /** Which example pipeline to show. */
  flow?: "deploy" | "order";
  /** Stages already done; the next one is active. */
  stage?: number;
  /** Each change completes the active stage. */
  advance?: number;
}

export function StageCircuit({ flow = "deploy", stage = 2, advance = 0 }: StageCircuitProps) {
  const stages: readonly string[] = FLOWS[flow].stages;
  const max = stages.length;
  const clamp = (v: number, m: number) => Math.max(0, Math.min(m, Math.round(v)));
  const [value, setValue] = useState(clamp(stage, max));
  const shown = Math.min(value, max);
  const go = (v: number) => setValue(clamp(v, max));

  /* props drive the same actions */
  const seen = useRef({ flow, stage, advance });
  useEffect(() => {
    const s = seen.current;
    if (s.flow !== flow || s.stage !== stage) setValue(clamp(stage, FLOWS[flow].stages.length));
    else if (s.advance !== advance) setValue((v) => clamp(v + 1, FLOWS[flow].stages.length));
    seen.current = { flow, stage, advance };
  }, [flow, stage, advance]);

  const onKey = (e: KeyboardEvent) => {
    const d = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
    if (d) { e.preventDefault(); go(shown + d); }
    else if (e.key === "Home") { e.preventDefault(); go(0); }
    else if (e.key === "End") { e.preventDefault(); go(max); }
    else if (e.key === "Escape") (e.currentTarget as HTMLElement).blur();
  };

  const text = shown >= max ? "Complete" : stages[shown];

  return (
    <div className={P + "root"}>
      <div
        className={P + "net"}
        role="slider"
        tabIndex={0}
        aria-label={FLOWS[flow].title + " stage"}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={shown}
        aria-valuetext={text}
        onKeyDown={onKey}
      >
        {stages.map((name, i) => {
          const state = i < shown ? "done" : i === shown ? "active" : "wait";
          return [
            i > 0 && (
              <div key={"c" + i} className={P + "cable" + (i <= shown ? " " + P + "on" : "")} aria-hidden="true">
                <span className={P + "charge"} />
              </div>
            ),
            <div key={name} className={P + "node " + P + state} onClick={() => go(i === shown ? i + 1 : i)}>
              <span className={P + "dot"}>
                <span className={P + "ring"} aria-hidden="true" />
                <span className={P + "face"} aria-hidden="true" />
                <span className={P + "num"} aria-hidden="true">{i + 1}</span>
                <svg className={P + "check"} viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.5 5 9l4.5-6" /></svg>
              </span>
              <span className={P + "name"}>{name}</span>
            </div>,
          ];
        })}
      </div>
      <p className={P + "sr"} aria-live="polite">{text}</p>
    </div>
  );
}
