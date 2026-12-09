// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./ArrivalHeadlight.css";
import "../../tokens.css";

const P = "maito-arrival-headlight";
const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

export type ArrivalHeadlightProps = {
  /** Minutes already travelled. */
  elapsed?: number;
  /** Minutes left. 0 means arrived. */
  remaining?: number;
  /** Small text after the number. */
  unit?: string;
  /** Word shown on arrival. */
  arrivedLabel?: string;
  ariaLabel?: string;
  className?: string;
};

const safe = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

export function ArrivalHeadlight({
  elapsed = 4,
  remaining = 8,
  unit = "min",
  arrivedLabel = "Here",
  ariaLabel = "Arrival progress",
  className = "",
}: ArrivalHeadlightProps) {
  const done = safe(elapsed);
  const left = safe(remaining);
  const arrived = left <= 0;
  const progress = arrived ? 1 : done / (done + left);
  const minutes = Math.ceil(left);
  const digits = String(minutes).split("");
  const text = arrived ? arrivedLabel : `${minutes} ${unit}`;

  // The ring only fires on a live change to "arrived", never on first paint.
  const wasArrived = useRef(arrived);
  const [burst, setBurst] = useState(false);
  useEffect(() => {
    if (arrived !== wasArrived.current) setBurst(arrived);
    wasArrived.current = arrived;
  }, [arrived]);

  return (
    <div
      className={`${P} ${className}`.trim()}
      role="progressbar"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      aria-valuetext={text}
      data-arrived={arrived ? "true" : "false"}
      data-burst={burst ? "true" : "false"}
      style={{ "--ah-p": progress.toFixed(4) } as CSSProperties}
    >
      <span className={`${P}-readout`} aria-hidden="true">
        <span className={`${P}-count`}>
          <span className={`${P}-number`}>
            {digits.map((d, i) => {
              const place = digits.length - 1 - i;
              return (
                <span key={place} className={`${P}-digit`}>
                  <span
                    className={`${P}-strip`}
                    style={{ "--ah-d": d, "--ah-i": place } as CSSProperties}
                  >
                    {DIGITS.map((n) => (
                      <span key={n} className={`${P}-cell`}>
                        {n}
                      </span>
                    ))}
                  </span>
                </span>
              );
            })}
          </span>
          <span className={`${P}-unit`}>{unit}</span>
        </span>
        <span className={`${P}-arrived`}>{arrivedLabel}</span>
      </span>

      <span className={`${P}-track`} aria-hidden="true">
        <span className={`${P}-rail`}>
          <span className={`${P}-fill`} />
        </span>
        <span className={`${P}-runner`}>
          <span className={`${P}-light`}>
            <span className={`${P}-ring`} />
          </span>
        </span>
      </span>

      <span className={`${P}-live`} aria-live="polite">
        {text}
      </span>
    </div>
  );
}

export default ArrivalHeadlight;
