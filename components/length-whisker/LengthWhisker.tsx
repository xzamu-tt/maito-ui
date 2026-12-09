// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import "./LengthWhisker.css";
import "../../tokens.css";

const P = "maito-length-whisker-";
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Pt = [number, number];
const keys = (K: [number, number][], u: number) => {
  for (let i = 1; i < K.length; i++) {
    if (u <= K[i][0]) {
      const [a, va] = K[i - 1], [b, vb] = K[i], k = (u - a) / (b - a || 1), s = k * k * (3 - 2 * k);
      return va + (vb - va) * s;
    }
  }
  return K[K.length - 1][1];
};
/* one whisker arm: a ribbon along a centerline that curls hard at the tip */
const arm = (len: number, kap: (s: number) => number, w: (u: number) => number, hole: number, n = 150) => {
  const ds = len / n, L: Pt[] = [], R: Pt[] = [];
  let x = 0, y = 0, phi = 0;
  for (let i = 0; i <= n; i++) {
    const k = kap(i * ds);
    let wi = w(i / n);
    if (k > 1e-6) wi = Math.min(wi, (2 * hole) / k);
    const c = Math.cos(phi), s = Math.sin(phi), nx = -s, ny = c;
    L.push([x + (nx * wi) / 2, y + (ny * wi) / 2]);
    R.push([x - (nx * wi) / 2, y - (ny * wi) / 2]);
    if (i === n)
      for (let a = 1; a < 8; a++) {
        const t = (Math.PI * a) / 8, cc = Math.cos(t), ss = Math.sin(t);
        L.push([x + ((nx * cc + c * ss) * wi) / 2, y + ((ny * cc + s * ss) * wi) / 2]);
      }
    phi -= k * ds;
    x += Math.cos(phi) * ds;
    y += Math.sin(phi) * ds;
  }
  return { pts: L.concat(R.slice().reverse()), L, R, n };
};
const tipKap = (len: number, c: number, T: number) => (s: number) => (s < len - c ? 0 : ((2 * T) / c) * ((s - (len - c)) / c));
const toD = (pts: Pt[], mx: number, ox: number, oy: number) =>
  pts.map((p, i) => `${i ? "L" : "M"}${(ox + p[0] * mx).toFixed(1)} ${(oy + p[1]).toFixed(1)}`).join("") + "Z";
const spanX = (pts: Pt[], mx: number) => pts.reduce((m, p) => [Math.min(m[0], p[0] * mx), Math.max(m[1], p[0] * mx)], [1e9, -1e9]);

const LEFT = 0, ROOM = 46, MID = 24, CURL = 58, OPEN = 2.2, SHUT = 5.7;
const BODY: [number, number][] = [[0, 4], [0.38, 15], [0.9, 5], [1, 5.5]];
const TIP: [number, number][] = [[0, 5.5], [0.35, 6], [1, 2.2]];
const wArm = (len: number) => {
  const body = len - CURL;
  return (u: number) => {
    const s = u * len;
    return s < body ? keys(BODY, s / body) : keys(TIP, (s - body) / CURL);
  };
};

type Zone = "empty" | "short" | "good" | "right" | "over";
const WORD: Record<Zone, string> = { empty: "", short: "Short", good: "Good", right: "Just right", over: "Too long" };

export type LengthWhiskerProps = {
  /** Accessible name and placeholder of the field. */
  label?: string;
  /** Starting text. */
  value?: string;
  /** Fewest characters that read as enough. */
  min?: number;
  /** The best length; the notch sits here. */
  ideal?: number;
  /** Most characters allowed. */
  max?: number;
  /** Called with the text on every edit. */
  onChange?: (text: string) => void;
  className?: string;
};

type Spring = { x: number; v: number };

