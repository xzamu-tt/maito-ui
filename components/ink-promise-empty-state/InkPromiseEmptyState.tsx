// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./InkPromiseEmptyState.css";
import "../../tokens.css";

const P = "maito-ink-promise-empty-state-";
const c = (name: string) => P + name;

export type InkPromiseEmptyStateProps = {
  /** What the empty slot promises. Shown while nothing is there. */
  title?: string;
  /** The first item. It takes the place of the promise when the slot closes. */
  item?: string;
  onCreate?: () => void;
  className?: string;
  style?: CSSProperties;
};

/** promise = open dashed slot, wind = counter-move while the outline closes, kept = solid and straight */
type Phase = "promise" | "wind" | "kept";

const WIND = 110;

export function InkPromiseEmptyState({
  title = "Your first note goes here",
  item = "Call the plumber at nine",
  onCreate,
  className,
  style,
}: InkPromiseEmptyStateProps) {
  const [phase, setPhase] = useState<Phase>("promise");
  const [news, setNews] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const created = useRef(onCreate);
  created.current = onCreate;

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const press = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (phase !== "promise") {
      // Mid-move or kept: go back from wherever the slot is now.
      setPhase("promise");
      if (phase === "kept") setNews("Item removed");
      return;
    }
    setPhase("wind");
    timer.current = setTimeout(() => {
      timer.current = null;
      setPhase("kept");
      setNews("Item added");
      created.current?.();
    }, WIND);
  };

  const kept = phase === "kept";

  return (
    <div className={[c("root"), className].filter(Boolean).join(" ")} style={style}>
      <button type="button" className={c("slot")} data-phase={phase} onClick={press}>
        <span className={c("glow")} aria-hidden="true" />
        <span className={c("dash")} aria-hidden="true" />
        <span className={c("solid")} aria-hidden="true" />
        <span className={c("mark")} aria-hidden="true">
          <span className={c("plus")} />
          <span className={c("done")}>
            <svg className={c("check")} viewBox="0 0 20 20">
              <path d="M5.6 10.4 8.7 13.4 14.4 7" />
            </svg>
          </span>
        </span>
        <span className={c("label")}>
          <span className={c("promise")} aria-hidden={kept || undefined}>{title}</span>
          <span className={c("item")} aria-hidden={!kept || undefined}>{item}</span>
        </span>
      </button>
      <span className={c("sr")} role="status" aria-live="polite">{news}</span>
    </div>
  );
}

export default InkPromiseEmptyState;
