// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import "./VineForm.css";
import "../../tokens.css";

export type VineFormProps = {
  /** Thin or thick vine strokes. */
  stroke?: "fine" | "bold";
  /** Counter: each change fills the field with a sample handle. */
  fill?: number;
  /** Counter: each change clears the field. */
  clear?: number;
};

const P = "maito-vine-form";
const VALID = /^[a-z0-9_]{3,}$/;
const SAMPLE = "alexk";

type V = [number, number];
const SEGS: [V, V, V, V][] = [
  [[26, 86], [26, 50], [60, 36], [104, 44]],
  [[104, 44], [148, 52], [180, 58], [222, 38]],
  [[222, 38], [246, 26], [262, 22], [276, 20]],
];
const STEM = SEGS.map((s, i) => `${i ? "" : `M${s[0][0]} ${s[0][1]}`}C${s[1][0]} ${s[1][1]} ${s[2][0]} ${s[2][1]} ${s[3][0]} ${s[3][1]}`).join("");
const at = (s: [V, V, V, V], t: number, a: 0 | 1) => {
  const u = 1 - t;
  return u * u * u * s[0][a] + 3 * u * u * t * s[1][a] + 3 * u * t * t * s[2][a] + t * t * t * s[3][a];
};
const leafPath = (L: number) => `M0 0C${L * 0.28} ${-L * 0.4} ${L * 0.72} ${-L * 0.34} ${L} 0C${L * 0.68} ${L * 0.3} ${L * 0.3} ${L * 0.34} 0 0Z`;

/* [segment, t, length] — leaves alternate sides along the stem */
const SPOTS: [number, number, number][] = [[0, 0.5, 17], [0, 0.88, 13], [1, 0.3, 19], [1, 0.68, 13], [2, 0.15, 16], [2, 0.7, 11]];
const LEAVES = SPOTS.map(([si, t, L], i) => {
  const s = SEGS[si];
  const x = at(s, t, 0), y = at(s, t, 1);
  const tan = (Math.atan2(at(s, t + 0.02, 1) - y, at(s, t + 0.02, 0) - x) * 180) / Math.PI;
  return { x: x.toFixed(1), y: y.toFixed(1), rot: (tan + (i % 2 ? 46 : -50)).toFixed(1), d: leafPath(L), delay: Math.round(150 + (x / 300) * 420) + i * 25 };
});
const TIP = { x: 276, y: 20, rot: -34, d: leafPath(27), delay: 640 };

export function VineForm({ stroke = "fine", fill = 0, clear = 0 }: VineFormProps) {
  const uid = "vf" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const [value, setValue] = useState("");
  const f = useRef(fill), c = useRef(clear);
  useEffect(() => { if (fill !== f.current) { f.current = fill; setValue(SAMPLE); } }, [fill]);
  useEffect(() => { if (clear !== c.current) { c.current = clear; setValue(""); } }, [clear]);

  const ok = VALID.test(value);
  const cls = P + (ok ? ` ${P}-on` : "") + (stroke === "bold" ? ` ${P}-bold` : "");

  return (
    <div className={cls}>
      <div className={`${P}-wrap`}>
        <div className={`${P}-clip`} aria-hidden="true">
          <svg className={`${P}-vine`} viewBox="0 0 300 86">
            <defs>
              <linearGradient id={`${uid}-a`} x1="0" y1="1" x2="1" y2="0">
                <stop offset="0" className={`${P}-s0`} />
                <stop offset=".3" className={`${P}-s1`} />
                <stop offset=".68" className={`${P}-s2`} />
                <stop offset="1" className={`${P}-s3`} />
              </linearGradient>
            </defs>
            <path className={`${P}-stem`} d={STEM} />
            {LEAVES.map((l, i) => (
              <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.rot})`}>
                <path className={`${P}-leaf`} d={l.d} style={{ ["--vf-d" as string]: `${l.delay}ms` }} />
              </g>
            ))}
          </svg>
        </div>
        <div className={`${P}-field`}>
          <label className={`${P}-label`} htmlFor={`${uid}-i`}>Handle</label>
          <input
            className={`${P}-input`}
            id={`${uid}-i`}
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={20}
            aria-invalid={value !== "" && !ok}
          />
        </div>
        <svg className={`${P}-tipbox`} viewBox="0 0 300 86" aria-hidden="true">
          <g transform={`translate(${TIP.x} ${TIP.y}) rotate(${TIP.rot})`}>
            <path className={`${P}-leaf ${P}-tip`} d={TIP.d} fill={`url(#${uid}-a)`} style={{ ["--vf-d" as string]: `${TIP.delay}ms` }} />
          </g>
        </svg>
      </div>
      <div className={`${P}-live`} aria-live="polite">{ok ? "Handle is valid" : ""}</div>
    </div>
  );
}
