// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import "./SpecimenAppFrame.css";
import "../../tokens.css";

const P = "maito-specimen-app-frame-";

export type SpecimenAppFrameProps = {
  /** What the thread gives access to. */
  title?: string;
  /** Raise by one to cut the thread. */
  revoke?: number;
  /** Raise by one to tie the thread again. */
  grant?: number;
};

export function SpecimenAppFrame({ title = "Calendar", revoke = 0, grant = 0 }: SpecimenAppFrameProps) {
  const [on, setOn] = useState(true);
  const [held, setHeld] = useState(false);
  const [live, setLive] = useState("");

  const set = (next: boolean) => {
    setOn(next);
    setLive(`${title} access ${next ? "restored" : "removed"}.`);
  };

  const r0 = useRef(revoke);
  useEffect(() => {
    if (revoke === r0.current) return;
    r0.current = revoke;
    set(false);
  }, [revoke]);
  const g0 = useRef(grant);
  useEffect(() => {
    if (grant === g0.current) return;
    g0.current = grant;
    set(true);
  }, [grant]);

  const release = () => setHeld(false);

  return (
    <div className={`${P}root`}>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={`${title} access`}
        className={`${P}tie ${P}${on ? "on" : "off"}${held ? ` ${P}held` : ""}`}
        onClick={() => set(!on)}
        onPointerDown={() => setHeld(true)}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onKeyDown={e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) setHeld(true); }}
        onKeyUp={release}
        onBlur={release}
      >
        <span className={`${P}text`} aria-hidden="true">
          <span className={`${P}label`}>{title}</span>
          <span className={`${P}state`}>
            <span className={`${P}word ${P}word-on`}>Allowed</span>
            <span className={`${P}word ${P}word-off`}>Removed</span>
          </span>
        </span>
        <svg className={`${P}thread`} width="96" height="40" viewBox="0 0 96 40" fill="none" aria-hidden="true">
          <circle className={`${P}pin`} cx="3" cy="20" r="3" />
          <g className={`${P}sag`}>
            <path className={`${P}half ${P}half-a`} d="M3 20Q26 26 49 26" />
            <path className={`${P}half ${P}half-b`} d="M49 26Q73 26 96 20" />
          </g>
        </svg>
        <span className={`${P}node`}>
          <span className={`${P}aura`} />
        </span>
      </button>
      <p className={`${P}sr`} aria-live="polite">{live}</p>
    </div>
  );
}
