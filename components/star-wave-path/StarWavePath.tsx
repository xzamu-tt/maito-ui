// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import "./StarWavePath.css";
import "../../tokens.css";

export type WaveStep = { label: string };

export type StarWavePathProps = {
  /** The steps, in order. The last one is the finish line. */
  steps?: WaveStep[];
  /** Index of the current step. Reaching the last step completes the path. */
  step?: number;
  /** "error" tips the star over the current step. */
  status?: "active" | "error";
  /** Accessible name of the step list. */
  label?: string;
  className?: string;
};

export const DEFAULT_STEPS: WaveStep[] = [{ label: "Account" }, { label: "Team" }, { label: "Payment" }, { label: "Done" }];

const H = 92;
const MID = 70;
const AMP = 9;
const PAD = 36;
const STAR = 40;
const THICK = 10;
const RADIUS = STAR * 0.4;

/** Spring that carries the star: slightly under-damped, so it overshoots and rocks back. */
const STIFFNESS = 170;
const DAMPING = 18;
const CROUCH_PX = 5;
const CROUCH_MS = 110;

const STAR_PATH = (() => {
  const pts: string[] = [];
  for (let k = 0; k < 10; k++) {
    const a = ((-90 + k * 36) * Math.PI) / 180;
    const r = k % 2 ? 18 : 37;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
})();

type Geometry = ReturnType<typeof buildGeometry>;

/** A tapered wave whose stops alternate between trough and crest, so the star rides up and down between them. */
function buildGeometry(width: number, count: number) {
  const x0 = 4;
  const x1 = Math.max(x0 + 1, width - 4);
  const gap = (width - PAD * 2) / Math.max(1, count - 1);
  const yAt = (x: number) => MID - AMP * Math.cos((Math.PI * (x - PAD)) / gap);
  const thickAt = (x: number) => THICK - (THICK - 3) * ((x - x0) / (x1 - x0));

  const xs: number[] = [];
  for (let x = x0; x < x1; x += 2) xs.push(x);
  xs.push(x1);

  const top: string[] = [];
  const bottom: string[] = [];
  xs.forEach((x, i) => {
    const a = xs[Math.max(0, i - 1)];
    const b = xs[Math.min(xs.length - 1, i + 1)];
    const dx = b - a;
    const dy = yAt(b) - yAt(a);
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const h = thickAt(x) / 2;
    const y = yAt(x);
    top.push(`${(x - nx * h).toFixed(1)} ${(y - ny * h).toFixed(1)}`);
    bottom.push(`${(x + nx * h).toFixed(1)} ${(y + ny * h).toFixed(1)}`);
  });
  const r0 = thickAt(x0) / 2;
  const r1 = thickAt(x1) / 2;
  const ribbon =
    `M${top[0]}L${top.slice(1).join("L")}` +
    `A${r1} ${r1} 0 0 1 ${bottom[bottom.length - 1]}` +
    `L${bottom.slice(0, -1).reverse().join("L")}` +
    `A${r0} ${r0} 0 0 1 ${top[0]}Z`;
  const stops = Array.from({ length: count }, (_, i) => PAD + i * gap);
  /** Degrees of roll per pixel: true rolling, rounded so the star stands upright on every stop. */
  const roll = (Math.max(1, Math.round(((gap / RADIUS) * 180) / Math.PI / 72)) * 72) / gap;
  return { ribbon, yAt, thickAt, stops, roll, width, x0, x1 };
}

export function StarWavePath({
  steps = DEFAULT_STEPS,
  step = 1,
  status = "active",
  label = "Setup progress",
  className,
}: StarWavePathProps) {
  const count = Math.max(1, steps.length);
  const clamp = (n: number) => Math.min(count - 1, Math.max(0, Math.round(n)));

  const [current, setCurrent] = useState(clamp(step));
  const [reached, setReached] = useState(current);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    setCurrent(Math.min(count - 1, Math.max(0, Math.round(step))));
  }, [step, count]);

  const finished = current === count - 1;
  const failing = status === "error" && !finished;

  const stageRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<SVGSVGElement>(null);
  const coverRef = useRef<SVGRectElement>(null);
  const sim = useRef({ x: 0, v: 0, placed: false, geo: null as Geometry | null, reached: -1 });
  const uid = useId().replace(/:/g, "");

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      setWidth((prev) => (Math.abs(prev - w) >= 1 ? w : prev));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const geo = useMemo(() => (width > 0 ? buildGeometry(width, count) : null), [width, count]);

  useLayoutEffect(() => {
    if (!geo) return;
    const s = sim.current;
    const place = (raw: number) => {
      const x = Math.min(geo.x1, Math.max(geo.x0, raw));
      const y = geo.yAt(x) - geo.thickAt(x) / 2 - 2 - RADIUS * 0.809 - STAR / 2;
      if (starRef.current) starRef.current.style.transform = `translate(${(x - STAR / 2).toFixed(2)}px, ${y.toFixed(2)}px)`;
      if (bodyRef.current) bodyRef.current.style.transform = `rotate(${((x - PAD) * geo.roll).toFixed(2)}deg)`;
      if (coverRef.current) coverRef.current.style.transform = `translateX(${(x - geo.width).toFixed(2)}px)`;
      let idx = -1;
      for (const stop of geo.stops) if (stop <= x + 2) idx++;
      if (idx !== s.reached) {
        s.reached = idx;
        setReached(idx);
      }
    };

    const target = geo.stops[current];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!s.placed || s.geo !== geo || still) {
      s.placed = true;
      s.geo = geo;
      s.x = target;
      s.v = 0;
      place(target);
      return;
    }
    if (Math.abs(s.x - target) < 0.5 && Math.abs(s.v) < 4) return;

    // Anticipation: from rest, lean a few pixels the other way before leaving. Mid-flight, just retarget.
    const now = performance.now();
    const fromRest = Math.abs(s.v) < 40;
    const crouch = s.x - Math.sign(target - s.x) * CROUCH_PX;
    const holdUntil = fromRest ? now + CROUCH_MS : 0;
    let last = now;
    let raf = 0;
    const tick = (t: number) => {
      const dt = Math.min(0.032, (t - last) / 1000);
      last = t;
      const goal = t < holdUntil ? crouch : target;
      for (let n = 0; n < 2; n++) {
        const h = dt / 2;
        s.v += (-STIFFNESS * (s.x - goal) - DAMPING * s.v) * h;
        s.x += s.v * h;
      }
      if (t >= holdUntil && Math.abs(s.x - target) < 0.3 && Math.abs(s.v) < 4) {
        s.x = target;
        s.v = 0;
        place(target);
        return;
      }
      place(s.x);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [geo, current]);

  const here = steps[current] ?? { label: "" };
  const announce = finished
    ? "All steps complete"
    : failing
      ? `Step ${current + 1} of ${count}: ${here.label} needs attention`
      : `Step ${current + 1} of ${count}: ${here.label}`;

  const classes = ["maito-star-wave-path", failing ? "maito-star-wave-path-error" : "", className ?? ""].filter(Boolean).join(" ");

  return (
    <div className={classes}>
      <div className="maito-star-wave-path-stage" ref={stageRef} style={{ height: H }}>
        {geo && (
          <svg className="maito-star-wave-path-wave" width={width} height={H} aria-hidden="true">
            <defs>
              <linearGradient id={`maito-swp-g-${uid}`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={width} y2={0}>
                <stop className="maito-star-wave-path-g0" offset="0" />
                <stop className="maito-star-wave-path-g1" offset=".5" />
                <stop className="maito-star-wave-path-g2" offset="1" />
              </linearGradient>
              <mask id={`maito-swp-m-${uid}`} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={H}>
                <rect ref={coverRef} className="maito-star-wave-path-cover" x={0} y={0} width={width} height={H} fill="#fff" />
              </mask>
            </defs>
            <path className="maito-star-wave-path-rest" d={geo.ribbon} />
            <path d={geo.ribbon} fill={`url(#maito-swp-g-${uid})`} mask={`url(#maito-swp-m-${uid})`} />
            {geo.stops.map((x, i) => (
              <circle
                key={i}
                className={i <= reached ? "maito-star-wave-path-dot maito-star-wave-path-is-lit" : "maito-star-wave-path-dot"}
                cx={x}
                cy={geo.yAt(x)}
                r={4}
              />
            ))}
          </svg>
        )}

        <div className="maito-star-wave-path-star" ref={starRef} style={{ width: STAR, height: STAR, opacity: geo ? 1 : 0 }} aria-hidden="true">
          <div className="maito-star-wave-path-tilt">
            <svg className="maito-star-wave-path-body" ref={bodyRef} viewBox="0 0 100 100">
              <path d={STAR_PATH} />
            </svg>
          </div>
        </div>
      </div>

      <ol className="maito-star-wave-path-stops" aria-label={label}>
        {steps.map((s, i) => {
          const state = i < current ? "completed" : i === current ? (failing ? "needs attention" : finished ? "completed" : "current") : "not started";
          const tone = [
            "maito-star-wave-path-stop",
            i <= reached ? "maito-star-wave-path-is-lit" : "",
            i === current ? "maito-star-wave-path-is-here" : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <li key={i} className="maito-star-wave-path-item" style={geo ? { left: geo.stops[i] } : undefined}>
              <button type="button" className={tone} aria-current={i === current ? "step" : undefined} onClick={() => setCurrent(i)}>
                <span className="maito-star-wave-path-text">{s.label}</span>
                <span className="maito-star-wave-path-sr">, {state}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <p className="maito-star-wave-path-sr" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}

export default StarWavePath;
