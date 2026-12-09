// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import "./ArchimedesEstimate.css";
import "../../tokens.css";

const s = {
  root: "maito-archimedes-estimate",
  done: "maito-archimedes-estimate-done",
  piece: "maito-archimedes-estimate-piece",
  layer: "maito-archimedes-estimate-layer",
  outer: "maito-archimedes-estimate-outer",
  inner: "maito-archimedes-estimate-inner",
  ring: "maito-archimedes-estimate-ring",
  aurora: "maito-archimedes-estimate-aurora",
  bit: "maito-archimedes-estimate-bit",
  fall: "maito-archimedes-estimate-fall",
  glue: "maito-archimedes-estimate-glue",
  row: "maito-archimedes-estimate-row",
  rel: "maito-archimedes-estimate-rel",
  wave: "maito-archimedes-estimate-wave",
  eq: "maito-archimedes-estimate-eq",
  num: "maito-archimedes-estimate-num",
  unit: "maito-archimedes-estimate-unit",
  sr: "maito-archimedes-estimate-sr",
};

type Pt = [number, number];
type Vars = CSSProperties & Record<`--${string}`, string>;
type Bit = { pts: string; dx: number; dy: number; rot: number; delay: number };
type Cut = { from: number; to: number; key: number };

const R = 30;
const TAU = Math.PI * 2;

const cx = (...c: (string | false)[]) => c.filter(Boolean).join(" ");
const fmt = (x: number) => String(Number(x.toFixed(3))).replace("-", "−");
const decimals = (x: number) => (String(Number(x.toFixed(3))).split(".")[1] ?? "").length;

const polar = (a: number, r: number): Pt => [Math.cos(a) * r, Math.sin(a) * r];
/* circumscribed n-gon: every edge touches the circle; inscribed n-gon: every corner sits on it */
const outerV = (n: number, k: number) => polar(-Math.PI / 2 + ((k + 0.5) * TAU) / n, R / Math.cos(Math.PI / n));
const innerV = (n: number, k: number) => polar(-Math.PI / 2 + (k * TAU) / n, R);
const pts = (list: Pt[]) => list.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
const gon = (n: number, outer: boolean) => pts(Array.from({ length: n }, (_, k) => (outer ? outerV(n, k) : innerV(n, k))));

const sidesFor = (rel: number) => (rel >= 1 ? 6 : rel >= 0.4 ? 12 : rel >= 0.15 ? 24 : rel >= 0.05 ? 48 : 96);

/* the slivers between a coarse and a fine polygon, one per coarse corner (outer) or edge (inner) */
function bits(outer: boolean, coarse: number, fine: number): Bit[] {
  const r = fine / coarse;
  return Array.from({ length: coarse }, (_, k) => {
    const list: Pt[] = outer
      ? [outerV(coarse, k), ...Array.from({ length: r }, (_, j) => outerV(fine, k * r + r - 1 - j))]
      : [innerV(coarse, k), ...Array.from({ length: r - 1 }, (_, j) => innerV(fine, k * r + 1 + j)), innerV(coarse, k + 1)];
    const a = -Math.PI / 2 + ((k + 0.5) * TAU) / coarse;
    return {
      pts: pts(list),
      dx: Math.cos(a) * 10,
      dy: Math.sin(a) * 10,
      rot: k % 2 ? 16 : -16,
      delay: k * Math.min(40, 300 / coarse),
    };
  });
}

