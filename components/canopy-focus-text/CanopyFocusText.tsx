// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import "./CanopyFocusText.css";
import "../../tokens.css";

const p = "maito-canopy-focus-text";

export type CanopyFocusTextProps = {
  text?: string;
  split?: "word" | "letter";
  replayable?: boolean;
};

type Phase = "far" | "away" | "in" | "settled";

const UNIT_MS = 480;
const TOTAL_MS = 1600;
const AWAY_MS = 180;
const STAGGER = { word: 45, letter: 25 };

export function CanopyFocusText({
  text = "Light finds the forest floor",
  split = "word",
  replayable = true,
}: CanopyFocusTextProps) {
  const mode = split === "letter" && text.length > 200 ? "word" : split;
  const [phase, setPhase] = useState<Phase>("far");
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const srId = useId();

  const words = text.split(/\s+/).filter(Boolean);
  const count = mode === "letter" ? words.reduce((n, w) => n + Array.from(w).length, 0) : words.length;
  const last = Math.max(0, count - 1);
  const step = last ? Math.min(STAGGER[mode], (TOTAL_MS - UNIT_MS) / last) : 0;
  const total = Math.round(last * step) + UNIT_MS;

  const play = () => {
    window.clearTimeout(timer.current);
    setPhase("in");
    timer.current = window.setTimeout(() => setPhase("settled"), total + 40);
  };
  const playRef = useRef(play);
  playRef.current = play;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let frame = 0;
    setPhase("far");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        frame = requestAnimationFrame(() => playRef.current());
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(timer.current);
    };
  }, [text, mode]);

  const refocus = () => {
    if (!replayable) return;
    window.clearTimeout(timer.current);
    setPhase("away");
    timer.current = window.setTimeout(() => playRef.current(), AWAY_MS);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      refocus();
    }
  };

  let n = 0;
  const unit = (content: string, key: number) => (
    <span
      key={key}
      className={`${p}-u`}
      style={{ "--cft-d": `${Math.round(n++ * step)}ms` } as CSSProperties}
    >
      {content}
      <span className={`${p}-aurora`}>{content}</span>
    </span>
  );

  return (
    <div
      ref={root}
      className={p}
      data-split={mode}
      data-phase={phase}
      {...(replayable
        ? {
            role: "button",
            tabIndex: 0,
            "aria-label": "Replay text entrance",
            "aria-describedby": srId,
            onClick: refocus,
            onKeyDown: onKey,
          }
        : {})}
    >
      <span id={srId} className={`${p}-sr`}>{text}</span>
      <span className={`${p}-vis`} aria-hidden="true">
        {words.map((w, i) => (
          <span key={i}>
            {mode === "letter" ? (
              <span className={`${p}-word`}>{Array.from(w).map((ch, j) => unit(ch, j))}</span>
            ) : (
              unit(w, i)
            )}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </div>
  );
}

export default CanopyFocusText;
