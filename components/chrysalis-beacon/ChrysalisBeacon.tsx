// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "./ChrysalisBeacon.css";
import "../../tokens.css";

export type BeaconSize = "compact" | "regular" | "large";

export type ChrysalisBeaconProps = {
  title?: string;
  body?: string;
  size?: BeaconSize;
  /** Called the first time the hint opens. */
  onSeen?: () => void;
  className?: string;
  style?: CSSProperties;
};

const p = "maito-chrysalis-beacon";

export function ChrysalisBeacon({
  title = "Shared folder",
  body = "Files here are visible to your team.",
  size = "regular",
  onSeen = undefined,
  className = "",
  style = undefined,
}: ChrysalisBeaconProps) {
  const id = useId();
  const rootRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(false);

  /* Slide the card sideways when the dot sits near a screen edge. */
  const fit = () => {
    const root = rootRef.current;
    const card = root?.querySelector<HTMLElement>(`.${p}-card`);
    if (!root || !card) return;
    const dot = root.getBoundingClientRect();
    const half = card.offsetWidth / 2;
    const mid = dot.left + dot.width / 2;
    const max = document.documentElement.clientWidth - 12 - half;
    const shift = Math.max(12 + half, Math.min(max, mid)) - mid;
    root.style.setProperty("--cb-shift", `${Math.round(shift)}px`);
  };

  const toggle = () => {
    if (!open) fit();
    if (!open && !seen) {
      setSeen(true);
      onSeen?.();
    }
    setOpen(!open);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  return (
    <span
      ref={rootRef}
      className={className ? `${p}-root ${className}` : `${p}-root`}
      data-size={size}
      data-open={open || undefined}
      data-seen={seen || undefined}
      style={style}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          setOpen(false);
        }
      }}
    >
      <button
        type="button"
        className={`${p}-dot`}
        aria-label={`Hint: ${title}`}
        aria-expanded={open}
        aria-controls={`${id}-card`}
        onClick={toggle}
      >
        <span className={`${p}-core`} aria-hidden="true" />
        <span className={`${p}-aurora`} aria-hidden="true" />
      </button>
      <span id={`${id}-card`} className={`${p}-card`} role="note" aria-hidden={!open}>
        <span className={`${p}-title`}>{title}</span>
        {body && <span className={`${p}-body`}>{body}</span>}
      </span>
      <span className={`${p}-sr`} aria-live="polite">
        {open ? `${title}. ${body}` : ""}
      </span>
    </span>
  );
}

export default ChrysalisBeacon;
