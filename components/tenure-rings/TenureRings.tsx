// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import "./TenureRings.css";
import "../../tokens.css";

const P = "maito-tenure-rings-";

/* simulated activity per year */
export const DEFAULT_VALUES = [34, 52, 41, 136, 88, 47, 97, 71, 118, 64, 92, 125, 58, 103, 79, 112, 69, 94];
const VISIBLE = 12;
export const DEFAULT_START_YEAR = 2021;
const CORE_R = 7, GAP = 3, POINTS = 144;

type Ring = { t: number; rc: number; outer: number; nat: { d: string; len: number }; ex: { d: string; len: number } };

const wobble = (i: number, th: number, r: number) => {
  const a = 1.2 + r * 0.02;
  return a * (0.55 * Math.sin(2 * th + i * 0.21 + 0.7) + 0.3 * Math.sin(3 * th + i * 0.15 + 2.1) + 0.2 * Math.sin(5 * th + i * 0.33 + 4));
};
const ringPath = (i: number, r0: number, organic: boolean) => {
  let d = "", len = 0, px = 0, py = 0, x0 = 0, y0 = 0;
  for (let k = 0; k < POINTS; k++) {
    const th = -Math.PI / 2 + (k / POINTS) * Math.PI * 2;
    const r = r0 + (organic ? wobble(i, th, r0) : 0);
    const x = 100 + Math.cos(th) * r, y = 100 + Math.sin(th) * r;
    if (k) len += Math.hypot(x - px, y - py); else { x0 = x; y0 = y; }
    d += (k ? "L" : "M") + x.toFixed(2) + " " + y.toFixed(2);
    px = x; py = y;
  }
  len += Math.hypot(x0 - px, y0 - py);
  return { d: d + "Z", len };
};
const buildRings = (values: number[]): Ring[] => {
  let cursor = CORE_R + GAP;
  return values.map((v, i) => {
    const t = 3 + Math.min(8, (8 * v) / 160), rc = cursor + t / 2, outer = cursor + t;
    cursor += t + GAP;
    return { t, rc, outer, nat: ringPath(i, rc, true), ex: ringPath(i, rc, false) };
  });
};

type Vars = CSSProperties & Record<`--${string}`, string>;

export type TenureRingsProps = {
  /** Wavy tree-ring contour or exact circles. */
  mode?: "natural" | "exact";
  /** Number of years, one ring each. */
  years?: number;
  /** How far the current year has run, in percent. */
  progress?: number;
  /** Activity per year, oldest first; one ring each. */
  values?: number[];
  /** Year of the first ring. */
  startYear?: number;
};

