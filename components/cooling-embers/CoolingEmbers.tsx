// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./CoolingEmbers.css";
import "../../tokens.css";

type Vars = CSSProperties & Record<`--${string}`, string>;

const HOUR = 60;
const LIFE = 24 * HOUR;
const START_AGE = 9 * HOUR;
const HOLD_MS = 700;

const word = (t: number) => (t === 0 ? "Cold" : t > 0.66 ? "Hot" : t > 0.33 ? "Warm" : "Cooling");
const ageOf = (d: number) => (d < 1 ? "just now" : d < HOUR ? `${Math.floor(d)} min ago` : `${Math.floor(d / HOUR)} h ago`);
const cls = (n: string) => `maito-cooling-embers-${n}`;

export interface CoolingEmbersProps {
  elapsed?: number;
  label?: string;
}

export function CoolingEmbers({ elapsed = 0, label = "Payment failed" }: CoolingEmbersProps) {
  const clock = elapsed * HOUR;
  const [born, setBorn] = useState(-START_AGE);
  const [holding, setHolding] = useState(false);
  const [lit, setLit] = useState(0);
  const [live, setLive] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(false);
  const clockRef = useRef(clock);
  clockRef.current = clock;

  useEffect(() => {
    mounted.current = true;
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, []);

  const age = Math.max(0, clock - born);
  const t = Math.max(0, Math.min(1, 1 - age / LIFE));
  const state = word(t);

  /* press and hold: the ember rises with the hold, and falls back from where it is on an early release */
  const start = () => {
    if (timer.current) return;
    setHolding(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      setHolding(false);
      setBorn(clockRef.current);
      setLit(n => n + 1);
      setLive(`${label} rekindled`);
    }, HOLD_MS);
  };
  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setHolding(false);
  };
  const isKey = (e: KeyboardEvent) => e.key === " " || e.key === "Enter";

  return (
    <div className={cls("root")}>
      <button type="button" className={[cls("row"), holding && cls("holding"), t > 0.66 && cls("hot")].filter(Boolean).join(" ")}
        style={{ "--mce-t": t.toFixed(3) } as Vars}
        onPointerDown={e => { if (e.button === 0) start(); }} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
        onKeyDown={e => { if (isKey(e)) { e.preventDefault(); if (!e.repeat) start(); } }}
        onKeyUp={e => { if (isKey(e)) stop(); }} onBlur={stop} onContextMenu={e => e.preventDefault()}>
        <span className={cls("edge")} aria-hidden="true">
          <span className={cls("fill")} />
          {lit > 0 && <span key={lit} className={cls("aurora")} />}
        </span>
        {lit > 0 && <span key={`s${lit}`} className={cls("sheen")} aria-hidden="true" />}
        <span className={cls("txt")}>
          <span className={cls("label")}>{label}</span>
          <span className={cls("meta")}>
            <span key={state} className={[cls("word"), mounted.current && cls("roll")].filter(Boolean).join(" ")}>{state}</span>
            <span className={cls("age")}>{ageOf(age)}</span>
          </span>
        </span>
      </button>
      <div className={cls("sr")} aria-live="polite">{live}</div>
    </div>
  );
}
