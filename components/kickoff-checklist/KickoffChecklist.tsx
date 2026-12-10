// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import "./KickoffChecklist.css";
import "../../tokens.css";

const P = "maito-kickoff-checklist-";

/* simulated data */
export const DEFAULT_STEPS = ["Create profile", "Connect calendar", "Invite team", "First project", "Turn on alerts"];

export interface KickoffChecklistProps {
  /** Show every step or only the next one. */
  mode?: "list" | "next";
  /** Steps already done when it loads. */
  done?: number;
  /** Step names, in order. */
  steps?: string[];
}

export function KickoffChecklist({ mode = "list", done: doneProp = 2, steps: STEPS = DEFAULT_STEPS }: KickoffChecklistProps) {
  const TOTAL = STEPS.length;
  const init = (n: number) => STEPS.map((_, i) => i < Math.max(0, Math.min(TOTAL, Math.round(n))));
  const [checked, setChecked] = useState(() => init(doneProp));
  const [seen, setSeen] = useState(doneProp);
  if (seen !== doneProp) { setSeen(doneProp); setChecked(init(doneProp)); }
  const [rove, setRove] = useState(0);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const n = checked.filter(Boolean).length;
  const next = checked.indexOf(false);
  const compact = mode === "next";
  // In the next view the last step stays on screen once everything is ticked.
  const only = next < 0 ? TOTAL - 1 : next;
  const visible = STEPS.map((_, i) => i).filter((i) => !compact || i === only);
  const focusIdx = visible.includes(rove) ? rove : visible[0];

  const toggle = (i: number) => setChecked((c) => c.map((v, k) => (k === i ? !v : v)));
  const move = (i: number) => { setRove(i); rowRefs.current[i]?.focus(); };
  const onKey = (e: KeyboardEvent) => {
    const k = visible.indexOf(focusIdx);
    if (k < 0) return;
    const d = ({ ArrowDown: 1, ArrowUp: -1 } as Record<string, number>)[e.key];
    if (d) { e.preventDefault(); move(visible[(k + d + visible.length) % visible.length]); }
    else if (e.key === "Home") { e.preventDefault(); move(visible[0]); }
    else if (e.key === "End") { e.preventDefault(); move(visible[visible.length - 1]); }
  };

  return (
    <div className={P + "root" + (compact ? " " + P + "compact" : "")}>
      <ul className={P + "steps"} aria-label="Setup steps" onKeyDown={onKey}>
        {STEPS.map((text, i) => (
          <li key={i} className={P + "item"} hidden={!visible.includes(i)}>
            <button
              ref={(el) => { rowRefs.current[i] = el; }}
              type="button"
              className={P + "step"}
              role="checkbox"
              aria-checked={checked[i]}
              tabIndex={i === focusIdx ? 0 : -1}
              onClick={() => { setRove(i); toggle(i); }}
            >
              <span className={P + "circ"} aria-hidden="true">
                <span className={P + "fill"} />
                <svg className={P + "tick"} viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 5.2 4.2 7.4 8 2.8" /></svg>
              </span>
              <span className={P + "txt"}>{text}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className={P + "live"} aria-live="polite">{n === TOTAL ? "All set" : `${n} of ${TOTAL} done`}</p>
    </div>
  );
}