export function ArchimedesEstimate({
  low = 2,
  high = 9,
  value = 4,
  unit = "min",
}: {
  low?: number;
  high?: number;
  value?: number;
  unit?: string;
}) {
  const lo = Math.min(low, high);
  const hi = Math.max(low, high);
  const v = Math.min(hi, Math.max(lo, value));
  const base = Math.max(Math.abs(v), 1e-9);
  const rel = (hi - lo) / base;
  const done = rel <= 0.005;
  const n = done ? 96 : sidesFor(rel);
  const dLo = done ? 0 : Math.sqrt(Math.min(1, (v - lo) / base));
  const dHi = done ? 0 : Math.sqrt(Math.min(1, (hi - v) / base));

  /* sides change: corners shear off the outer shape, caps snap onto the inner one (or the reverse) */
  const seq = useRef(0);
  const [prevN, setPrevN] = useState(n);
  const [cut, setCut] = useState<Cut | null>(null);
  if (prevN !== n) {
    setPrevN(n);
    setCut({ from: prevN, to: n, key: ++seq.current });
  }
  const piece = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!cut) return;
    const el = piece.current;
    if (el && typeof el.animate === "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      /* anticipation, overshoot, rest; additive so a second cut continues from the current pose */
      const k = cut.to > cut.from ? 1 : -1;
      el.animate(
        [
          { transform: "scale(1)", easing: "cubic-bezier(.22,1,.36,1)" },
          { transform: `scale(${1 + 0.035 * k})`, offset: 0.22, easing: "cubic-bezier(.34,1.56,.64,1)" },
          { transform: `scale(${1 - 0.03 * k})`, offset: 0.6, easing: "ease-in-out" },
          { transform: "scale(1)" },
        ],
        { duration: 720, composite: "add" },
      );
    }
    const t = setTimeout(() => setCut(null), 820);
    return () => clearTimeout(t);
  }, [cut]);

  /* the number rolls from wherever it is to the new value */
  const [shown, setShown] = useState(v);
  const shownRef = useRef(v);
  useEffect(() => {
    const from = shownRef.current;
    if (from === v) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shownRef.current = v;
      setShown(v);
      return;
    }
    let raf = 0;
    let t0 = 0;
    const tick = (t: number) => {
      if (!t0) t0 = t;
      const p = Math.min(1, (t - t0) / 520);
      const x = p === 1 ? v : from + (v - from) * (1 - Math.pow(1 - p, 3));
      shownRef.current = x;
      setShown(x);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [v]);
  const text = shown === v ? fmt(v) : shown.toFixed(decimals(v)).replace("-", "−");

  /* announce only when the range halves, doubles or settles */
  const width = hi - lo;
  const [said, setSaid] = useState({ w: width, msg: "" });
  if (width !== said.w && (width <= said.w / 2 || width >= said.w * 2 || (done && said.w > 0))) {
    setSaid({ w: width, msg: done ? `Settled at ${fmt(v)} ${unit}` : `Between ${fmt(lo)} and ${fmt(hi)} ${unit}` });
  }

  const coarse = cut ? Math.min(cut.from, cut.to) : n;
  const fine = cut ? Math.max(cut.from, cut.to) : n;
  const outerBits = useMemo(() => (cut ? bits(true, Math.min(cut.from, cut.to), Math.max(cut.from, cut.to)) : []), [cut]);
  const innerBits = useMemo(() => (cut ? bits(false, Math.min(cut.from, cut.to), Math.max(cut.from, cut.to)) : []), [cut]);
  const finer = !!cut && cut.to > cut.from;

  const renderBits = (list: Bit[], fall: boolean) =>
    list.map((b, i) => (
      <polygon
        key={`${cut?.key}-${i}`}
        className={cx(s.bit, fall ? s.fall : s.glue)}
        points={b.pts}
        style={{ "--dx": `${b.dx.toFixed(1)}px`, "--dy": `${b.dy.toFixed(1)}px`, "--rot": `${b.rot}deg`, animationDelay: `${b.delay.toFixed(0)}ms` } as Vars}
      />
    ));

  return (
    <div
      className={cx(s.root, done && s.done)}
      role="meter"
      tabIndex={0}
      aria-label="Estimate"
      aria-valuemin={lo}
      aria-valuemax={hi}
      aria-valuenow={v}
      aria-valuetext={done ? `${fmt(v)} ${unit}` : `between ${fmt(lo)} and ${fmt(hi)} ${unit}, estimate ${fmt(v)}`}
    >
      <div ref={piece} className={s.piece} aria-hidden="true">
        <div className={cx(s.layer, s.outer)} style={{ transform: `scale(${(1 + 0.38 * dHi).toFixed(4)})` }}>
          <svg viewBox="-56 -56 112 112">
            <polygon points={gon(fine, true)} />
            {renderBits(outerBits, finer)}
          </svg>
        </div>
        <div className={cx(s.layer, s.inner)} style={{ transform: `scale(${(1 - 0.38 * dLo).toFixed(4)})` }}>
          <svg viewBox="-56 -56 112 112">
            <polygon points={gon(coarse, false)} />
            {renderBits(innerBits, !!cut && !finer)}
          </svg>
        </div>
        <div className={s.aurora} />
        <div className={cx(s.layer, s.ring)}>
          <svg viewBox="-56 -56 112 112">
            <circle r={R} />
          </svg>
        </div>
      </div>

      <span className={s.row} aria-hidden="true">
        <svg className={s.rel} viewBox="0 0 14 12">
          <g className={s.wave}>
            <path d="M1.5 4.2c1.6-1.8 3.2-1.8 5.5 0s3.9 1.8 5.5 0" />
            <path d="M1.5 8.4c1.6-1.8 3.2-1.8 5.5 0s3.9 1.8 5.5 0" />
          </g>
          <g className={s.eq}>
            <path d="M1.5 4.2H12.5" />
            <path d="M1.5 8.4H12.5" />
          </g>
        </svg>
        <span className={s.num}>{text}</span>
        <span className={s.unit}>{unit}</span>
      </span>

      <span className={s.sr} aria-live="polite">
        {said.msg}
      </span>
    </div>
  );
}
