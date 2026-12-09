// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import "./LoosePlateTrial.css";
import "../../tokens.css";

const s = {
  root: "maito-loose-plate-trial",
  plate: "maito-loose-plate-trial-plate",
  face: "maito-loose-plate-trial-face",
  sheen: "maito-loose-plate-trial-sheen",
  count: "maito-loose-plate-trial-count",
  reel: "maito-loose-plate-trial-reel",
  strip: "maito-loose-plate-trial-strip",
  labels: "maito-loose-plate-trial-labels",
  label: "maito-loose-plate-trial-label",
  sr: "maito-loose-plate-trial-sr",
};

export type LoosePlateTrialProps = {
  /** Valuable actions so far (create, save, export). Each one straightens the plate 0.8°. */
  saves?: number;
  /** The trial is stuck to an account: the plate sits flat. */
  signedUp?: boolean;
  onSignUp?: () => void;
  size?: "full" | "compact";
  label?: string;
  doneLabel?: string;
  className?: string;
  style?: CSSProperties;
};

const REST = 4.8;
const STEP = 0.8;
const FLOOR = 2.4;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export function LoosePlateTrial({
  saves = 0,
  signedUp = false,
  onSignUp,
  size = "full",
  label = "Sign up",
  doneLabel = "Yours",
  className,
  style,
}: LoosePlateTrialProps) {
  const count = Math.max(0, Math.floor(saves));
  const [stuck, setStuck] = useState(signedUp);
  useEffect(() => setStuck(signedUp), [signedUp]);

  const tilt = stuck ? 0 : Math.max(FLOOR, REST - STEP * count);
  const digits = String(count).split("").map(Number);
  const news = stuck ? "Saved to your account" : count ? `${count} saved` : "";

  const toggle = () => {
    if (!stuck) onSignUp?.();
    setStuck(!stuck);
  };

  return (
    <div className={[s.root, className].filter(Boolean).join(" ")} data-size={size} style={style}>
      <button
        type="button"
        className={s.plate}
        aria-pressed={stuck}
        onClick={toggle}
        style={{ "--lpt-tilt": `${tilt}deg` } as CSSProperties}
      >
        <span className={s.face}>
          <span className={s.sheen} aria-hidden="true" />
          <span className={s.count} aria-hidden="true">
            {digits.map((d, i) => (
              <span className={s.reel} key={digits.length - i}>
                <span className={s.strip} style={{ transform: `translateY(${-d * 10}%)` }}>
                  {DIGITS.map((n) => (
                    <span key={n}>{n}</span>
                  ))}
                </span>
              </span>
            ))}
            <span>&nbsp;saved</span>
          </span>
          <span className={s.labels}>
            <span className={s.label} data-on={!stuck || undefined} aria-hidden={stuck}>
              {label}
            </span>
            <span className={s.label} data-on={stuck || undefined} data-done="" aria-hidden={!stuck}>
              {doneLabel}
            </span>
          </span>
        </span>
      </button>
      <span className={s.sr} aria-live="polite">
        {news}
      </span>
    </div>
  );
}

export default LoosePlateTrial;
