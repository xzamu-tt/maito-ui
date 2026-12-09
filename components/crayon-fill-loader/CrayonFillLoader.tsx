// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import "./CrayonFillLoader.css";
import "../../tokens.css";

export type CrayonFillAspect = "portrait" | "square" | "banner";

export interface CrayonFillLoaderProps {
  /** Loaded share, 0 to 100. */
  progress?: number;
  /** Shape of the slot. */
  aspect?: CrayonFillAspect;
  /** Counter: each change simulates a full load from a blank sheet. */
  load?: number;
  /** Name of the loader, read by screen readers. */
  alt?: string;
}

const P = "maito-crayon-fill-loader";
const SIZE: Record<CrayonFillAspect, [number, number]> = { portrait: [400, 500], square: [400, 400], banner: [480, 180] };
const M = 22; // sheet margin
const GAP = 21; // row spacing

type Row = { d: string; xa: number; xb: number; y: number; w: number; back: boolean };
type Geo = { W: number; H: number; rows: Row[] };

/* seeded PRNG: the same sheet on server and client */
function rng(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f1 = (n: number) => Math.round(n * 10) / 10;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function build(aspect: CrayonFillAspect): Geo {
  const [W, H] = SIZE[aspect];
  const r = rng(aspect.length * 7919 + 31);
  const n = Math.round((H - 2 * M) / GAP);
  const rows: Row[] = Array.from({ length: n }, (_, j) => {
    const y = M + 6 + (j * (H - 2 * M - 12)) / (n - 1);
    const xa = M + r() * 12;
    const xb = W - M - r() * 12;
    const seg = Math.ceil((xb - xa) / 60);
    let d = "";
    for (let s = 0; s <= seg; s++) {
      const dy = s === 0 || s === seg ? 0 : (r() - 0.5) * 4;
      d += `${s ? "L" : "M"}${f1(xa + ((xb - xa) * s) / seg)} ${f1(y + dy)}`;
    }
    return { d, xa, xb, y, w: 12 + r() * 3, back: j % 2 === 1 };
  });
  return { W, H, rows };
}

/* the hand slows at each end of a row */
const ease = (f: number) => (f <= 0 ? 0 : f >= 1 ? 1 : f - (Math.sin(2 * Math.PI * f) / (2 * Math.PI)) * 0.7);

/* a row grows from the side the hand starts on: transform only */
function rowTransform(row: Row, v: number) {
  const ox = row.back ? row.xb : row.xa;
  return `translate(${f1(ox * (1 - v))} 0) scale(${Math.round(v * 1000) / 1000} 1)`;
}

/* where the hand is, in percent of the sheet */
function head(g: Geo, drawn: number): [number, number] {
  const n = g.rows.length;
  const i = Math.min(n - 1, Math.floor(drawn));
  const row = g.rows[i];
  const v = ease(clamp(drawn - i, 0, 1));
  const x = row.back ? row.xb - (row.xb - row.xa) * v : row.xa + (row.xb - row.xa) * v;
  return [f1(clamp((x / g.W) * 100, 12, 88)), f1((row.y / g.H) * 100)];
}

function prefersReduced() {
  return typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function CrayonFillLoader({
  progress = 64,
  aspect = "portrait",
  load = 0,
  alt = "Loading image",
}: CrayonFillLoaderProps) {
  const uid = useId().replace(/:/g, "");
  const geo = useMemo(() => build(aspect), [aspect]);
  const n = geo.rows.length;

  const [mode, setMode] = useState<"prop" | "sim">("prop");
  const [sim, setSim] = useState(0);
  const [run, setRun] = useState<number | null>(null);

  const eff = mode === "sim" ? sim : clamp(Math.round(progress), 0, 100);
  const [rest, setRest] = useState<number | null>(eff);
  const done = rest === 100 && eff === 100;

  /* first paint is the resting state at the given progress; later frames go straight to the DOM */
  const [first] = useState(eff);
  const rowRefs = useRef<(SVGPathElement | null)[]>([]);
  const labelRef = useRef<HTMLSpanElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  const anim = useRef({ at: first, target: first, raf: 0, last: 0, pause: 0 });
  const geoRef = useRef(geo);
  geoRef.current = geo;

  /* `at` is progress in percent; rows drawn = at / 100 * rows */
  const paint = (at: number) => {
    const g = geoRef.current;
    const drawn = (at / 100) * g.rows.length;
    g.rows.forEach((row, k) => rowRefs.current[k]?.setAttribute("transform", rowTransform(row, ease(clamp(drawn - k, 0, 1)))));
    const [x, y] = head(g, drawn);
    labelRef.current?.style.setProperty("--x", String(x));
    labelRef.current?.style.setProperty("--y", String(y));
    if (valueRef.current) valueRef.current.textContent = `${Math.round(at)}%`;
  };

  const step = (ts: number) => {
    const a = anim.current;
    const rows = geoRef.current.rows.length;
    const dt = a.last ? Math.min(48, ts - a.last) : 16;
    a.last = ts;
    const per = 100 / rows; // percent per row
    const gap = a.target - a.at;
    if (gap > 0) {
      if (ts >= a.pause) {
        const i = Math.floor(a.at / per + 1e-6);
        const boost = Math.max(1, gap / per / 3);
        const next = a.at + (dt / (170 + ((i * 53) % 60))) * per * boost;
        if (Math.floor(next / per) > i && next < a.target) {
          a.at = (i + 1) * per;
          a.pause = ts + 45 / boost; // the hand lifts between rows
        } else a.at = Math.min(next, a.target);
      }
    } else if (gap < 0) a.at = Math.max(a.target, a.at - (dt / 40) * per);
    paint(a.at);
    if (a.at !== a.target) a.raf = requestAnimationFrame(step);
    else {
      a.raf = 0;
      a.last = 0;
      setRest(a.at);
    }
  };

  /* continue from wherever the hand is: never snaps */
  useEffect(() => {
    const a = anim.current;
    a.target = eff;
    if (prefersReduced() || a.at === eff) {
      cancelAnimationFrame(a.raf);
      a.raf = 0;
      a.last = 0;
      a.at = eff;
      paint(eff);
      setRest(eff);
      return;
    }
    setRest(null);
    if (!a.raf) a.raf = requestAnimationFrame(step);
  }, [eff]); // eslint-disable-line react-hooks/exhaustive-deps

  /* a new sheet: load fired, or the sheet was pressed */
  const restart = (id: number) => {
    const a = anim.current;
    cancelAnimationFrame(a.raf);
    Object.assign(a, { at: 0, target: 0, raf: 0, last: 0, pause: 0 });
    paint(0);
    setRest(0);
    setMode("sim");
    setSim(0);
    setRun(id);
  };
  const prevLoad = useRef(load);
  useEffect(() => {
    if (prevLoad.current === load) return;
    prevLoad.current = load;
    restart(load);
  }, [load]); // eslint-disable-line react-hooks/exhaustive-deps

  const prevProgress = useRef(progress);
  useEffect(() => {
    if (prevProgress.current === progress) return;
    prevProgress.current = progress;
    setMode("prop");
    setRun(null);
  }, [progress]);

  /* simulated network: uneven chunks, the odd stall */
  useEffect(() => {
    if (run === null) return;
    const r = rng(run * 131 + 7);
    const steps: { v: number; dt: number }[] = [];
    for (let v = 0; v < 100; ) {
      v = Math.min(100, v + 3 + Math.round(r() * 10));
      steps.push({ v, dt: r() < 0.15 ? 520 : 110 + r() * 260 });
    }
    let i = 0;
    let t = 0;
    const tick = () => {
      setSim(steps[i].v);
      i += 1;
      if (i < steps.length) t = window.setTimeout(tick, steps[i].dt);
    };
    t = window.setTimeout(tick, steps[0].dt);
    return () => window.clearTimeout(t);
  }, [run]);

  useLayoutEffect(() => {
    paint(anim.current.at);
  }, [geo]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => cancelAnimationFrame(anim.current.raf), []);

  const { W, H } = geo;
  const firstDrawn = (first / 100) * n;
  const [fx, fy] = head(geo, firstDrawn);

  return (
    <div className={P} data-aspect={aspect} data-state={done ? "done" : "loading"}>
      <div
        className={`${P}-sheet`}
        tabIndex={0}
        role="progressbar"
        aria-label={alt}
        aria-busy={!done}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={eff}
        onClick={() => restart((run ?? load) + 1009)}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          restart((run ?? load) + 1009);
        }}
      >
        <svg className={`${P}-svg`} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
          <defs>
            <mask id={`${uid}m`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
              {geo.rows.map((row, k) => (
                <path
                  key={`${aspect}${k}`}
                  ref={(el) => { rowRefs.current[k] = el; }}
                  className={`${P}-row`}
                  d={row.d}
                  strokeWidth={f1(row.w)}
                  transform={rowTransform(row, ease(clamp(firstDrawn - k, 0, 1)))}
                />
              ))}
            </mask>
            <linearGradient id={`${uid}a`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" className={`${P}-stop-0`} />
              <stop offset="0.24" className={`${P}-stop-1`} />
              <stop offset="0.66" className={`${P}-stop-2`} />
              <stop offset="1" className={`${P}-stop-3`} />
            </linearGradient>
          </defs>
          <g mask={`url(#${uid}m)`}>
            <rect className={`${P}-wax`} width={W} height={H} />
            <rect className={`${P}-aurora`} width={W} height={H} fill={`url(#${uid}a)`} />
          </g>
        </svg>
        <span ref={labelRef} className={`${P}-label`} aria-hidden="true" style={{ ["--x" as string]: fx, ["--y" as string]: fy }}>
          <span ref={valueRef} className={`${P}-value`}>{`${first}%`}</span>
        </span>
      </div>
      <span className={`${P}-sr`} aria-live="polite">{done ? "Loaded" : ""}</span>
    </div>
  );
}
