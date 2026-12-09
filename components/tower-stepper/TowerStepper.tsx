// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./TowerStepper.css";
import "../../tokens.css";

type Vars = CSSProperties & Record<`--${string}`, string>;

export interface TowerStepperProps {
  /** number of floors */
  steps?: number;
  /** current step, 1-based; floors up to it are built */
  step?: number;
  /** comma-separated step names */
  labels?: string;
  /** each increase completes the current step */
  advance?: number;
  onStepChange?: (step: number) => void;
}

const TAPER = 0.9;
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

export function TowerStepper({
  steps: rawSteps = 5,
  step: rawStep = 3,
  labels = "Account, Details, Shipping, Payment, Review, Confirm, Receipt",
  advance = 0,
  onStepChange,
}: TowerStepperProps) {
  const steps = Math.max(2, Math.min(9, Math.round(rawSteps)));
  const start = Math.max(1, Math.min(steps, Math.round(rawStep)));
  const names = labels.split(",").map(t => t.trim()).filter(Boolean);
  const name = (i: number) => names[i] ?? `Step ${i + 1}`;

  const [cur, setCur] = useState(start);
  const [built, setBuilt] = useState(start);
  const [done, setDone] = useState(false);
  // floors laid by "advance"; they keep the class so a landing is never cut short
  const [laid, setLaid] = useState<number[]>([]);
  const [nudge, setNudge] = useState({ i: -1, k: 0 });
  const [say, setSay] = useState("");

  const go = (s: number) => {
    setCur(s);
    if (s > built) { setBuilt(s); setLaid(l => [...l, s - 1]); }
    setSay(`Step ${s} of ${steps}, ${name(s - 1)}`);
    onStepChange?.(s);
  };

  const [prev, setPrev] = useState({ steps, start });
  if (prev.steps !== steps || prev.start !== start) {
    setPrev({ steps, start });
    setCur(start); setBuilt(start); setDone(false); setLaid([]);
  }

  const seen = useRef(advance);
  useEffect(() => {
    if (advance <= seen.current) { seen.current = advance; return; }
    seen.current = advance;
    if (done) return;
    if (cur < steps) go(cur + 1);
    else { setDone(true); setSay(`All ${steps} steps done`); }
  }, [advance]);

  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const pick = (s: number, focus = false) => {
    if (s < 1 || s > built) return;
    if (s !== cur) go(s);
    if (focus) btns.current[s - 1]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const to = ({ ArrowUp: cur + 1, ArrowRight: cur + 1, ArrowDown: cur - 1, ArrowLeft: cur - 1, Home: 1, End: built } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(Math.max(1, Math.min(built, to)), true);
  };

  return (
    <div className="maito-tower-stepper">
      <ol className="maito-tower-stepper-list" aria-label="Steps" onKeyDown={onKey}>
        {Array.from({ length: steps }, (_, i) => {
          const off = i >= built;
          const now = i === cur - 1;
          const lit = done || now;
          const state = done || i < cur - 1 ? "done" : now ? "current" : "not started";
          return (
            <li
              key={i}
              className={cx(
                "maito-tower-stepper-row",
                lit && "maito-tower-stepper-lit",
                laid.includes(i) && "maito-tower-stepper-land",
              )}
              style={{ "--tws-w": `${(100 * TAPER ** i).toFixed(1)}%`, "--tws-d": `${done ? i * 40 : 0}ms` } as Vars}
            >
              <button
                ref={el => { btns.current[i] = el; }}
                type="button"
                className={cx(
                  "maito-tower-stepper-btn",
                  off && "maito-tower-stepper-off",
                  nudge.i === i && (nudge.k % 2 ? "maito-tower-stepper-nudge-a" : "maito-tower-stepper-nudge-b"),
                )}
                tabIndex={now ? 0 : -1}
                aria-current={now ? "step" : undefined}
                aria-disabled={off || undefined}
                aria-label={`${name(i)}, ${state}`}
                onClick={() => (off ? setNudge(n => ({ i, k: n.k + 1 })) : pick(i + 1))}
              >
                <span className="maito-tower-stepper-name">{name(i)}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <span className="maito-tower-stepper-sr" aria-live="polite">{say}</span>
    </div>
  );
}
