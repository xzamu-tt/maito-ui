// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import "./RidgelineStepper.css";
import "../../tokens.css";

export interface RidgelineStepperProps {
  /** How many steps (peaks), from 3 to 7. */
  steps?: number;
  /** The current step, 1-based. */
  step?: number;
  /** One short name per step. */
  labels?: string[];
  /** Called with the new 1-based step. */
  onStepChange?: (step: number) => void;
}

export const DEFAULT_LABELS = ["Account", "Profile", "Plan", "Payment", "Review", "Invite", "Launch"];
const HF = [0.74, 0.58, 0.93, 0.66, 1, 0.61, 0.85];
const PW = 140, PAD = 24, B = 112, VH = 116, TOP = 14;
const STIFF = 150, DAMP = 15, KICK = 1.7;

type P = [number, number];
type Peak = { a: P; b: P; s: P; n1: P; n2: P; e: P; j: P };

const lerp = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const pts = (list: P[]) => list.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));

/** One peak: a sheer cliff on the left, a notched slope to the right. `j` is where the next cliff cuts the slope. */
function makePeak(i: number, last: boolean): Peak {
  const x0 = PAD + i * PW;
  const s: P = [x0 + 16, B - (B - TOP) * HF[i % HF.length]];
  const a: P = [x0 + 3, B];
  const b: P = [x0 + 12, s[1] + 12];
  const e: P = [x0 + PW + 34, B];
  const n1 = lerp(s, e, 0.42);
  n1[1] -= 6;
  const n2: P = [n1[0] + 4, n1[1] + 10];
  const j = last ? e : lerp(n2, e, (x0 + PW + 10 - n2[0]) / (e[0] - n2[0]));
  return { a, b, s, n1, n2, e, j };
}

function pointAt(path: P[], t: number): P {
  const segs: number[] = [];
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    segs.push(l);
    total += l;
  }
  let d = t * total;
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i] || i === segs.length - 1) return lerp(path[i], path[i + 1], segs[i] ? Math.min(1, d / segs[i]) : 1);
    d -= segs[i];
  }
  return path[path.length - 1];
}

/** Where the marker stands for a position in step units; it may run a little past either end. */
function spot(peaks: Peak[], pos: number): P {
  const n = peaks.length;
  if (pos <= 0) return lerp(peaks[0].s, peaks[0].b, Math.min(1, -pos * 3));
  if (pos >= n - 1) return lerp(peaks[n - 1].s, peaks[n - 1].n1, Math.min(1, (pos - n + 1) * 2));
  const i = Math.floor(pos), p = peaks[i], q = peaks[i + 1];
  return pointAt([p.s, p.n1, p.n2, p.j, q.b, q.s], pos - i);
}

