// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./PonderButton.css";
import "../../tokens.css";

const s = {
  root: "maito-ponder-button",
  go: "maito-ponder-button-go",
  fill: "maito-ponder-button-fill",
  face: "maito-ponder-button-face",
  label: "maito-ponder-button-label",
  done: "maito-ponder-button-done",
  ok: "maito-ponder-button-ok",
  sr: "maito-ponder-button-sr",
};

export type PonderMode = "publish" | "delete";

export type PonderLabels = { rest?: string; done?: string };

export interface PonderButtonProps {
  /** The action to confirm. Delete asks for a longer hold than publish. */
  mode?: PonderMode;
  /** Text at rest and once done; each part falls back to the mode's own words. */
  labels?: PonderLabels;
  className?: string;
  style?: CSSProperties;
}

const MODES = {
  publish: { rest: "Hold to publish", done: "Published", ms: 800 },
  delete: { rest: "Hold to delete", done: "Deleted", ms: 1200 },
} as const;
const DONE_MS = 1400;
const CLEAR_MS = 700;

type Phase = "rest" | "hold" | "armed" | "done" | "clear";

export function PonderButton({ mode = "publish", labels, className, style }: PonderButtonProps) {
  const [phase, setPhase] = useState<Phase>("rest");
  const [announce, setAnnounce] = useState("");
  const phaseRef = useRef<Phase>("rest");
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const labelsRef = useRef(labels);
  labelsRef.current = labels;

  const fillRef = useRef<HTMLSpanElement>(null);
  const p = useRef(0); /* hold progress, 0 to 1 */
  const holding = useRef(false);
  const raf = useRef(0);
  const last = useRef(0);
  const timer = useRef(0);
  const pressed = useRef(false); /* a real press came before the click */
  const reduced = useRef(false);

  const go = (next: Phase) => { phaseRef.current = next; setPhase(next); };
  const paint = () => {
    if (fillRef.current) fillRef.current.style.transform = `translateX(${(p.current - 1) * 100}%)`;
  };
  const stop = () => { cancelAnimationFrame(raf.current); raf.current = 0; clearTimeout(timer.current); };

  const complete = () => {
    stop();
    holding.current = false;
    p.current = 1;
    paint();
    go("done");
    setAnnounce(labelsRef.current?.done ?? MODES[modeRef.current].done);
    const rest = () => { p.current = 0; paint(); go("rest"); };
    timer.current = window.setTimeout(() => {
      if (reduced.current) return rest();
      go("clear");
      timer.current = window.setTimeout(rest, CLEAR_MS);
    }, DONE_MS);
  };

  /* one loop fills while held and drains after an early release, always from the current position */
  const tick = (t: number) => {
    const dt = Math.min(t - last.current, 50);
    last.current = t;
    if (holding.current) {
      p.current += dt / MODES[modeRef.current].ms;
      if (p.current >= 1) return complete();
    } else {
      p.current -= Math.max(p.current * (1 - Math.exp(-dt / 110)), dt / 2400);
      if (p.current <= 0.001) {
        p.current = 0;
        paint();
        raf.current = 0;
        return;
      }
    }
    paint();
    raf.current = requestAnimationFrame(tick);
  };

  const start = () => {
    const now = phaseRef.current;
    if (reduced.current || now === "done" || now === "hold") return;
    clearTimeout(timer.current);
    if (now === "clear") { p.current = 0; paint(); }
    holding.current = true;
    setAnnounce("");
    go("hold");
    if (!raf.current) {
      last.current = performance.now();
      raf.current = requestAnimationFrame(tick);
    }
  };
  const release = () => {
    window.setTimeout(() => { pressed.current = false; }, 0);
    if (!holding.current) return;
    holding.current = false;
    go("rest");
  };
  const cancel = () => {
    release();
    if (phaseRef.current === "armed") go("rest");
  };

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { reduced.current = mq.matches; };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  /* a new action starts from rest */
  useEffect(() => {
    stop();
    holding.current = false;
    p.current = 0;
    paint();
    go("rest");
    return stop;
  }, [mode]);

  const m = { ...MODES[mode], rest: labels?.rest ?? MODES[mode].rest, done: labels?.done ?? MODES[mode].done };

  return (
    <div className={[s.root, className].filter(Boolean).join(" ")} style={style}>
      <button
        type="button"
        className={s.go}
        data-phase={phase}
        onPointerDown={(ev) => {
          if (ev.button !== 0) return;
          pressed.current = true;
          if (reduced.current) return;
          ev.currentTarget.setPointerCapture(ev.pointerId);
          start();
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onBlur={cancel}
        onContextMenu={(ev) => ev.preventDefault()}
        onKeyDown={(ev) => {
          if (ev.key === "Escape") return cancel();
          if (ev.key !== "Enter" && ev.key !== " ") return;
          if (ev.repeat) return ev.preventDefault();
          if (reduced.current) return;
          ev.preventDefault();
          pressed.current = true;
          start();
        }}
        onKeyUp={(ev) => { if (ev.key === "Enter" || ev.key === " ") release(); }}
        onClick={() => {
          /* a click with no hold before it (reduced motion, assistive tech) confirms in two presses */
          const held = pressed.current && !reduced.current;
          pressed.current = false;
          if (held) return;
          if (phaseRef.current === "armed") complete();
          else if (phaseRef.current === "rest") { go("armed"); setAnnounce("Press again to confirm"); }
        }}
      >
        <span className={s.fill} ref={fillRef} aria-hidden="true" />
        <span className={s.face}>
          <span className={s.label}>{phase === "armed" ? "Press again" : m.rest}</span>
          <span className={`${s.label} ${s.done}`} aria-hidden="true">
            <svg className={s.ok} width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9.5l3.2 3.2L14 5.6" /></svg>
            {m.done}
          </span>
        </span>
      </button>
      <p className={s.sr} aria-live="polite">{announce}</p>
    </div>
  );
}

export default PonderButton;
