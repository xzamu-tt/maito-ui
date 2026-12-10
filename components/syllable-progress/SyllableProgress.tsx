// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "./SyllableProgress.css";
import "../../tokens.css";

const p = "maito-syllable-progress-";

/** Two syllables before "ing", three step notes, and the failure note. */
export type SyllableTask = { syl: [string, string]; steps: [string, string, string]; fail: string };
type Task = SyllableTask;
export const TASKS: Record<string, Task> = {
  publish: { syl: ["pub", "lish"], steps: ["Checking links", "Optimizing images", "Going live"], fail: "Image too large" },
  upload: { syl: ["up", "load"], steps: ["Reading files", "Sending", "Verifying"], fail: "Connection lost" },
  deploy: { syl: ["de", "ploy"], steps: ["Building", "Running tests", "Shifting traffic"], fail: "Test failed" },
};
/* one syllable per step; the last one, "ing", becomes "ed" when the task ends */
const STEP_MS = [1400, 1900, 1300];
const STEPS = STEP_MS.length;
type Phase = "idle" | "running" | "failed" | "done";
type State = { phase: Phase; step: number };
const IDLE: State = { phase: "idle", step: 0 };

export type SyllableProgressProps = {
  /** Which simulated task to run. */
  task?: "publish" | "upload" | "deploy";
  /** Task texts by name; `task` picks one. */
  tasks?: Record<string, SyllableTask>;
  /** Raise by one to start the task. */
  run?: number;
  /** Raise by one to make the current step fail. */
  fail?: number;
  className?: string;
};

export function SyllableProgress({ task = "publish", run = 0, fail = 0, tasks = TASKS, className }: SyllableProgressProps) {
  const T = tasks[task] ?? Object.values(tasks)[0] ?? TASKS.publish;
  const [state, setState] = useState<State>(IDLE);
  const now = useRef<State>(IDLE);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const api = useRef({ start: (_failSoon?: boolean) => {}, fail: () => {} });

  const set = (s: State) => { now.current = s; setState(s); };
  const step = (k: number, failSoon: boolean) => {
    set({ phase: "running", step: k });
    timer.current = setTimeout(() => {
      if (failSoon) set({ phase: "failed", step: k });
      else if (k === STEPS - 1) set({ phase: "done", step: STEPS });
      else step(k + 1, false);
    }, STEP_MS[k] * (failSoon ? 0.55 : 1));
  };
  api.current.start = (failSoon = false) => {
    if (now.current.phase === "running") return;
    clearTimeout(timer.current);
    if (now.current.phase === "idle") { step(0, failSoon); return; }
    /* empty the word first, then pour again from the first syllable */
    set(IDLE);
    timer.current = setTimeout(() => step(0, failSoon), 300);
  };
  api.current.fail = () => {
    if (now.current.phase !== "running") { api.current.start(true); return; }
    clearTimeout(timer.current);
    set({ phase: "failed", step: now.current.step });
  };

  useEffect(() => {
    clearTimeout(timer.current);
    now.current = IDLE;
    setState(IDLE);
    return () => clearTimeout(timer.current);
  }, [task]);
  const seenR = useRef(run), seenF = useRef(fail);
  useEffect(() => { if (run > seenR.current) api.current.start(); seenR.current = run; }, [run]);
  useEffect(() => { if (fail > seenF.current) api.current.fail(); seenF.current = fail; }, [fail]);

  const { phase, step: at } = state;
  const word = T.syl.join("");
  const sylState = (k: number) =>
    phase === "done" || k < at ? "done" : k !== at || phase === "idle" ? "todo" : phase === "running" ? "now" : "fail";
  const syllable = (text: string, k: number) => (
    <span key={k} className={`${p}syl`} data-state={sylState(k)} style={{ "--sp-dur": `${STEP_MS[k]}ms` } as CSSProperties}>
      <span className={`${p}ghost`}>{text}</span>
      <span className={`${p}clip`}><span className={`${p}ink`}>{text}</span></span>
    </span>
  );
  const valueText = phase === "done" ? `${word}ed, complete`
    : phase === "failed" ? `Stopped at step ${at + 1}: ${T.fail}`
    : phase === "idle" ? "Not started" : `Step ${at + 1} of ${STEPS}: ${T.steps[at]}`;
  const live = phase === "done" ? `${word}ed` : phase === "failed" ? `Stopped. ${T.fail}` : phase === "running" ? T.steps[at] : "";

  return (
    <div className={`${p}root${className ? ` ${className}` : ""}`} data-phase={phase}>
      <button type="button" className={`${p}button`} aria-label={`Run ${word}ing`} onClick={() => api.current.start()}>
        <span className={`${p}word`} aria-hidden="true">
          {syllable(T.syl[0], 0)}
          {syllable(T.syl[1], 1)}
          <span className={`${p}tail`}>
            {syllable("ing", 2)}
            <span className={`${p}past`}>ed</span>
          </span>
        </span>
      </button>
      <span className={`${p}sr`} role="progressbar" aria-label="Task progress" aria-valuemin={0} aria-valuemax={STEPS} aria-valuenow={Math.min(at, STEPS)} aria-valuetext={valueText} />
      <p className={`${p}sr`} aria-live="polite">{live}</p>
    </div>
  );
}
