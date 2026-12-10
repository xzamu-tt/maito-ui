// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./HandshakeLoader.css";
import "../../tokens.css";

/* class names are prefixed so the stylesheet can be global */
const P = "maito-handshake-loader-";
const c = (names: string) => names.split(" ").map((n) => P + n).join(" ");

export type HandshakeOutcome = "waiting" | "accepted" | "rejected";

export interface HandshakeLoaderProps {
  /** Stage reached while waiting: 1 sent, 2 received, 3 replying. */
  stage?: number;
  /** How the wait ended. "accepted" completes the line, "rejected" breaks it. */
  outcome?: HandshakeOutcome;
  /** Number that, each time it increases, starts the wait again from the first stage. */
  restart?: number;
  /** Called when a stage dot is pressed. */
  onStageChange?: (stage: number) => void;
  className?: string;
  /** Names of the three stages, in order. */
  stages?: string[];
}

export const DEFAULT_STAGES = ["Sent", "Received", "Replying"];
const TRAVEL = 600; /* ms the line takes to reach its new length; matches the stylesheet */
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

interface State { stage: number; from: number; outcome: HandshakeOutcome }

export function HandshakeLoader({ stage = 2, outcome = "waiting", restart = 0, onStageChange, className, stages: STAGES = DEFAULT_STAGES }: HandshakeLoaderProps) {
  const stageProp = clamp(Math.round(stage) || 1, 1, 3);
  const [s, setS] = useState<State>(() => ({ stage: outcome === "accepted" ? 3 : stageProp, from: outcome === "accepted" ? 3 : stageProp, outcome }));
  const [live, setLive] = useState("");
  const dots = useRef<(HTMLButtonElement | null)[]>([]);

  /* every change starts from the stage on screen, so the dots can time their arrival */
  const go = (stageTo: number, outcomeTo: HandshakeOutcome, say = true) => {
    setS((p) => {
      const next = outcomeTo === "accepted" ? 3 : stageTo;
      return next === p.stage && outcomeTo === p.outcome ? p : { stage: next, from: p.stage, outcome: outcomeTo };
    });
    if (say) setLive(outcomeTo === "accepted" ? "Accepted" : outcomeTo === "rejected" ? "Declined" : STAGES[stageTo - 1]);
  };

  const seen = useRef({ stage: stageProp, outcome, restart });
  useEffect(() => {
    const p = seen.current;
    if (p.restart !== restart) go(1, "waiting");
    else if (p.stage !== stageProp || p.outcome !== outcome) go(stageProp, outcome);
    seen.current = { stage: stageProp, outcome, restart };
  }, [stageProp, outcome, restart]); // eslint-disable-line react-hooks/exhaustive-deps

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    dots.current[clamp(i + d, 0, 2)]?.focus();
  };

  const waiting = s.outcome === "waiting";
  const span = Math.max(1, s.stage - s.from);
  /* the segment that breaks on "rejected": the one after the current dot */
  const cut = Math.min(s.stage - 1, 1);

  return (
    <section
      className={c("hs") + (className ? " " + className : "")}
      data-outcome={s.outcome}
      role="group"
      aria-label="Request progress"
      style={{ "--hl-fill": (s.stage - 1) / 2, "--hl-cut": `${25 + cut * 50}%` } as CSSProperties}
    >
      <span className={c("track")} aria-hidden="true">
        <i className={c("fill")}><i className={c("aurora")} /></i>
        <i className={c("gap")} />
      </span>
      {STAGES.map((label, i) => {
        const on = i < s.stage;
        /* a dot lights when the line reaches it, a little early so its dip meets the line */
        const arrive = on && i >= s.from ? Math.max(0, (TRAVEL * (i - s.from + 1)) / span - 140) : 0;
        return (
          <button
            key={label}
            ref={(el) => { dots.current[i] = el; }}
            type="button"
            className={c("node") + (on ? " " + c("on") : "") + (waiting && i === s.stage - 1 ? " " + c("now") : "")}
            style={{ "--hl-d": `${Math.round(arrive)}ms` } as CSSProperties}
            aria-current={waiting && i === s.stage - 1 ? "step" : undefined}
            onClick={() => { go(i + 1, "waiting"); onStageChange?.(i + 1); }}
            onKeyDown={(e) => onKey(e, i)}
          >
            <span className={c("dot")} aria-hidden="true">
              <i className={c("halo")} />
              <i className={c("base")} />
              <i className={c("core")} />
              {i === 2 && (
                <i className={c("done")}>
                  <svg viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 5.2l1.7 1.7 3.4-3.6" /></svg>
                </i>
              )}
            </span>
            <span className={c("label")}>{label}</span>
          </button>
        );
      })}
      <p className={c("sr")} role="status" aria-live="polite">{live}</p>
    </section>
  );
}

export default HandshakeLoader;
