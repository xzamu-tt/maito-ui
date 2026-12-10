// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import "./WindUpRing.css";
import "../../tokens.css";

const p = "maito-wind-up-ring";

export interface WindUpRingProps {
  /** Step names, one loop each. */
  steps?: string[];
  /** Number of steps done, counted from the first. When it changes the ring winds to that many. */
  count?: number;
  /** Accessible name of the ring. */
  label?: string;
  /** Called for each step the press winds (true) or unwinds (false). */
  onToggle?: (index: number, done: boolean) => void;
}

export const DEFAULT_STEPS = ["Sign up", "Add photo", "Invite someone", "Link calendar", "Publish"];

type Pt = [number, number];

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function smooth(pts: Pt[]) {
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i - 1] ?? pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] ?? c;
    d += ` C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d;
}

function loop(i: number) {
  const r = seeded(i * 7919 + 17);
  const rx = 68 + r() * 16, ry = rx * (0.74 + r() * 0.2), tilt = r() * Math.PI;
  const cx = 100 + (r() - 0.5) * 14, cy = 100 + (r() - 0.5) * 14;
  const start = r() * Math.PI * 2, phase = r() * 6;
  const pts: Pt[] = [];
  for (let k = 0; k <= 28; k++) {
    const u = k / 28, t = start + u * (Math.PI * 2 + 0.6);
    const m = (1 + 0.05 * Math.sin(3 * t + phase)) * (1 - 0.07 * u);
    const x = Math.cos(t) * rx * m, y = Math.sin(t) * ry * m;
    pts.push([cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)]);
  }
  return smooth(pts);
}

export function WindUpRing({ steps = DEFAULT_STEPS, count: countProp = 2, label = "Getting started", onToggle }: WindUpRingProps) {
  const total = steps.length;
  const clamp = (n: number) => Math.max(0, Math.min(total, Math.round(n)));
  const [own, setOwn] = useState(countProp);
  const seen = useRef(countProp);
  useEffect(() => {
    if (seen.current === countProp) return;
    seen.current = countProp;
    setOwn(countProp);
  }, [countProp]);

  const count = clamp(own);
  const complete = total > 0 && count === total;
  const paths = useMemo(() => Array.from({ length: total }, (_, i) => loop(i)), [total]);
  const tight = 1 - 0.04 * Math.max(0, count - 1) - (complete ? 0.06 : 0);
  const uid = useId().replace(/:/g, "");

  const text = complete ? `All ${total} steps done` : `${count} of ${total} steps, next: ${steps[count]}`;

  const wind = () => {
    if (complete) {
      setOwn(0);
      for (let i = total - 1; i >= 0; i--) onToggle?.(i, false);
    } else {
      setOwn(count + 1);
      onToggle?.(count, true);
    }
  };

  return (
    <div className={p} data-complete={complete || undefined}>
      <button type="button" className={`${p}-ring`} aria-label={label} aria-describedby={`${uid}-s`} onClick={wind}>
        <svg className={`${p}-coil`} viewBox="0 0 200 200" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-g`} gradientUnits="userSpaceOnUse" x1="24" y1="24" x2="176" y2="176">
              <stop offset="0" className={`${p}-stop-a`} />
              <stop offset=".5" className={`${p}-stop-b`} />
              <stop offset="1" className={`${p}-stop-c`} />
            </linearGradient>
          </defs>
          {paths.map((d, i) => (
            <path key={`g${i}`} className={`${p}-guide`} data-on={i >= count || undefined} d={d} />
          ))}
          {paths.map((d, i) => (
            <g key={`t${i}`} className={`${p}-turn`} style={{ transform: `scale(${i < count ? tight : 1})`, transitionDelay: `${i * 40}ms` }}>
              <path className={`${p}-ink`} data-on={i < count || undefined} d={d} pathLength={1} />
              <path className={`${p}-ink ${p}-aurora`} data-on={i < count || undefined} d={d} pathLength={1} style={{ stroke: `url(#${uid}-g)` }} />
            </g>
          ))}
        </svg>
        <span className={`${p}-value`} aria-hidden="true">
          <span className={`${p}-roll`} style={{ transform: `translateY(${-count}em)` }}>
            {paths.map((_, i) => (
              <span key={i} className={`${p}-num`}>{i}</span>
            ))}
            <span className={`${p}-num`}>
              <svg className={`${p}-check`} viewBox="0 0 24 24">
                <path d="M4.5 12.5l5 5 10-11" />
              </svg>
            </span>
          </span>
        </span>
      </button>
      <span id={`${uid}-s`} className={`${p}-sr`} aria-live="polite">{text}</span>
    </div>
  );
}
