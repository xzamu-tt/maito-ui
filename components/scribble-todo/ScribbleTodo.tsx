// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useState } from "react";
import "./ScribbleTodo.css";
import "../../tokens.css";

const P = "maito-scribble-todo-";

/* seeded jitter, so every stroke shakes the same way on every paint */
function pulse(seed: number) {
  let s = seed * 9301 + 49297;
  return (amp = 1) => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648 - 0.5) * 2 * amp;
}
const f = (n: number) => n.toFixed(1);

/* hand-drawn box: four bent sides and a small gap where it closes */
function box(seed: number) {
  const j = pulse(seed);
  const p = [[3 + j(), 4 + j()], [27 + j(), 3 + j()], [28 + j(), 27 + j()], [3 + j(), 28 + j()], [3.5 + j(0.5), 7.5]];
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 1; i < p.length; i++) {
    const [x0, y0] = p[i - 1], [x1, y1] = p[i];
    d += ` Q${f((x0 + x1) / 2 + j(1.6))} ${f((y0 + y1) / 2 + j(1.6))} ${f(x1)} ${f(y1)}`;
  }
  return d;
}
const BOX = box(3);
const TICK = "M7 15.4 Q10 18.3 12.5 23 Q17 11.2 31 -1";
const STRIKE = "M1 7.6 C30 3.4 62 10.6 99 5.2";

function Aurora({ id, x1, y1, x2, y2 }: { id: string; x1: number; y1: number; x2: number; y2: number }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
      <stop offset="0" className={`${P}s1`} />
      <stop offset="0.3" className={`${P}s2`} />
      <stop offset="1" className={`${P}s3`} />
    </linearGradient>
  );
}

export type ScribbleTodoProps = {
  /** Text of the task. */
  label?: string;
  /** Whether the task is done. */
  checked?: boolean;
  className?: string;
};

export function ScribbleTodo({ label = "Buy flowers", checked = false, className }: ScribbleTodoProps) {
  const [on, setOn] = useState(checked);
  const [live, setLive] = useState("");
  const uid = useId();
  const tickId = `${uid}-tick`, strikeId = `${uid}-strike`;

  useEffect(() => { setOn(checked); }, [checked]);

  const toggle = () => {
    setLive(`${label}: ${on ? "to do" : "done"}`);
    setOn(!on);
  };

  return (
    <div className={className ? `${P}root ${className}` : `${P}root`}>
      <button type="button" role="checkbox" aria-checked={on} onClick={toggle}
        className={on ? `${P}task ${P}done` : `${P}task`}>
        <span className={`${P}box`} aria-hidden="true">
          <svg className={`${P}frame`} viewBox="0 0 30 30"><path d={BOX} className={`${P}ink`} /></svg>
          <span className={`${P}tick`}>
            <span className={`${P}wipe`}>
              <span className={`${P}wipe-in`}>
                <svg viewBox="-8 -8 46 46">
                  <defs><Aurora id={tickId} x1={5} y1={22} x2={31} y2={-1} /></defs>
                  <path d={TICK} className={`${P}ink`} stroke={`url(#${tickId})`} />
                </svg>
              </span>
            </span>
          </span>
        </span>
        <span className={`${P}text`}>
          <span className={`${P}label`}>{label}</span>
          <span className={`${P}strike`} aria-hidden="true">
            <span className={`${P}wipe`}>
              <span className={`${P}wipe-in`}>
                <svg viewBox="0 0 100 14" preserveAspectRatio="none">
                  <defs><Aurora id={strikeId} x1={-20} y1={7} x2={100} y2={7} /></defs>
                  <path d={STRIKE} className={`${P}ink`} stroke={`url(#${strikeId})`} />
                </svg>
              </span>
            </span>
          </span>
        </span>
      </button>
      <p className={`${P}sr`} aria-live="polite">{live}</p>
    </div>
  );
}
