// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from "react";
import "./ProjectionCursor.css";
import "../../tokens.css";

const p = "maito-projection-cursor";
const WIND_MS = 140;
const MOVE_MS = 480;
const FRAME_MS = 520;
const CLICK_MS = 160;

export type ProjectionCursorSize = "ring" | "compact";

export type ProjectionCursorProps = {
  name?: string;
  /** Label on the target button. */
  label?: string;
  /** Label the button shows once pressed. */
  doneLabel?: string;
  size?: ProjectionCursorSize;
  paused?: boolean;
  className?: string;
};

type Phase = "idle" | "wind" | "move" | "frame" | "click" | "done";

const NEXT: Partial<Record<Phase, [Phase, number]>> = {
  wind: ["move", WIND_MS],
  move: ["frame", MOVE_MS],
  frame: ["click", FRAME_MS],
  click: ["done", CLICK_MS],
};

export function ProjectionCursor({ name = "Agent", label = "Send", doneLabel = "Sent", size = "ring", paused = false, className }: ProjectionCursorProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [said, setSaid] = useState("");
  const ringRef = useRef<HTMLSpanElement>(null);
  const targetRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const next = NEXT[phase];
    if (!next) return;
    const id = setTimeout(() => {
      setPhase(next[0]);
      if (next[0] === "done") setSaid(`${name} pressed ${label}`);
    }, next[1]);
    return () => clearTimeout(id);
  }, [phase, name]);

  useEffect(() => {
    if (!paused) return;
    setPhase((ph) => {
      if (ph !== "idle" && ph !== "done") setSaid(`${name} stopped`);
      return ph === "done" ? ph : "idle";
    });
  }, [paused, name]);

  const stop = () => {
    setPhase("idle");
    setSaid(`${name} stopped`);
  };

  const run = () => {
    if (paused) return;
    if (phase !== "idle") {
      setPhase("idle");
      setSaid(phase === "done" ? "" : `${name} stopped`);
      return;
    }
    const ring = ringRef.current;
    const target = targetRef.current;
    if (!ring || !target) return;
    // offset* ignores transforms, so this is right even mid-flight
    setOffset({
      x: target.offsetLeft + target.offsetWidth - 14 - (ring.offsetLeft + ring.offsetWidth / 2),
      y: target.offsetTop + target.offsetHeight - 4 - (ring.offsetTop + ring.offsetHeight / 2),
    });
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase(still ? "done" : "wind");
    setSaid(still ? `${name} pressed ${label}` : `${name} will press ${label}`);
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape" && phase !== "idle" && phase !== "done") stop();
  };

  return (
    <div
      className={[p, className].filter(Boolean).join(" ")}
      data-size={size}
      data-phase={phase}
      data-paused={paused || undefined}
      style={{ "--pc-dx": `${offset.x}px`, "--pc-dy": `${offset.y}px` } as CSSProperties}
      onKeyDown={onKeyDown}
    >
      <button
        type="button"
        className={`${p}-head`}
        aria-label={phase === "idle" ? `Run ${name}` : `Reset ${name}`}
        aria-disabled={paused || undefined}
        onClick={run}
      >
        <span className={`${p}-ring`} ref={ringRef} aria-hidden="true">
          <span className={`${p}-core`} />
        </span>
        <span className={`${p}-plate`} aria-hidden="true">
          {name}
        </span>
      </button>

      {/* the big target is a second way in for a thumb; keyboard and screen readers use the ring */}
      <span className={`${p}-target`} ref={targetRef} onClick={run}>
        <span className={`${p}-outline`} aria-hidden="true" />
        <span className={`${p}-pill`}>
          <span className={`${p}-aurora`} aria-hidden="true" />
          <span className={`${p}-label`} data-on={phase !== "done" || undefined} aria-hidden={phase === "done" || undefined}>
            {label}
          </span>
          <span className={`${p}-label`} data-sent="" data-on={phase === "done" || undefined} aria-hidden={phase !== "done" || undefined}>
            {doneLabel}
          </span>
        </span>
      </span>

      <span className={`${p}-sr`} role="status" aria-live="polite">
        {said}
      </span>
    </div>
  );
}

export default ProjectionCursor;
