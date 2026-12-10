// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, MouseEvent } from "react";
import "./AsteriskPermissions.css";
import "../../tokens.css";

const s = {
  root: "maito-asterisk-permissions",
  button: "maito-asterisk-permissions-button",
  chip: "maito-asterisk-permissions-chip",
  aurora: "maito-asterisk-permissions-aurora",
  face: "maito-asterisk-permissions-face",
  seal: "maito-asterisk-permissions-seal",
  dot: "maito-asterisk-permissions-dot",
  arm: "maito-asterisk-permissions-arm",
  window: "maito-asterisk-permissions-window",
  reel: "maito-asterisk-permissions-reel",
  sr: "maito-asterisk-permissions-sr",
};

/** 0 no access · 1 view · 2 edit · 3 admin */
export type AccessLevel = 0 | 1 | 2 | 3;

export type AsteriskPermissionsProps = {
  /** What the level applies to; used as the accessible name. */
  label?: string;
  defaultLevel?: AccessLevel;
  /** Names of the four levels, from no access to admin. */
  levels?: string[];
  onChange?: (level: AccessLevel) => void;
  className?: string;
  style?: CSSProperties;
};

export type AsteriskPermissionsHandle = {
  /** Raises the level one step. */
  raise: () => void;
  /** Lowers the level one step. */
  lower: () => void;
};

export const DEFAULT_LEVELS = ["No access", "View", "Edit", "Admin"];

/** Three strokes: [angle, length]. A bar, a cross, then a six-armed asterisk. */
const ARMS: [number, number][][] = [
  [[0, 0], [0, 0], [0, 0]],
  [[0, 1], [0, 0], [0, 0]],
  [[0, 1], [90, 1], [90, 0]],
  [[-30, 8 / 7], [90, 8 / 7], [30, 8 / 7]],
];

export const AsteriskPermissions = forwardRef<AsteriskPermissionsHandle, AsteriskPermissionsProps>(function AsteriskPermissions(
  { label = "Access", defaultLevel = 1, levels: LEVEL_NAMES = DEFAULT_LEVELS, onChange, className, style },
  ref,
) {
  const [state, setState] = useState({ level: defaultLevel, turn: 0 });
  const current = useRef(state);
  const [message, setMessage] = useState("");

  const set = (next: AccessLevel, dir: 1 | -1) => {
    const prev = current.current;
    if (next === prev.level) return;
    current.current = { level: next, turn: prev.turn + dir };
    setState(current.current);
    setMessage(`${label}: ${LEVEL_NAMES[next].toLowerCase()}`);
    onChange?.(next);
  };
  const step = (dir: 1 | -1) => set(((current.current.level + dir + 4) % 4) as AccessLevel, dir);

  useImperativeHandle(ref, () => ({ raise: () => step(1), lower: () => step(-1) }));

  const onClick = (e: MouseEvent) => step(e.shiftKey ? -1 : 1);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    } else if (/^[0-3]$/.test(e.key)) {
      const next = Number(e.key) as AccessLevel;
      set(next, next > current.current.level ? 1 : -1);
    }
  };

  const { level, turn } = state;

  return (
    <div className={[s.root, className].filter(Boolean).join(" ")} style={style}>
      <button
        type="button"
        className={s.button}
        data-level={level}
        aria-label={`${label}: ${LEVEL_NAMES[level].toLowerCase()}`}
        onClick={onClick}
        onKeyDown={onKeyDown}
      >
        <span className={s.chip} aria-hidden="true">
          <span className={s.aurora} />
          <span className={s.face} />
          <svg className={s.seal} viewBox="-10 -10 20 20" style={{ "--ap-turn": turn } as CSSProperties}>
            <circle className={s.dot} r="2" style={{ opacity: level ? 0 : 1 }} />
            {ARMS[level].map(([angle, len], i) => (
              <line
                key={i}
                className={s.arm}
                x1="-7"
                x2="7"
                style={{ transform: `rotate(${angle}deg) scaleX(${len})`, opacity: len ? 1 : 0, transitionDelay: `${i * 40}ms` }}
              />
            ))}
          </svg>
        </span>
        <span className={s.window} aria-hidden="true">
          <span className={s.reel} style={{ transform: `translateY(${level * -20}px)` }}>
            {LEVEL_NAMES.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </span>
        </span>
      </button>
      <div className={s.sr} aria-live="polite">
        {message}
      </div>
    </div>
  );
});

export default AsteriskPermissions;