export function TenureRings({ mode = "natural", years = 6, progress = 60, values = DEFAULT_VALUES, startYear = DEFAULT_START_YEAR }: TenureRingsProps) {
  const VALUES = values;
  const MAX = Math.max(1, values.length);
  const START_YEAR = startYear;
  const RINGS = useMemo(() => buildRings(values), [values]);
  const scaleFor = (n: number) => Math.min(1.5, 90 / RINGS[n - 1].outer);
  const count = Math.max(1, Math.min(MAX, Math.round(years)));
  const prog = Math.max(0, Math.min(100, progress)) / 100;
  const merged = Math.max(0, count - VISIBLE);
  const gid = useId();
  const [picked, setPicked] = useState<number | null>(null);
  const active = picked !== null && picked >= merged && picked < count ? picked : null;
  const target = active === null ? count : VALUES[active];
  const [shown, setShown] = useState(target);
  const shownRef = useRef(target);
  const first = useRef(count);
  const embRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const ringsRef = useRef<SVGGElement>(null);

  /* the number rolls from wherever it is to the new value, then the loop stops */
  useEffect(() => {
    const from = shownRef.current;
    if (from === target) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { shownRef.current = target; setShown(target); return; }
    let raf = 0, t0 = 0;
    const step = (now: number) => {
      if (!t0) t0 = now;
      const p = Math.min(1, (now - t0) / 360), e = 1 - Math.pow(1 - p, 4);
      const v = Math.round(from + (target - from) * e);
      shownRef.current = v;
      setShown(v);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  const hit = (ev: { clientX: number; clientY: number }, reach: number) => {
    const svg = svgRef.current, g = ringsRef.current;
    if (!svg || !g) return null;
    const rect = svg.getBoundingClientRect(), k = 200 / rect.width;
    const s = new DOMMatrixReadOnly(getComputedStyle(g).transform).a || 1;
    const rho = Math.hypot((ev.clientX - rect.left) * k - 100, (ev.clientY - rect.top) * k - 100) / s;
    let best: number | null = null, bd = reach;
    for (let i = merged; i < count; i++) {
      const d = Math.abs(rho - RINGS[i].rc) - RINGS[i].t / 2;
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  };
  /* a mouse picks on press or hover; a finger taps (nearest ring) or scrubs sideways, and a vertical swipe scrolls */
  const onPoint = (ev: PointerEvent) => { if (ev.pointerType === "mouse") setPicked(hit(ev, 3)); };
  const onMove = (ev: PointerEvent) => setPicked(hit(ev, ev.pointerType === "mouse" ? 3 : Infinity));
  const onTap = (ev: MouseEvent) => { if (ev.detail) setPicked(hit(ev, Infinity)); };

  useEffect(() => {
    if (picked === null) return;
    const outside = (ev: globalThis.PointerEvent) => { if (!embRef.current?.contains(ev.target as Node)) setPicked(null); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [picked]);

  const onKey = (ev: KeyboardEvent) => {
    let next: number | null;
    if (ev.key === "ArrowRight" || ev.key === "ArrowUp") next = active === null ? merged : Math.min(count - 1, active + 1);
    else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") next = active === null ? count - 1 : Math.max(merged, active - 1);
    else if (ev.key === "Home") next = merged;
    else if (ev.key === "End") next = count - 1;
    else if (ev.key === "Escape") next = null;
    else return;
    ev.preventDefault();
    setPicked(next);
  };

  const idx = active ?? count - 1;
  const unit = count === 1 ? "year" : "years";

  return (
    <div className={`${P}root`}>
      <div
        ref={embRef}
        className={`${P}emb`}
        role="slider"
        tabIndex={0}
        aria-label="Activity per year"
        aria-orientation="horizontal"
        aria-valuemin={merged}
        aria-valuemax={count - 1}
        aria-valuenow={idx}
        aria-valuetext={`${START_YEAR + idx}, ${VALUES[idx]}`}
        onPointerDown={onPoint}
        onPointerMove={onMove}
        onClick={onTap}
        onPointerLeave={ev => { if (ev.pointerType === "mouse" && document.activeElement !== embRef.current) setPicked(null); }}
        onBlur={() => setPicked(null)}
        onKeyDown={onKey}
      >
        <svg ref={svgRef} viewBox="0 0 200 200" aria-hidden="true" className={`${P}svg ${P}${mode}${active !== null ? ` ${P}focus` : ""}`}>
          <defs>
            <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1="30" y1="20" x2="170" y2="180">
              <stop offset="0" className={`${P}stop-a`} />
              <stop offset=".5" className={`${P}stop-b`} />
              <stop offset="1" className={`${P}stop-c`} />
            </linearGradient>
          </defs>
          <g ref={ringsRef} className={`${P}rings`} style={{ "--s": scaleFor(count).toFixed(3) } as Vars}>
            <circle className={`${P}core`} cx="100" cy="100" r="4" />
            {RINGS.slice(0, count).map((r, i) => {
              /* the picked ring lifts; inner rings draw in, outer rings make room */
              const gap = active === null ? 0 : i - active;
              const k = active === null ? 1 : gap === 0 ? 1.045 : gap < 0 ? 0.985 : 1 + 0.02 / gap;
              const cls = [
                `${P}ring`,
                i === count - 1 ? `${P}current` : `${P}done`,
                i < merged && `${P}merged`,
                i === merged - 1 && `${P}mass`,
                i === active && `${P}active`,
              ].filter(Boolean).join(" ");
              return (
                <g key={i} className={cls} style={{ "--d": `${i < first.current ? 60 + (i - Math.max(0, first.current - VISIBLE)) * 40 : 0}ms` } as Vars}>
                  <g className={`${P}lift`} style={{ transform: `scale(${k})`, transitionDelay: `${Math.min(4, Math.abs(gap)) * 30}ms` }}>
                    <circle className={`${P}fill`} cx="100" cy="100" r={r.outer} />
                    {(["nat", "ex"] as const).map(m => {
                      const dash = { strokeDasharray: `${(prog * r[m].len).toFixed(2)} ${(r[m].len * 2).toFixed(2)}` };
                      const last = i === count - 1;
                      return (
                        <g key={m} className={`${P}${m}`}>
                          <g className={`${P}face`}>
                            <path d={r[m].d} className={`${P}dots`} />
                            <path d={r[m].d} strokeWidth={r.t.toFixed(2)} className={`${P}arc`} style={dash} />
                            <path d={r[m].d} strokeWidth={r.t.toFixed(2)} className={`${P}full`} />
                          </g>
                          <path d={r[m].d} strokeWidth={r.t.toFixed(2)} stroke={`url(#${gid})`} className={`${P}glow`} style={last ? dash : undefined} />
                        </g>
                      );
                    })}
                  </g>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <div className={`${P}value${active !== null ? ` ${P}on` : ""}`} aria-hidden="true">
        <b className={`${P}num`}>{shown}</b>
        <span className={`${P}unit`}>{active === null ? unit : START_YEAR + active}</span>
      </div>

      <table className={`${P}sr`}>
        <caption>Activity per year</caption>
        <tbody>
          {VALUES.slice(0, count).map((v, i) => (<tr key={i}><th scope="row">{START_YEAR + i}</th><td>{v}</td></tr>))}
        </tbody>
      </table>
      <p className={`${P}sr`} aria-live="polite">{`${count} ${unit}`}</p>
    </div>
  );
}
