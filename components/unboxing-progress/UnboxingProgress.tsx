// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import "./UnboxingProgress.css";
import "../../tokens.css";

const P = "maito-unboxing-progress-";

export type UnboxingProgressProps = {
  /** Small inline pill, a card, or a large hero. */
  size?: "inline" | "card" | "hero";
  /** Name of the job. */
  label?: string;
  /** Each increase starts the run again. */
  restart?: number;
  /** Each increase fails the current run. */
  fail?: number;
  /** Called when the third step ends. */
  onDone?: () => void;
  /** The three step names, each as [name, running form]. */
  steps?: UnboxingStep[];
  className?: string;
};

export type UnboxingStep = [name: string, running: string];
export const DEFAULT_STEPS: UnboxingStep[] = [["Upload", "Uploading"], ["Process", "Processing"], ["Finish", "Finishing"]];
/* same 15:23:11 rhythm, short enough that the mount run settles within 3 s */
const DURS = [0.9, 1.4, 0.7];

type Phase = "run" | "done" | "fail";
type Mode = "idle" | "rewind" | "run" | "drain";

export function UnboxingProgress({ size = "card", label = "Annual Report", restart = 0, fail = 0, onDone, steps: STEPS = DEFAULT_STEPS, className }: UnboxingProgressProps) {
  const tileRef = useRef<HTMLDivElement>(null);
  const fillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const retryRef = useRef<HTMLButtonElement>(null);
  const [phase, setPhase] = useState<Phase>("run");
  const [step, setStep] = useState(0);
  const [live, setLive] = useState("");
  const run = useRef({ vals: [0, 0, 0], step: 0, t0: 0, last: 0, raf: 0, mode: "idle" as Mode });
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const labelRef = useRef(label);
  labelRef.current = label;
  const stepsRef = useRef(STEPS);
  stepsRef.current = STEPS;

  const paint = () => {
    const v = run.current.vals;
    fillRefs.current.forEach((el, k) => {
      if (el) el.style.transform = `translateX(${((v[k] - 1) * 100).toFixed(2)}%)`;
    });
  };

  /* the confirmed moment: dip, lift, land, rest */
  const land = (animate: boolean) => {
    const r = run.current;
    r.mode = "idle";
    r.vals = [1, 1, 1];
    r.step = 3;
    paint();
    setPhase("done");
    setStep(3);
    setLive(`${labelRef.current} ready`);
    doneRef.current?.();
    if (!animate) return;
    tileRef.current?.animate(
      [
        { transform: "translateY(0) scale(1)", easing: "cubic-bezier(.22,1,.36,1)" },
        { transform: "translateY(1.5px) scale(.985)", offset: 0.18, easing: "cubic-bezier(.22,1,.36,1)" },
        { transform: "translateY(-7px) scale(1.02)", offset: 0.5, easing: "cubic-bezier(.5,0,.9,.5)" },
        { transform: "translateY(1.5px) scale(1.01,.98)", offset: 0.72, easing: "cubic-bezier(.34,1.56,.64,1)" },
        { transform: "translateY(0) scale(1)" },
      ],
      { duration: 760 },
    );
  };

  const tick = (now: number) => {
    const r = run.current;
    const dt = Math.min(0.05, (now - r.last) / 1000);
    r.last = now;
    if (r.mode === "rewind") {
      /* fills run back from where they are, then the run begins */
      r.vals = r.vals.map((v) => Math.max(0, v - (v * 10 + 0.4) * dt));
      if (r.vals.every((v) => v === 0)) {
        r.mode = "run";
        r.t0 = now;
      }
    } else if (r.mode === "run") {
      const k = r.step;
      const frac = Math.min(1, (now - r.t0) / 1000 / DURS[k]);
      r.vals[k] = frac;
      if (frac >= 1) {
        r.step++;
        if (r.step === 3) return land(true);
        r.t0 = now;
        setStep(r.step);
        setLive(`${stepsRef.current[k][0]} done`);
      }
    } else if (r.mode === "drain") {
      const k = r.step;
      r.vals[k] = Math.max(0, r.vals[k] - (r.vals[k] * 10 + 0.4) * dt);
      if (r.vals[k] === 0) {
        r.mode = "idle";
        paint();
        return;
      }
    } else return;
    paint();
    r.raf = requestAnimationFrame(tick);
  };

  const start = () => {
    const r = run.current;
    cancelAnimationFrame(r.raf);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return land(false);
    r.step = 0;
    r.mode = "rewind";
    r.last = performance.now();
    setPhase("run");
    setStep(0);
    r.raf = requestAnimationFrame(tick);
  };

  useEffect(() => {
    start();
    return () => cancelAnimationFrame(run.current.raf);
  }, [restart]);

  const firstFail = useRef(fail);
  useEffect(() => {
    if (fail === firstFail.current) return;
    firstFail.current = fail;
    const r = run.current;
    if (r.mode !== "run") return;
    r.mode = "drain";
    setPhase("fail");
    setLive("Failed. Press Enter to retry");
    const id = window.setTimeout(() => retryRef.current?.focus({ preventScroll: true }), 0);
    return () => window.clearTimeout(id);
  }, [fail]);

  const at = Math.min(step, 2);
  const stateWord = phase === "done" ? "Ready" : phase === "fail" ? "Failed. Retry" : STEPS[at][1];
  const valueText = phase === "done" ? "Done" : phase === "fail" ? `Failed at step ${at + 1} of 3` : `Step ${at + 1} of 3, ${STEPS[at][1].toLowerCase()}`;

  return (
    <div
      className={`${P}root ${P}${size} ${P}${phase}${className ? ` ${className}` : ""}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={3}
      aria-valuenow={Math.min(step, 3)}
      aria-valuetext={valueText}
    >
      <div ref={tileRef} className={`${P}tile`}>
        {size !== "inline" && <span className={`${P}name`}>{label}</span>}
        <span className={`${P}count`} aria-hidden="true">
          <span className={`${P}roll`}>
            <span className={`${P}digits`} style={{ transform: `translateY(${at * -1.2}em)` }}>
              <span>1</span>
              <span>2</span>
              <span>3</span>
            </span>
          </span>
          /3
        </span>
        <span className={`${P}track`} aria-hidden="true">
          {STEPS.map((_, k) => (
            <span key={k} className={`${P}seg${k < step ? ` ${P}lit` : ""}`}>
              <span
                ref={(el) => {
                  fillRefs.current[k] = el;
                }}
                className={`${P}fill`}
              />
            </span>
          ))}
        </span>
        {size !== "inline" && (
          <span className={`${P}state`} aria-hidden="true">
            {stateWord}
          </span>
        )}
        <button ref={retryRef} type="button" className={`${P}retry`} aria-label="Retry" hidden={phase !== "fail"} onClick={start} />
      </div>
      <div className={`${P}sr`} aria-live="polite">
        {live}
      </div>
    </div>
  );
}
