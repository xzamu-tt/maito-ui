// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import "./CurlScale.css";
import "../../tokens.css";

const P = "maito-curl-scale-";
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
/* one curl arm: a ribbon along a centerline whose curvature grows to the tip */
const arm = (len: number, kap: (s: number) => number, w: (u: number) => number, h0: number, hole: number, n = 150) => {
  const ds = len / n, L: Pt[] = [], R: Pt[] = [];
  let x = 0, y = 0, phi = h0;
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
  return L.concat(R.reverse());
};
const toD = (pts: Pt[], mx: number, ox: number, oy: number) =>
  pts.map((p, i) => `${i ? "L" : "M"}${(ox + p[0] * mx).toFixed(1)} ${(oy + p[1]).toFixed(1)}`).join("") + "Z";
const maxX = (pts: Pt[]) => pts.reduce((m, p) => Math.max(m, p[0]), -1e9);

const W = 480, PAD = 6, OY = 60, NOTCH = 24;
const WIDTH: [number, number][] = [[0, 0.3], [0.26, 1], [0.58, 0.44], [0.74, 0.46], [0.9, 0.28], [1, 0.12]];
const armFor = (s: number, extra: number, avail: number) => {
  const scale = (96 * Math.max(0.32, Math.min(1.1, 0.45 + (s - 0.3)))) / 0.85;
  const T = 8.3 + 2 * s + extra;
  const w = (u: number) => keys(WIDTH, u) * scale + (NOTCH - 0.3 * scale) * Math.max(0, 1 - u / 0.14);
  let len = 200, pts: Pt[] = [];
  for (let k = 0; k < 3; k++) {
    const L = len, k1 = (T * 5) / L;
    pts = arm(L, (x) => k1 * Math.pow(x / L, 4), w, 0.2, 0.82);
    len *= avail / maxX(pts);
  }
  return pts;
};

export type CurlScaleProps = {
  /** Votes for the left option. */
  votesA?: number;
  /** Votes for the right option. */
  votesB?: number;
  labelA?: string;
  labelB?: string;
  /** Called with the side the visitor picked, or null when they take the vote back. */
  onVote?: (side: "a" | "b" | null) => void;
  className?: string;
};

type Side = "a" | "b";
type Spring = { x: number; v: number };
const AURORA: [number, string][] = [[0, "bg"], [0.2, "haze"], [0.62, "orchid"], [1, "indigo"]];

