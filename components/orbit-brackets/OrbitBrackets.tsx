// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import "./OrbitBrackets.css";
import "../../tokens.css";

export type OrbitBracketsProps = {
  /** Progress from 0 to 100; at 100 the brackets close into a ring. */
  progress?: number;
  className?: string;
};

const R1 = 70;
const R2 = 86;
const HALF = 110;
const PAIRS = [-45, 135];

const lenOf = (p: number) => (p >= 100 ? 180 : 20 + (70 * p) / 100);
const outerOf = (l: number) => (l <= 90 ? l * 0.55 : 49.5 + ((l - 90) / 90) * 130.5);
const arc = (at: number, len: number) => ({
  strokeDasharray: `${len} ${360 - len + 0.01}`,
  transform: `rotate(${at - len / 2}deg)`,
});

export function OrbitBrackets({ progress = 64, className = "" }: OrbitBracketsProps) {
  const gid = "maito-orbit-brackets-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const p = Math.max(0, Math.min(100, Math.round(progress)));
  const done = p >= 100;

  /* one spring loop drives the turn, the arc length and the rolling number */
  const [view, setView] = useState({ a: 0, l: lenOf(p), n: p });
  const sim = useRef({ a: 0, va: 0, ta: 0, l: lenOf(p), vl: 0, tl: lenOf(p), n: p, tn: p });
  const raf = useRef(0);
  const lastP = useRef(p);
  const root = useRef<HTMLDivElement>(null);

  const run = () => {
    if (raf.current) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      const s = sim.current;
      s.va += (-90 * (s.a - s.ta) - 14 * s.va) * dt;
      s.a += s.va * dt;
      s.vl += (-120 * (s.l - s.tl) - 16 * s.vl) * dt;
      s.l += s.vl * dt;
      s.n += (s.tn - s.n) * (1 - Math.exp(-dt * 9));
      const rest =
        Math.abs(s.a - s.ta) < 0.05 && Math.abs(s.va) < 0.05 &&
        Math.abs(s.l - s.tl) < 0.05 && Math.abs(s.vl) < 0.05 &&
        Math.abs(s.n - s.tn) < 0.4;
      if (rest) {
        s.a = s.ta; s.l = s.tl; s.n = s.tn; s.va = 0; s.vl = 0;
        raf.current = 0;
      } else {
        raf.current = requestAnimationFrame(tick);
      }
      setView({ a: s.a, l: s.l, n: s.n });
    };
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    const s = sim.current;
    s.ta += (p - lastP.current) * 3.6;
    lastP.current = p;
    s.tl = lenOf(p);
    s.tn = p;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      s.a = s.ta; s.l = s.tl; s.n = s.tn;
      setView({ a: s.a, l: s.l, n: s.n });
    } else {
      run();
    }
  }, [p]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  /* the brackets turn to face the pointer, or the spot that was tapped */
  const aim = (e: { clientX: number; clientY: number }) => {
    if (done || !root.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = root.current.getBoundingClientRect();
    const to = (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI + 45;
    const s = sim.current;
    const d = ((((to - s.ta) % 180) + 270) % 180) - 90;
    if (Math.abs(d) > 2) {
      s.ta += d;
      run();
    }
  };

  const l = Math.max(0, Math.min(180, view.l));

  return (
    <div
      ref={root}
      className={`maito-orbit-brackets ${className}`}
      data-state={done ? "done" : "working"}
      role="progressbar"
      aria-label="Progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={p}
      onPointerMove={(e) => e.pointerType === "mouse" && aim(e)}
      onClick={aim}
    >
      <div className="maito-orbit-brackets-disc" aria-hidden="true">
        <span className="maito-orbit-brackets-num">{Math.round(view.n)}</span>
        <span className="maito-orbit-brackets-unit">%</span>
      </div>
      <svg className="maito-orbit-brackets-orbit" viewBox={`${-HALF} ${-HALF} ${HALF * 2} ${HALF * 2}`} aria-hidden="true">
        <defs>
          <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={-R2} y1={-R2} x2={R2} y2={R2}>
            <stop offset="0" className="maito-orbit-brackets-stop-a" />
            <stop offset="0.3" className="maito-orbit-brackets-stop-b" />
            <stop offset="0.68" className="maito-orbit-brackets-stop-c" />
            <stop offset="1" className="maito-orbit-brackets-stop-d" />
          </linearGradient>
        </defs>
        <circle className="maito-orbit-brackets-wave" r={R2} stroke={`url(#${gid})`} />
        <g className="maito-orbit-brackets-ring">
          <g className="maito-orbit-brackets-spin" style={{ transform: `rotate(${view.a}deg)` }}>
            {PAIRS.map((at) => (
              <g key={at}>
                <circle className="maito-orbit-brackets-arc maito-orbit-brackets-inner" pathLength={360} r={R1} style={arc(at, l)} />
                <circle className="maito-orbit-brackets-arc maito-orbit-brackets-outer" pathLength={360} r={R2} style={arc(at, outerOf(l))} />
              </g>
            ))}
          </g>
          <g className="maito-orbit-brackets-aurora" stroke={`url(#${gid})`}>
            <circle className="maito-orbit-brackets-arc" r={R1} />
            <circle className="maito-orbit-brackets-arc" r={R2} />
          </g>
        </g>
      </svg>
      <span className="maito-orbit-brackets-sr" aria-live="polite">{done ? "Finished" : ""}</span>
    </div>
  );
}
