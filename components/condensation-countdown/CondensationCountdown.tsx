// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "./CondensationCountdown.css";
import "../../tokens.css";

export interface CondensationCountdownProps {
  /** Time left at mount, in minutes. 0 drops at once. */
  minutes?: number;
  /** Name of what is counted down to. */
  label?: string;
  /** Counter: each change restarts the countdown. */
  replay?: number;
}

const p = "maito-condensation-countdown";
const DROP = "M28 2C35 20 54 34 54 46a26 22 0 0 1-52 0C2 34 21 20 28 2z";
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/* count → wind (anticipation) → fall → open (live) */
type Phase = "count" | "wind" | "fall" | "open";
type Vars = CSSProperties & Record<`--${string}`, string | number>;

const pad = (n: number) => String(n).padStart(2, "0");
function clock(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}:${pad(m)}:${pad(s % 60)}` : `${pad(m)}:${pad(s % 60)}`;
}
function unit(s: number) {
  return s <= 0 ? "live" : s >= 3600 ? "h" : s >= 60 ? "m" : "s";
}

export function CondensationCountdown({ minutes = 45, label = "Drop 08", replay = 0 }: CondensationCountdownProps) {
  const start = Math.max(0, Math.round(minutes * 60));
  const [left, setLeft] = useState(start);
  const [phase, setPhase] = useState<Phase>(start > 0 ? "count" : "open");
  const [paused, setPaused] = useState(false);
  const [fell, setFell] = useState(false);
  const [msg, setMsg] = useState("");
  const [reduced, setReduced] = useState(false);
  const first = useRef(true);
  const lastUnit = useRef(unit(start));
  const gid = useId();

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  /* restart on new time or replay; a later change to 0 plays the fall */
  useEffect(() => {
    setLeft(start);
    setPaused(false);
    setPhase(start > 0 ? "count" : first.current ? "open" : "wind");
    if (start > 0 || first.current) lastUnit.current = unit(start);
    first.current = false;
  }, [start, replay]);

  useEffect(() => {
    if (phase === "count") {
      if (left <= 0) {
        setPhase("wind");
        return;
      }
      if (paused) return;
      const id = setTimeout(() => setLeft((l) => l - 1), 1000);
      return () => clearTimeout(id);
    }
    if (phase === "open") return;
    setFell(true);
    const id = setTimeout(() => setPhase(phase === "wind" ? "fall" : "open"), reduced ? 0 : phase === "wind" ? 160 : 380);
    return () => clearTimeout(id);
  }, [left, phase, paused, reduced]);

  /* announce only when the unit changes */
  useEffect(() => {
    const u = phase === "count" ? unit(left) : "live";
    if (u === lastUnit.current) return;
    lastUnit.current = u;
    setMsg(u === "live" ? `${label} is live` : u === "h" ? `${Math.floor(left / 3600)} hours left` : u === "m" ? `${Math.ceil(left / 60)} minutes left` : "Under a minute left");
  }, [left, phase, label]);

  const live = phase !== "count";
  const press = () => {
    if (live) {
      setLeft(start);
      setPaused(false);
      setFell(false);
      setPhase(start > 0 ? "count" : "wind");
      lastUnit.current = unit(start);
      setMsg("Countdown restarted");
    } else {
      setPaused(!paused);
      setMsg(paused ? "Countdown resumed" : "Countdown paused");
    }
  };

  /* the drop swells as the time runs out */
  const c = start > 0 ? 1 - left / start : 1;
  const vars: Vars = {
    "--s": (0.42 + 0.58 * c).toFixed(3),
    "--o": ((0.5 + 0.5 * c) * (paused ? 0.45 : 1)).toFixed(3),
  };
  const chars = clock(left).split("");

  return (
    <div className={p} style={vars}>
      <button
        type="button"
        className={`${p}-tile ${p}-${phase}${paused ? ` ${p}-paused` : ""}`}
        aria-label={live ? "Restart countdown" : paused ? "Resume countdown" : "Pause countdown"}
        onClick={press}
      >
        <span className={`${p}-label`}>{label}</span>

        <svg className={`${p}-drop`} viewBox="0 0 56 68" aria-hidden="true">
          <path d={DROP} />
        </svg>
        <svg className={`${p}-live`} viewBox="0 0 56 68" aria-hidden="true">
          <defs>
            <linearGradient id={gid} x1="0.2" y1="0" x2="0.8" y2="1">
              <stop offset="0" className={`${p}-stop-a`} />
              <stop offset="0.3" className={`${p}-stop-b`} />
              <stop offset="0.68" className={`${p}-stop-c`} />
              <stop offset="1" className={`${p}-stop-d`} />
            </linearGradient>
          </defs>
          <path d={DROP} fill={`url(#${gid})`} />
        </svg>

        {fell && phase === "open" && !reduced && <span className={`${p}-ring`} aria-hidden="true" />}

        <span className={`${p}-readout`} aria-hidden="true">
          <span className={`${p}-time`}>
            {chars.map((ch, i) => {
              const k = chars.length - i;
              return ch === ":" ? (
                <span key={k} className={`${p}-colon`}>:</span>
              ) : (
                <span key={k} className={`${p}-slot`}>
                  <span className={`${p}-reel`} style={{ transform: `translateY(${-Number(ch) * 10}%)`, transitionDelay: `${(k - 1) * 30}ms` }}>
                    {DIGITS.map((d) => (
                      <span key={d} className={`${p}-digit`}>{d}</span>
                    ))}
                  </span>
                </span>
              );
            })}
          </span>
          <span className={`${p}-now`}>Live</span>
        </span>
      </button>
      <span className={`${p}-sr`} aria-live="polite">{msg}</span>
    </div>
  );
}
