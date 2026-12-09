// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useState } from "react";
import "./EchoHistory.css";
import "../../tokens.css";

export type EchoHistoryProps = {
  /** Full size or a compact stack with thinner rings. */
  variant?: "full" | "compact";
};

const P = "maito-echo-history";
const MAX = 6;
const CORE = 34;
const STEP = (100 - CORE) / MAX;
const VERSIONS = Array.from({ length: MAX }, (_, i) => i + 1);
const size = (v: number) => CORE + v * STEP;

export function EchoHistory({ variant = "full" }: EchoHistoryProps) {
  /* cur = current version, from = the version it came from (drives the fold stagger) */
  const [{ cur, from }, setHist] = useState({ cur: 4, from: 4 });
  const [peek, setPeek] = useState<number | null>(null);
  const [said, setSaid] = useState("");

  const go = (v: number, msg: string) => {
    setHist((h) => ({ cur: v, from: h.cur }));
    setPeek(null);
    setSaid(msg);
  };
  const save = () => { if (cur < MAX) go(cur + 1, `Version ${cur + 1} saved`); };

  return (
    <div className={`${P}${variant === "compact" ? ` ${P}-compact` : ""}`} role="group" aria-label="Version history">
      <button
        type="button"
        className={`${P}-core`}
        aria-label="Save version"
        aria-disabled={cur >= MAX}
        onClick={save}
      >
        <span className={`${P}-num`} aria-hidden="true">
          <span className={`${P}-roll`} style={{ transform: `translateY(${(-(cur - 1) * 100) / MAX}%)` }}>
            {VERSIONS.map((v) => <span key={v} className={`${P}-digit`}>{v}</span>)}
          </span>
        </span>
      </button>
      {VERSIONS.map((v) => {
        const on = v <= cur;
        const cls = [`${P}-ring`];
        if (!on) cls.push(`${P}-off`);
        if (v === cur) cls.push(`${P}-current`);
        if (on && peek !== null && v > peek) cls.push(`${P}-dim`);
        return (
          <button
            key={v}
            type="button"
            className={cls.join(" ")}
            style={{
              width: `${size(v)}%`,
              height: `${size(v)}%`,
              zIndex: MAX - v + 1,
              /* folded rings hide exactly under the current one, outermost leaves first */
              transform: on ? undefined : `scale(${size(cur) / size(v)})`,
              transitionDelay: on ? undefined : `${Math.max(0, from - v) * 40}ms`,
            }}
            disabled={!on}
            aria-label={`Version ${v}`}
            aria-current={v === cur ? "true" : undefined}
            onClick={() => { if (v < cur) go(v, `Version ${v} restored`); }}
            onPointerEnter={() => setPeek(v < cur ? v : null)}
            onPointerLeave={() => setPeek(null)}
            onFocus={() => setPeek(v < cur ? v : null)}
            onBlur={() => setPeek(null)}
          >
            <span className={`${P}-aurora`} aria-hidden="true" />
          </button>
        );
      })}
      <span className={`${P}-sr`} aria-live="polite">{said}</span>
    </div>
  );
}