export function RidgelineStepper({
  steps = 5,
  step = 3,
  labels = DEFAULT_LABELS,
  onStepChange,
}: RidgelineStepperProps) {
  const n = clamp(steps, 3, 7);
  const [cur, setCur] = useState(() => clamp(step, 1, n) - 1);
  const [focus, setFocus] = useState(cur);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const dotRef = useRef<SVGGElement>(null);
  const trailRef = useRef<SVGRectElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const motion = useRef({ pos: cur, vel: 0, target: cur, raf: 0, last: 0 });

  const peaks = Array.from({ length: n }, (_, i) => makePeak(i, i === n - 1));
  const peaksRef = useRef(peaks);
  peaksRef.current = peaks;
  const W = PAD + n * PW + 40;
  const ridge: P[] = [peaks[0].a];
  peaks.forEach((p) => ridge.push(p.b, p.s, p.n1, p.n2, p.j));
  const rest = spot(peaks, cur);

  useEffect(() => {
    setCur(clamp(step, 1, n) - 1);
  }, [step, n]);

  useEffect(() => {
    const m = motion.current;
    const place = () => {
      const p = spot(peaksRef.current, m.pos);
      dotRef.current?.setAttribute("transform", `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)})`);
      trailRef.current?.setAttribute("width", Math.max(0, p[0]).toFixed(2));
    };
    m.target = cur;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || m.pos === cur) {
      cancelAnimationFrame(m.raf);
      m.raf = 0;
      m.pos = cur;
      m.vel = 0;
      place();
      return;
    }
    if (m.raf) return; // already moving: the spring turns toward the new target from where it is
    m.vel = cur > m.pos ? -KICK : KICK; // anticipation: a small step back before the walk
    m.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - m.last) / 1000);
      m.last = now;
      m.vel += (STIFF * (m.target - m.pos) - DAMP * m.vel) * dt;
      m.pos += m.vel * dt;
      if (Math.abs(m.target - m.pos) < 0.002 && Math.abs(m.vel) < 0.02) {
        m.pos = m.target;
        m.vel = 0;
        m.raf = 0;
      } else m.raf = requestAnimationFrame(tick);
      place();
    };
    m.raf = requestAnimationFrame(tick);
  }, [cur, n]);

  useEffect(() => {
    const m = motion.current;
    return () => {
      cancelAnimationFrame(m.raf);
      m.raf = 0;
    };
  }, []);

  const go = (i: number) => {
    if (i > cur + 1 || i === cur) return;
    setCur(i);
    onStepChange?.(i + 1);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const next = { ArrowRight: focus + 1, ArrowLeft: focus - 1, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const f = Math.max(0, Math.min(n - 1, next));
    setFocus(f);
    btns.current[f]?.focus();
  };

  const status = (i: number) => (i < cur ? "done" : i === cur ? "now" : "later");
  const names = Array.from({ length: n }, (_, i) => labels[i] ?? `Step ${i + 1}`);

  return (
    <div className={`maito-ridgeline-stepper-root${n > 5 ? " maito-ridgeline-stepper-crowded" : ""}`}>
      <svg className="maito-ridgeline-stepper-svg" viewBox={`0 0 ${W} ${VH}`} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`${uid}-aurora`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" className="maito-ridgeline-stepper-stop-a" />
            <stop offset="0.38" className="maito-ridgeline-stepper-stop-b" />
            <stop offset="0.76" className="maito-ridgeline-stepper-stop-c" />
            <stop offset="1" className="maito-ridgeline-stepper-stop-d" />
          </linearGradient>
          <clipPath id={`${uid}-trail`}>
            <rect ref={trailRef} x="0" y="0" width={rest[0].toFixed(2)} height={VH} />
          </clipPath>
        </defs>
        {peaks.map((p, i) => {
          const from = i === 0 ? p.a : peaks[i - 1].j;
          return (
            <polygon
              key={i}
              className={`maito-ridgeline-stepper-glow${i === cur ? " maito-ridgeline-stepper-glow-on" : ""}`}
              points={pts([from, p.b, p.s, p.n1, p.n2, p.j, [p.j[0], B], [from[0], B]])}
              fill={`url(#${uid}-aurora)`}
            />
          );
        })}
        <polyline className="maito-ridgeline-stepper-ridge" points={pts(ridge)} />
        <polyline className="maito-ridgeline-stepper-ridge maito-ridgeline-stepper-trail" points={pts(ridge)} clipPath={`url(#${uid}-trail)`} />
        <g ref={dotRef} transform={`translate(${rest[0].toFixed(2)} ${rest[1].toFixed(2)})`}>
          <circle className="maito-ridgeline-stepper-dot" r="6.5" />
        </g>
      </svg>
      <div
        className="maito-ridgeline-stepper-steps"
        role="list"
        aria-label="Progress"
        style={{ left: `${(PAD / W) * 100}%`, width: `${((n * PW) / W) * 100}%` }}
        onKeyDown={onKey}
      >
        {names.map((name, i) => {
          const st = status(i);
          return (
            <div role="listitem" key={i} className="maito-ridgeline-stepper-item">
              <button
                ref={(el) => {
                  btns.current[i] = el;
                }}
                type="button"
                className={`maito-ridgeline-stepper-btn maito-ridgeline-stepper-btn-${st}`}
                tabIndex={i === focus ? 0 : -1}
                aria-current={st === "now" ? "step" : undefined}
                aria-disabled={i > cur + 1 || st === "now" ? true : undefined}
                aria-label={`${name}, step ${i + 1}${st === "done" ? ", done" : st === "now" ? ", current" : ""}`}
                onFocus={() => setFocus(i)}
                onClick={() => go(i)}
              >
                <span className="maito-ridgeline-stepper-label">{name}</span>
              </button>
            </div>
          );
        })}
      </div>
      <p className="maito-ridgeline-stepper-sr" aria-live="polite">
        {`Step ${cur + 1} of ${n}: ${names[cur]}`}
      </p>
    </div>
  );
}