export function LengthWhisker({
  label = "Bio",
  value = "Product designer by the sea. I make small tools for large teams and",
  min = 40,
  ideal = 150,
  max = 280,
  onChange,
  className,
}: LengthWhiskerProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const taRef = useRef<HTMLTextAreaElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const gradRef = useRef<SVGLinearGradientElement>(null);
  const rectRef = useRef<SVGRectElement>(null);
  const ghostRef = useRef<SVGPathElement>(null);
  const fillRef = useRef<SVGPathElement>(null);
  const auroraRef = useRef<SVGPathElement>(null);
  const overRef = useRef<SVGPathElement>(null);
  const winkRef = useRef<SVGGElement>(null);
  const [text, setText] = useState(value);
  const [touched, setTouched] = useState(false);
  const [live, setLive] = useState("");

  const hi = Math.max(10, max);
  const lo = Math.max(0, Math.min(min, hi));
  const best = Math.max(lo, Math.min(ideal, hi));
  const n = [...text].length;
  const zone: Zone = !n ? "empty" : n > hi ? "over" : n < lo ? "short" : Math.abs(n - best) <= best * 0.1 ? "right" : "good";

  /* geometry and springs live outside React; the loop runs only while something moves */
  const cfg = useRef({ n, lo, best, hi });
  cfg.current = { n, lo, best, hi };
  const geo = useRef({ W: 0, shift: 0, x0: 0, x1: 1 });
  const sp = useRef({ fill: 0, tl: { x: OPEN, v: 0 }, tr: { x: OPEN, v: 0 } });
  const raf = useRef(0);
  /* anticipation: a tip leans the other way for a beat before it curls */
  const ant = useRef({ l: { until: 0, x: 0 }, r: { until: 0, x: 0 } });
  const prevT = useRef<{ l: number; r: number } | null>(null);

  const targetT = (c = cfg.current) => ({
    l: c.n >= c.lo ? SHUT : OPEN,
    r: c.n > c.hi ? Math.max(0, SHUT * (1 - (c.n - c.hi) / (c.hi * 0.18))) : c.n >= c.hi ? SHUT : OPEN,
  });
  const build = (tl: number, tr: number) => {
    const { W, shift } = geo.current, c = cfg.current;
    const cL = LEFT + 14, cR = W - ROOM - 14, m = cL + (c.best / c.hi) * (cR - cL);
    const la = m - cL + CURL, ra = cR - m + CURL;
    const A = arm(la, tipKap(la, CURL, tl), wArm(la), 0.9), B = arm(ra, tipKap(ra, CURL, tr), wArm(ra), 0.9);
    const x = m + shift;
    return { x, A, B, ra, dA: toD(A.pts, -1, x, MID), dB: toD(B.pts, 1, x, MID), bA: spanX(A.pts, -1), bB: spanX(B.pts, 1) };
  };
  const geometry = () => {
    geo.current.shift = 0;
    geo.current.shift = 2 - Math.min(...[OPEN, SHUT].map((t) => {
      const g = build(t, SHUT);
      return g.x + g.bA[0];
    }));
    const g = build(SHUT, SHUT);
    geo.current.x0 = g.x + g.bA[0];
    geo.current.x1 = g.x + g.bB[1];
    const gr = gradRef.current;
    if (gr) {
      gr.setAttribute("x1", String(geo.current.x0));
      gr.setAttribute("x2", String(geo.current.x1));
    }
  };
  const fillTo = () => {
    const { W, x0, x1 } = geo.current, c = cfg.current;
    return W ? Math.min(1, (x0 + (Math.min(c.n, c.hi) / c.hi) * (x1 - x0)) / W) : 0;
  };
  const draw = () => {
    if (!geo.current.W) return;
    const s = sp.current, g = build(s.tl.x, s.tr.x);
    ghostRef.current?.setAttribute("d", g.dA + g.dB);
    fillRef.current?.setAttribute("d", g.dA + g.dB);
    auroraRef.current?.setAttribute("d", g.dA + g.dB);
    const k = Math.round(g.B.n * (1 - CURL / g.ra));
    overRef.current?.setAttribute("d", toD(g.B.L.slice(k).concat(g.B.R.slice(k).reverse()), 1, g.x, MID));
    rectRef.current?.setAttribute("width", String(geo.current.W));
    rectRef.current?.setAttribute("transform", `scale(${Math.max(0, s.fill)},1)`);
  };
  const kickLoop = () => {
    const s = sp.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const T = targetT();
      s.tl = { x: T.l, v: 0 };
      s.tr = { x: T.r, v: 0 };
      s.fill = fillTo();
      draw();
      return;
    }
    if (raf.current) return;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
      last = now;
      const T = targetT(), fx = fillTo(), A = ant.current;
      const waitL = now < A.l.until, waitR = now < A.r.until;
      s.fill += (fx - s.fill) * (1 - Math.exp(-dt * 22));
      const spring = (o: Spring, tg: number) => {
        o.v += ((tg - o.x) * 150 - o.v * 11) * dt;
        o.x += o.v * dt;
      };
      spring(s.tl, waitL ? A.l.x : T.l);
      spring(s.tr, waitR ? A.r.x : T.r);
      draw();
      const still = !waitL && !waitR && Math.abs(fx - s.fill) < 1e-4 && Math.abs(T.l - s.tl.x) + Math.abs(T.r - s.tr.x) < 1e-3 && Math.abs(s.tl.v) + Math.abs(s.tr.v) < 1e-3;
      raf.current = still ? 0 : requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  useIsoLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const ro = new ResizeObserver(() => {
      const w = Math.round(svg.getBoundingClientRect().width);
      if (w && w !== geo.current.W) {
        const first = !geo.current.W;
        geo.current.W = w;
        geometry();
        if (first) {
          /* first paint lands on the final state: nothing moves on load */
          const T = targetT();
          sp.current = { fill: fillTo(), tl: { x: T.l, v: 0 }, tr: { x: T.r, v: 0 } };
        }
        draw();
        kickLoop();
      }
    });
    ro.observe(svg);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, []);

  useEffect(() => setText(value), [value]);

  useEffect(() => {
    if (geo.current.W) geometry();
    kickLoop();
  }, [lo, best, hi]);

  /* grow the field with its text */
  useIsoLayoutEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${ta.scrollHeight}px`;
  }, [text]);

  /* the whiskers wink when the text enters the ideal length */
  const prevZone = useRef<Zone | null>(null);
  useEffect(() => {
    if (prevZone.current !== null && prevZone.current !== "right" && zone === "right" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sp.current.tl.v -= 9;
      sp.current.tr.v -= 9;
      winkRef.current?.animate([{ transform: "translateY(0)" }, { transform: "translateY(-2px)", offset: 0.4 }, { transform: "translateY(0)" }], { duration: 300, easing: "cubic-bezier(.34,1.56,.64,1)" });
    }
    const T = targetT(), was = prevT.current, now = performance.now();
    if (was && geo.current.W) {
      if (Math.abs(T.l - was.l) > 1) ant.current.l = { until: now + 110, x: was.l - Math.sign(T.l - was.l) * 0.7 };
      if (Math.abs(T.r - was.r) > 1) ant.current.r = { until: now + 110, x: was.r - Math.sign(T.r - was.r) * 0.7 };
    }
    prevT.current = T;
    if (prevZone.current !== null && zone !== prevZone.current && zone !== "empty") setLive(`${WORD[zone]}, ${n} characters`);
    prevZone.current = zone;
    kickLoop();
  }, [n, best, zone]);

  const grad = `${P}g-${uid}`, clip = `${P}c-${uid}`, meterId = `${P}m-${uid}`;

  return (
    <div className={`${P}root ${P}is-${zone}${className ? ` ${className}` : ""}`}>
      <textarea
        ref={taRef}
        className={`${P}input`}
        rows={3}
        spellCheck={false}
        aria-label={label}
        placeholder={label}
        aria-describedby={meterId}
        value={text}
        onChange={(e) => {
          setTouched(true);
          setText(e.target.value);
          onChange?.(e.target.value);
        }}
      />
      <div
        id={meterId}
        className={`${P}meter`}
        role="meter"
        aria-label="Length"
        aria-valuemin={0}
        aria-valuemax={hi}
        aria-valuenow={Math.min(n, hi)}
        aria-valuetext={`${n} of ${hi} characters${WORD[zone] ? `, ${WORD[zone].toLowerCase()}` : ""}`}
      >
        <svg ref={svgRef} className={`${P}svg`} aria-hidden="true">
          <defs>
            <linearGradient ref={gradRef} id={grad} gradientUnits="userSpaceOnUse">
              <stop className={`${P}stop-a`} offset={0} />
              <stop className={`${P}stop-b`} offset={0.25} />
              <stop className={`${P}stop-c`} offset={0.62} />
              <stop className={`${P}stop-d`} offset={1} />
            </linearGradient>
            <clipPath id={clip}>
              <rect ref={rectRef} x={0} y={-20} width={1} height={80} transform="scale(0,1)" />
            </clipPath>
          </defs>
          <g ref={winkRef} className={`${P}wink`}>
            <path ref={ghostRef} className={`${P}ghost`} />
            <g clipPath={`url(#${clip})`}>
              <path ref={fillRef} className={`${P}fill`} />
              <path ref={auroraRef} className={`${P}aurora`} fill={`url(#${grad})`} />
            </g>
            <path ref={overRef} className={`${P}over`} />
          </g>
        </svg>
        <span key={zone} className={`${P}word${touched ? ` ${P}word-in` : ""}`}>
          {WORD[zone]}
        </span>
      </div>
      <div className={`${P}sr`} aria-live="polite">
        {live}
      </div>
    </div>
  );
}
