// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "./FloorGlow.css";
import "../../tokens.css";

const START = { calm: 1, busy: 4, incident: 9 };
const MAX = 9;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const say = (n: number) => (n ? `${n} unread` : "all read");

export interface FloorGlowProps {
  preset?: "calm" | "busy" | "incident";
  add?: number;
  resolve?: number;
  /** Name shown on the card. */
  name?: string;
}

export const DEFAULT_NAME = "Billing";

export function FloorGlow({ preset = "busy", add = 0, resolve = 0, name = DEFAULT_NAME }: FloorGlowProps) {
  const [count, setCount] = useState(START[preset]);
  const [phase, setPhase] = useState<"idle" | "absorb" | "caught">("idle");
  const [live, setLive] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const first = useRef({ preset: true, add: true, resolve: true });
  const countRef = useRef(count);
  countRef.current = count;

  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const set = (n: number) => {
    stop();
    setPhase("idle");
    setCount(n);
    setLive(`${name}, ${say(n)}`);
  };

  useEffect(() => stop, []);

  useEffect(() => {
    if (first.current.preset) first.current.preset = false;
    else set(START[preset]);
  }, [preset]);

  useEffect(() => {
    if (first.current.add) first.current.add = false;
    else set(Math.min(MAX, countRef.current + 1));
  }, [add]);

  useEffect(() => {
    if (first.current.resolve) first.current.resolve = false;
    else set(Math.max(0, countRef.current - 1));
  }, [resolve]);

  const read = () => {
    if (!count || phase === "absorb") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      set(0);
      return;
    }
    stop();
    setPhase("absorb");
    timer.current = setTimeout(() => {
      setCount(0);
      setLive(`${name}, all read`);
      setPhase("caught");
      timer.current = setTimeout(() => setPhase("idle"), 480);
    }, 440);
  };

  const pool = { "--fg-s": count ? 0.55 + count * 0.1 : 0.3, "--fg-o": count ? Math.min(1, 0.5 + count * 0.07) : 0 } as CSSProperties;

  return (
    <div className={`maito-floor-glow maito-floor-glow-${phase}`}>
      <div className="maito-floor-glow-stage">
        <span className="maito-floor-glow-pool" style={pool} aria-hidden="true" />
        <button type="button" className="maito-floor-glow-card" aria-label={`${name}, ${say(count)}`} onClick={read}>
          <span className="maito-floor-glow-rim" aria-hidden="true" />
          <span className="maito-floor-glow-count" aria-hidden="true">
            <span className="maito-floor-glow-digits" style={{ "--fg-n": count } as CSSProperties}>
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
          <span className="maito-floor-glow-name">{name}</span>
        </button>
      </div>
      <div className="maito-floor-glow-sr" aria-live="polite">
        {live}
      </div>
    </div>
  );
}
