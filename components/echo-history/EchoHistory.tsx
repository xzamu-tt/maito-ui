// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useRef, useState, type PointerEvent } from "react";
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

  /* touch: the disc is one surface, the finger's distance from the centre picks the ring */
  const finger = useRef(false);
  const scrub = useRef(false);
  const at = (e: PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const d = (Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2) * 200) / b.width;
    return Math.max(1, Math.min(cur, Math.round((d - CORE) / STEP + 0.5)));
  };
  const look = (v: number) => setPeek(v < cur ? v : null);
  const down = (e: PointerEvent<HTMLDivElement>) => {
    finger.current = e.pointerType !== "mouse";
    if (!finger.current || (e.target as Element).closest(`.${P}-core`)) return;
    scrub.current = true;
    look(at(e));
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    if (!scrub.current) return;
    scrub.current = false;
    const v = at(e);
    if (v < cur) go(v, `Version ${v} restored`);
    else setPeek(null);
  };

  const go = (v: number, msg: string) => {
    setHist((h) => ({ cur: v, from: h.cur }));
    setPeek(null);
    setSaid(msg);
  };
  const save = () => { if (cur < MAX) go(cur + 1, `Version ${cur + 1} saved`); };

  return (
    <div className={`${P}${variant === "compact" ? ` ${P}-compact` : ""}`} role="group" aria-label="Version history"
      onPointerDown={down}
      onPointerMove={(e) => { if (scrub.current) look(at(e)); }}
      onPointerUp={up}
      onPointerCancel={() => { scrub.current = false; setPeek(null); }}
    >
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
            onClick={(e) => { if (v < cur && !(finger.current && e.detail)) go(v, `Version ${v} restored`); }}
            onPointerEnter={(e) => { if (e.pointerType === "mouse") look(v); }}
            onPointerLeave={(e) => { if (e.pointerType === "mouse") setPeek(null); }}
            onFocus={() => { if (!finger.current) look(v); }}
            onBlur={() => setPeek(null)}
          >
            <span className={`${P}-aurora`} aria-hidden="true" />
          </button>
        );
      })}
      {peek !== null && <span className={`${P}-peek`} aria-hidden="true">v{peek}</span>}
      <span className={`${P}-sr`} aria-live="polite">{said}</span>
    </div>
  );
}
