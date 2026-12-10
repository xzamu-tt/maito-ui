// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./MoireFilter.css";
import "../../tokens.css";

const P = "maito-moire-filter-";

export type MoirePattern = "rings" | "dots" | "stripes" | "bars";
export type MoireFilterItem = { label: string; pattern: MoirePattern };

export const DEFAULT_FILTERS: MoireFilterItem[] = [
  { label: "Caps", pattern: "rings" },
  { label: "Under $600", pattern: "dots" },
  { label: "Size M", pattern: "stripes" },
  { label: "New", pattern: "bars" },
];

export type MoireStart = "none" | "caps" | "caps-under" | "all";
export type MoireDensity = "fine" | "medium" | "bold";

const START: Record<MoireStart, number[]> = { none: [], caps: [0], "caps-under": [0, 1], all: [0, 1, 2, 3] };
const PITCH: Record<MoireDensity, number> = { fine: 4, medium: 6, bold: 8 };

const startOf = (s: MoireStart, FILTERS: MoireFilterItem[]) => FILTERS.map((_, i) => (START[s] ?? []).includes(i));

export interface MoireFilterProps {
  /** Which filters start switched on. */
  active?: MoireStart;
  /** Pitch of the moire pattern inside an active pill. */
  density?: MoireDensity;
  /** The filter pills, each with its label and weave pattern. */
  filters?: MoireFilterItem[];
}

export function MoireFilter({ active = "caps-under", density = "medium", filters: FILTERS = DEFAULT_FILTERS }: MoireFilterProps) {
  const [state, setState] = useState(() => ({ from: active, on: startOf(active, FILTERS) }));
  if (state.from !== active) setState({ from: active, on: startOf(active, FILTERS) });
  const on = state.on;

  /* The starting filters sweep in once after mount, one after another. */
  const [phase, setPhase] = useState<"idle" | "intro" | "live">("idle");
  const [cur, setCur] = useState(0);
  const [said, setSaid] = useState("");
  const pills = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const id = requestAnimationFrame(() => setPhase("intro"));
    return () => cancelAnimationFrame(id);
  }, []);

  const toggle = (i: number) => {
    const next = on.map((v, j) => (j === i ? !v : v));
    setState({ from: active, on: next });
    setPhase("live");
    setCur(i);
    setSaid(`${FILTERS[i].label} ${next[i] ? "on" : "off"}`);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = FILTERS.length - 1;
    const to =
      e.key === "ArrowRight" ? (cur === last ? 0 : cur + 1)
      : e.key === "ArrowLeft" ? (cur === 0 ? last : cur - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : null;
    if (to === null) return;
    e.preventDefault();
    setCur(to);
    pills.current[to]?.focus();
  };

  return (
    <div
      className={P + "root" + (phase === "intro" ? ` ${P}intro` : "")}
      style={{ "--mf-p": `${PITCH[density] ?? PITCH.medium}px` } as CSSProperties}
    >
      <div className={P + "bar"} role="toolbar" aria-label="Filters" onKeyDown={onKey}>
        {FILTERS.map((f, i) => (
          <button
            key={f.label}
            ref={(el) => {
              pills.current[i] = el;
            }}
            type="button"
            className={P + "pill" + (phase !== "idle" && on[i] ? ` ${P}on` : "")}
            aria-pressed={on[i]}
            tabIndex={i === cur ? 0 : -1}
            style={{ "--mf-d": `${i * 40}ms` } as CSSProperties}
            onClick={() => toggle(i)}
            onFocus={() => setCur(i)}
          >
            <span className={P + "fill"} aria-hidden="true">
              <span className={P + "aurora"} />
              <span className={`${P}weave ${P}pat-${f.pattern}`} />
              <span className={`${P}weave ${P}slide ${P}pat-${f.pattern}`} />
            </span>
            <span className={P + "label"}>{f.label}</span>
          </button>
        ))}
      </div>
      <span className={P + "sr"} aria-live="polite">{said}</span>
    </div>
  );
}