export function CurlScale({ votesA = 412, votesB = 676, labelA = "Monthly", labelB = "Annual", onVote, className }: CurlScaleProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const gradA = useRef<SVGLinearGradientElement>(null);
  const gradB = useRef<SVGLinearGradientElement>(null);
  const armA = useRef<SVGPathElement>(null);
  const armB = useRef<SVGPathElement>(null);
  const glowA = useRef<SVGPathElement>(null);
  const glowB = useRef<SVGPathElement>(null);
  const pctA = useRef<HTMLSpanElement>(null);
  const pctB = useRef<HTMLSpanElement>(null);
  const gid = `${P}g-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [votes, setVotes] = useState({ a: Math.max(0, votesA), b: Math.max(0, votesB) });
  const [mine, setMine] = useState<Side | null>(null);
  const [live, setLive] = useState("");
  const total = votes.a + votes.b || 1;
  const share = votes.a / total;
  const pa = Math.round(share * 100);

  /* display springs; the loop runs only until everything settles */
  const sp = useRef({ r: { x: share, v: 0 }, spinA: { x: 0, v: 0 }, spinB: { x: 0, v: 0 }, tenseA: { x: 0, v: 0 }, tenseB: { x: 0, v: 0 } });
  const target = useRef({ r: share, tenseA: 0, tenseB: 0 });
  const raf = useRef(0);
  const wind = useRef(0);
  const hand = useRef({ over: null as Side | null, down: null as Side | null });
  target.current.r = share;

  const draw = () => {
    const s = sp.current;
    const r = Math.max(0.02, Math.min(0.98, s.r.x));
    const n = W / 2 + (r - 0.5) * W * 0.42;
    const A = armFor(r, s.spinA.x + s.tenseA.x, n - PAD), B = armFor(1 - r, s.spinB.x + s.tenseB.x, W - PAD - n);
    const dA = toD(A, -1, n, OY), dB = toD(B, 1, n, OY);
    armA.current?.setAttribute("d", dA);
    glowA.current?.setAttribute("d", dA);
    armB.current?.setAttribute("d", dB);
    glowB.current?.setAttribute("d", dB);
    /* each aurora runs from just past the curl's tip to the notch */
    const x0 = n - maxX(A), x1 = n + maxX(B);
    gradA.current?.setAttribute("x1", (x0 - (n - x0) * 0.12).toFixed(1));
    gradA.current?.setAttribute("x2", n.toFixed(1));
    gradB.current?.setAttribute("x1", (x1 + (x1 - n) * 0.12).toFixed(1));
    gradB.current?.setAttribute("x2", n.toFixed(1));
    rootRef.current?.style.setProperty("--cs-n", ((n / W) * 100).toFixed(2));
    const p = Math.round(r * 100);
    if (pctA.current?.firstChild) pctA.current.firstChild.nodeValue = String(p);
    if (pctB.current?.firstChild) pctB.current.firstChild.nodeValue = String(100 - p);
  };

  const kickLoop = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const s = sp.current;
      s.r = { x: target.current.r, v: 0 };
      s.spinA = { x: 0, v: 0 };
      s.spinB = { x: 0, v: 0 };
      s.tenseA = { x: 0, v: 0 };
      s.tenseB = { x: 0, v: 0 };
      draw();
      return;
    }
    if (raf.current) return;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
      last = now;
      const s = sp.current, t = target.current;
      const spring = (o: Spring, tg: number, k: number, c: number) => {
        o.v += ((tg - o.x) * k - o.v * c) * dt;
        o.x += o.v * dt;
        return Math.abs(tg - o.x) + Math.abs(o.v) > 1e-4;
      };
      const moving = [
        spring(s.r, t.r, 140, 15),
        spring(s.spinA, 0, 160, 9),
        spring(s.spinB, 0, 160, 9),
        spring(s.tenseA, t.tenseA, 220, 22),
        spring(s.tenseB, t.tenseB, 220, 22),
      ].some(Boolean);
      draw();
      raf.current = moving ? requestAnimationFrame(step) : 0;
    };
    raf.current = requestAnimationFrame(step);
  };

  useIsoLayoutEffect(() => {
    draw();
    return () => {
      cancelAnimationFrame(raf.current);
      clearTimeout(wind.current);
    };
  }, []);

  useEffect(() => {
    kickLoop();
  }, [share]);

  /* the curl winds tighter and springs back; the springs keep whatever speed they had */
  const kick = (s: Side, v = 5) => {
    sp.current[s === "a" ? "spinA" : "spinB"].v += v;
    kickLoop();
  };

  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (votesA > votes.a) kick("a");
    if (votesB > votes.b) kick("b");
    setVotes({ a: Math.max(0, votesA), b: Math.max(0, votesB) });
    setMine(null);
  }, [votesA, votesB]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      const [hi, lo] = pa >= 50 ? [labelA, labelB] : [labelB, labelA];
      const ph = pa >= 50 ? pa : 100 - pa;
      setLive(`${hi} ${ph}%, ${lo} ${100 - ph}%`);
    }, 600);
    return () => clearTimeout(t);
  }, [pa, labelA, labelB]);

  /* hover tenses the curl a touch; a press lets it go slack, the counter-move before the wind-up */
  const tense = () => {
    const { over, down } = hand.current;
    const at = (s: Side) => (down === s ? -0.45 : over === s ? 0.14 : 0);
    target.current.tenseA = at("a");
    target.current.tenseB = at("b");
    kickLoop();
  };

  const choose = (s: Side, pressed: boolean) => {
    const v = { ...votes };
    if (mine) v[mine]--;
    const next = mine === s ? null : s;
    if (next) {
      v[next]++;
      clearTimeout(wind.current);
      if (pressed) kick(next, 5.5);
      else {
        /* no press came first (keyboard): unwind briefly, then wind up */
        kick(next, -2.6);
        wind.current = window.setTimeout(() => kick(next, 7), 110);
      }
    }
    setVotes(v);
    setMine(next);
    onVote?.(next);
  };

  const half = (s: Side) => {
    const label = s === "a" ? labelA : labelB, p = s === "a" ? pa : 100 - pa;
    const release = () => {
      hand.current.down = null;
      tense();
    };
    return (
      <button
        type="button"
        className={`${P}half ${P}${s}`}
        aria-pressed={mine === s}
        aria-label={`${label}, ${p}%`}
        onPointerDown={() => {
          hand.current.down = s;
          tense();
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") hand.current.over = s;
          tense();
        }}
        onPointerLeave={() => {
          hand.current.over = null;
          release();
        }}
        onClick={(e) => choose(s, e.detail > 0)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            rootRef.current?.querySelector<HTMLButtonElement>(`.${P}half.${P}${e.key === "ArrowLeft" ? "a" : "b"}`)?.focus();
          }
        }}
      />
    );
  };

  const side = (s: Side) => (
    <div className={`${P}side ${P}${s}${mine === s ? ` ${P}voted` : ""}`}>
      <span className={`${P}pct`}>
        <span ref={s === "a" ? pctA : pctB}>{s === "a" ? pa : 100 - pa}</span>
        <span className={`${P}unit`}>%</span>
      </span>
      <span className={`${P}name`}>{s === "a" ? labelA : labelB}</span>
      <span className={`${P}mark`} />
    </div>
  );

  return (
    <div
      ref={rootRef}
      className={`${P}root${className ? ` ${className}` : ""}`}
      style={{ "--cs-n": 50 } as CSSProperties}
      role="group"
      aria-label={`${labelA} or ${labelB}`}
    >
      <svg className={`${P}svg`} viewBox="0 0 480 136" aria-hidden="true">
        <defs>
          {(["a", "b"] as const).map((s) => (
            <linearGradient key={s} ref={s === "a" ? gradA : gradB} id={`${gid}${s}`} gradientUnits="userSpaceOnUse">
              {AURORA.map(([o, c]) => (
                <stop key={c} offset={o} className={`${P}stop-${c}`} />
              ))}
            </linearGradient>
          ))}
        </defs>
        <path ref={armA} className={`${P}arm`} />
        <path ref={armB} className={`${P}arm`} />
        <path ref={glowA} className={`${P}glow${mine === "a" ? ` ${P}lit` : ""}`} fill={`url(#${gid}a)`} />
        <path ref={glowB} className={`${P}glow${mine === "b" ? ` ${P}lit` : ""}`} fill={`url(#${gid}b)`} />
      </svg>
      <div className={`${P}legend`} aria-hidden="true">
        {side("a")}
        {side("b")}
      </div>
      {half("a")}
      {half("b")}
      <div className={`${P}sr`} aria-live="polite">
        {live}
      </div>
    </div>
  );
}
