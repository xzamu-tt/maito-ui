// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import "./IceCoreBreadcrumb.css";
import "../../tokens.css";

export interface IceCoreBreadcrumbProps {
  /** Increment to go up one level. */
  up?: number;
  /** Increment to go down one level. */
  down?: number;
  /** Levels of the path, from the top level to the deepest. */
  trail?: string[];
  className?: string;
}

const P = "maito-ice-core-breadcrumb";
export const DEFAULT_TRAIL = ["Home", "Projects", "2026", "Design", "Icons"];

export function IceCoreBreadcrumb({ up = 0, down = 0, trail = DEFAULT_TRAIL, className }: IceCoreBreadcrumbProps) {
  const LAST = trail.length - 1;
  const [depth, setDepth] = useState(() => Math.max(0, Math.min(3, LAST)));
  const crumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const prevUp = useRef(up), prevDown = useRef(down);

  useEffect(() => { if (up !== prevUp.current) { prevUp.current = up; setDepth(d => Math.max(0, d - 1)); } }, [up]);
  useEffect(() => { if (down !== prevDown.current) { prevDown.current = down; setDepth(d => Math.min(LAST, d + 1)); } }, [down]);

  /* a long path scrolls sideways: keep the current level in sight without moving the page */
  useEffect(() => {
    const crumb = crumbs.current[depth], nav = crumb?.closest("nav");
    if (!crumb || !nav) return;
    const c = crumb.getBoundingClientRect(), n = nav.getBoundingClientRect();
    nav.scrollLeft += c.left + c.width / 2 - (n.left + n.width / 2);
  }, [depth, trail]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if (step) { e.preventDefault(); crumbs.current[Math.max(0, Math.min(LAST, i + step))]?.focus(); }
    if (e.key === "Backspace" && depth > 0) { e.preventDefault(); setDepth(depth - 1); crumbs.current[depth - 1]?.focus(); }
  };

  return (
    <div className={[P, className].filter(Boolean).join(" ")}>
      <nav className={`${P}-nav`} aria-label="Path">
        <ol className={`${P}-list`}>
          {trail.map((name, i) => {
            const state = i === depth ? "current" : i < depth ? "past" : "ahead";
            return (
              <li key={i} className={`${P}-step ${P}-${state}`} style={{ ["--icb-d"]: `${Math.abs(i - depth) * 35}ms` } as CSSProperties}>
                {i > 0 && (
                  <svg className={`${P}-sep`} viewBox="0 0 10 10" aria-hidden="true">
                    <path d="M3.5 2 6.5 5 3.5 8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                <button
                  ref={el => { crumbs.current[i] = el; }}
                  type="button"
                  className={`${P}-crumb`}
                  aria-current={i === depth ? "location" : undefined}
                  onClick={() => setDepth(i)}
                  onKeyDown={e => onKey(e, i)}
                >
                  <span className={`${P}-pill`} aria-hidden="true" />
                  <span className={`${P}-label`}>{name}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
      <div className={`${P}-sr`} aria-live="polite">{`${trail[depth]}, level ${depth + 1}`}</div>
    </div>
  );
}
