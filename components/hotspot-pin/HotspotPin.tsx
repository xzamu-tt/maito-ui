// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import "./HotspotPin.css";
import "../../tokens.css";

export type HotspotPinProps = {
  /** Text shown in the label when the pin is open. */
  label?: string;
  /** Opens or closes the pin from outside. */
  open?: boolean;
  className?: string;
};

export function HotspotPin({ label = "Sales peak", open = false, className }: HotspotPinProps) {
  const [on, setOn] = useState(open);
  const rootRef = useRef<HTMLDivElement>(null);

  /* the prop acts like a command, skipping the first run */
  const lastOpen = useRef(open);
  useEffect(() => {
    if (open === lastOpen.current) return;
    lastOpen.current = open;
    setOn(open);
  }, [open]);

  /* Escape and outside press close the pin */
  useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOn(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOn(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [on]);

  const cls = ["maito-hotspot-pin-root", on && "maito-hotspot-pin-on", className].filter(Boolean).join(" ");

  return (
    <div className={cls} ref={rootRef}>
      <span className="maito-hotspot-pin-label" aria-hidden="true">
        <span className="maito-hotspot-pin-text">{label}</span>
      </span>
      <button
        type="button"
        className="maito-hotspot-pin-pin"
        aria-expanded={on}
        aria-label="Show detail"
        onClick={() => setOn((v) => !v)}
      >
        <span className="maito-hotspot-pin-ring" />
        <span className="maito-hotspot-pin-dot">
          <span className="maito-hotspot-pin-core" />
          <span className="maito-hotspot-pin-aurora" />
        </span>
      </button>
      <span className="maito-hotspot-pin-sr" aria-live="polite">{on ? label : ""}</span>
    </div>
  );
}
