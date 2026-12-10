// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./DensitySwitch.css";
import "../../tokens.css";

export type Density = "comfortable" | "default" | "compact";

export type DensitySwitchProps = {
  /** Selected density. */
  density?: Density;
  ariaLabel?: string;
  /** Names of the three options, in order: comfortable, default, compact. */
  labels?: [string, string, string];
  /** Called when the pointer or the keyboard changes the density. */
  onDensityChange?: (density: Density) => void;
  className?: string;
};

const DENSITIES: Density[] = ["comfortable", "default", "compact"];
export const DEFAULT_LABELS: [string, string, string] = ["Comfortable", "Default", "Compact"];
const ICONS = ["M6 6h12M6 18h12", "M6 6h12M6 12h12M6 18h12", "M6 5h12M6 9.67h12M6 14.33h12M6 19h12"];

const toIndex = (d: Density) => Math.max(0, DENSITIES.indexOf(d));

export function DensitySwitch({
  density = "comfortable",
  ariaLabel = "List density",
  labels = DEFAULT_LABELS,
  onDensityChange,
  className,
}: DensitySwitchProps) {
  const [d, setD] = useState(() => toIndex(density));
  /* -1 | 0 | 1: while a far option is held, the thumb leans away from it before it travels */
  const [lean, setLean] = useState(0);
  const [notice, setNotice] = useState("");
  const radios = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => { setD(toIndex(density)); }, [density]);

  const change = (target: number) => {
    const next = Math.max(0, Math.min(2, target));
    setLean(0);
    if (next === d) return;
    setD(next);
    setNotice(`${labels[next]} density`);
    onDensityChange?.(DENSITIES[next]);
    radios.current[next]?.focus();
  };

  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowRight: d + 1, ArrowDown: d + 1, ArrowLeft: d - 1, ArrowUp: d - 1, Home: 0, End: 2 };
    if (!(e.key in map)) return;
    e.preventDefault();
    change(map[e.key]);
  };

  const release = () => setLean(0);

  return (
    <div className={className ? `maito-density-switch-root ${className}` : "maito-density-switch-root"}>
      <div
        className="maito-density-switch-switch"
        role="radiogroup"
        aria-label={ariaLabel}
        onKeyDown={onKey}
        style={{ "--mds-i": d, "--mds-lean": lean } as CSSProperties}
      >
        <span className="maito-density-switch-thumb" data-held={lean !== 0 || undefined} aria-hidden="true" />
        {DENSITIES.map((_, i) => (
          <button
            key={i}
            ref={(el) => { radios.current[i] = el; }}
            className="maito-density-switch-option"
            type="button"
            role="radio"
            aria-label={labels[i]}
            aria-checked={i === d}
            tabIndex={i === d ? 0 : -1}
            onPointerDown={() => setLean(i === d ? 0 : i > d ? -1 : 1)}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
            onClick={() => change(i)}
          >
            <svg className="maito-density-switch-icon" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path className="maito-density-switch-off" d={ICONS[i]} />
              <path className="maito-density-switch-on" d={ICONS[i]} />
            </svg>
          </button>
        ))}
      </div>
      <div className="maito-density-switch-sr" aria-live="polite">{notice}</div>
    </div>
  );
}

export default DensitySwitch;
