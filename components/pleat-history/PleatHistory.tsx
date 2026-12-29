// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./PleatHistory.css";
import "../../tokens.css";

const C = 120, R_IN = 60, L_MAX = 40, W = 16, SK = 9, HW = W / 2;
const yA = -R_IN, yB = -R_IN - L_MAX;
const FLANK = `M${-HW},${yA} L${HW},${yA} L${HW + SK},${yB + 3} Q${SK},${yB - 3} ${-HW + SK},${yB + 3}Z`;
const CREST = `M${HW * 0.1},${yA} L${HW},${yA} L${HW + SK},${yB + 3} Q${SK + HW * 0.6},${yB - 1} ${HW * 0.1 + SK},${yB + 1}Z`;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/* seeded, so the server and the browser draw the same pleats */
function lengths(count: number) {
  let a = 7;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Array.from({ length: count }, () => {
    const big = rnd() < 0.2;
    return (big ? 0.72 + rnd() * 0.28 : 0.2 + rnd() * 0.4);
  });
}

export interface PleatHistoryProps {
  /** Number of saved versions on the ring. */
  count?: number;
}

export function PleatHistory({ count = 28 }: PleatHistoryProps) {
  const uid = useId().replace(/:/g, "");
  const n = Math.max(6, Math.min(48, Math.round(count)));
  const lens = useMemo(() => lengths(n), [n]);
  const step = 360 / (n + 2.2);
  const rotFor = (i: number) => -i * step;
  const [selRaw, setSel] = useState(n - 1);
  const sel = Math.min(selRaw, n - 1);
  const [rot, setRot] = useState(() => rotFor(n - 1));
  const [snap, setSnap] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [said, setSaid] = useState("");
  const svgRef = useRef<SVGSVGElement>(null);
  const ringRef = useRef<SVGGElement>(null);
  const r = useRef({ drag: null as null | { a: number; x: number; y: number; moved: boolean; v: number; t: number; fin: number; touch: boolean }, spin: 0, rot: 0, sel: 0 });
  r.current.rot = rot;
  r.current.sel = sel;

  useEffect(() => () => cancelAnimationFrame(r.current.spin), []);

  const clamp = (i: number) => Math.max(0, Math.min(n - 1, i));
  const select = (i: number) => {
    i = clamp(i);
    setSel(i); setRot(rotFor(i)); setSnap(true);
    setSaid(`Version ${i + 1} of ${n}`);
  };

  const firstN = useRef(n);
  useEffect(() => {
    if (n === firstN.current) return;
    firstN.current = n;
    cancelAnimationFrame(r.current.spin);
    setSel(n - 1); setRot(-(n - 1) * (360 / (n + 2.2))); setSnap(true);
  }, [n]);

  const geo = (e: PointerEvent) => {
    const b = svgRef.current!.getBoundingClientRect(), dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
    return { a: (Math.atan2(dx, -dy) * 180) / Math.PI, rad: Math.hypot(dx, dy) / (b.width / 240) };
  };
  const nearest = (rt: number) => clamp(Math.round(-rt / step));
  const track = (rt: number) => {
    setRot(rt);
    const i = nearest(rt);
    if (i !== r.current.sel) setSel(i);
  };
  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    const R = r.current, g = geo(e), touch = e.pointerType === "touch";
    if (e.button !== 0 || (!touch && g.rad < 22)) return;
    cancelAnimationFrame(R.spin);
    /* grab the ring where it is, even in the middle of a snap */
    if (ringRef.current) {
      const m = /matrix\(([^,]+),\s*([^,]+)/.exec(getComputedStyle(ringRef.current).transform);
      if (m) {
        const now = (Math.atan2(Number(m[2]), Number(m[1])) * 180) / Math.PI;
        R.rot = now + 360 * Math.round((R.rot - now) / 360);
      }
    }
    svgRef.current?.setPointerCapture(e.pointerId);
    /* the pleat under the pointer is the one at the closest angle; the gap rounds to an end */
    const turn = (((g.a - R.rot) % 360) + 360) % 360;
    const fin = g.rad < 50 ? -1 : turn > (n - 1 + 1.6) * step ? 0 : clamp(Math.round(turn / step));
    R.drag = { a: g.a, x: e.clientX, y: e.clientY, moved: false, v: 0, t: e.timeStamp, fin, touch };
    setDragging(true); setSnap(false); setRot(R.rot);
  };
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const R = r.current, d = R.drag;
    if (!d) return;
    let da: number;
    if (d.touch) {
      /* a thumb spins the ring sideways, so up and down stays with the page */
      const dx = e.clientX - d.x;
      if (!d.moved && (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - d.y))) return;
      da = d.moved ? dx * 0.6 : 0;
      d.x = e.clientX;
    } else {
      if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return;
      const a = geo(e).a;
      da = a - d.a;
      d.a = a;
      if (da > 180) da -= 360;
      if (da < -180) da += 360;
    }
    d.moved = true;
    const lo = rotFor(n - 1);
    const over = R.rot > 0 ? R.rot : R.rot < lo ? lo - R.rot : 0;
    if (over > 0) da *= 1 / (1 + over * 0.12);
    const dt = Math.max(1, e.timeStamp - d.t);
    d.t = e.timeStamp;
    d.v = d.v * 0.6 + (da / dt) * 0.4;
    R.rot += da;
    track(R.rot);
  };
  const onUp = () => {
    const R = r.current, d = R.drag;
    if (!d) return;
    R.drag = null; setDragging(false);
    if (!d.moved) { select(d.fin >= 0 ? d.fin : R.sel); return; }
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let v = still ? 0 : d.v, last = performance.now();
    const lo = rotFor(n - 1);
    const glide = (t: number) => {
      const dt = Math.min(32, t - last);
      last = t;
      R.rot += v * dt;
      v *= Math.pow(0.994, dt);
      if (R.rot < lo || R.rot > 0) v *= 0.7;
      track(R.rot);
      if (Math.abs(v) > 0.02) R.spin = requestAnimationFrame(glide);
      else select(nearest(R.rot));
    };
    if (Math.abs(v) > 0.02) R.spin = requestAnimationFrame(glide);
    else select(nearest(R.rot));
  };

  /* the page took the gesture to scroll: keep the version that was chosen */
  const onCancel = () => {
    if (!r.current.drag) return;
    if (r.current.drag.moved) return onUp();
    r.current.drag = null; setDragging(false); select(r.current.sel);
  };

  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    const k = e.key;
    if (k === "ArrowLeft" || k === "ArrowDown") select(sel - 1);
    else if (k === "ArrowRight" || k === "ArrowUp") select(sel + 1);
    else if (k === "PageDown") select(sel - 5);
    else if (k === "PageUp") select(sel + 5);
    else if (k === "Home") select(0);
    else if (k === "End") select(n - 1);
    else return;
    cancelAnimationFrame(r.current.spin);
    e.preventDefault();
  };

  const p = `maito-pleat-history-`;
  const shown = String(sel + 1).padStart(2, "0");

  return (
    <div className={`${p}root${dragging ? ` ${p}drag` : ""}`}>
      <div className={`${p}wheel`}>
      <svg
        ref={svgRef}
        viewBox="0 0 240 240"
        role="slider"
        tabIndex={0}
        aria-label="Version history"
        aria-valuemin={1}
        aria-valuemax={n}
        aria-valuenow={sel + 1}
        aria-valuetext={`Version ${sel + 1} of ${n}`}
        className={`${p}dial`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
        onKeyDown={onKey}
      >
        <defs>
          <linearGradient id={`${uid}-aurora`} gradientUnits="userSpaceOnUse" x1="0" y1={yA} x2={SK} y2={yB}>
            <stop offset="0" className={`${p}a0`} />
            <stop offset=".28" className={`${p}a1`} />
            <stop offset=".68" className={`${p}a2`} />
            <stop offset="1" className={`${p}a3`} />
          </linearGradient>
        </defs>
        <g ref={ringRef} className={`${p}ring${snap ? ` ${p}snap` : ""}`} style={{ transform: `rotate(${rot}deg)` }}>
          {lens.map((len, i) => {
            const d = i - sel, ad = Math.abs(d);
            let tx = 0, ty = 0, rr = 0;
            if (d === 0) ty = -6;
            else if (ad <= 3) { tx = Math.sign(d) * (3.6 - ad * 0.6); rr = Math.sign(d) * (8 - ad * 2); }
            return (
              <g key={i} className={`${p}slot`} data-i={i} style={{ transform: `translate(${C}px, ${C}px) rotate(${i * step}deg)` }}>
                <g
                  className={`${p}fin${d === 0 ? ` ${p}on` : ""}`}
                  style={{ transform: `translate(${tx}px, ${ty}px) rotate(${rr}deg) scaleY(${d === 0 ? Math.max(len, 0.6) : len})`, transitionDelay: `${Math.min(ad, 4) * 40}ms` }}
                >
                  <path d={FLANK} className={`${p}flank`} />
                  <path d={CREST} className={`${p}crest`} />
                  <g className={`${p}lit`}>
                    <path d={FLANK} className={`${p}flank-on`} />
                    <path d={CREST} fill={`url(#${uid}-aurora)`} />
                  </g>
                  <rect x={-HW - 1} y={yB - 4} width={W + SK + 2} height={L_MAX + 4} fill="transparent" />
                </g>
              </g>
            );
          })}
        </g>
      </svg>
      <div className={`${p}hub`} aria-hidden="true">
        <div className={`${p}num`}>
          {shown.split("").map((ch, k) => (
            <span key={k} className={`${p}col`}>
              <span className={`${p}strip`} style={{ transform: `translateY(${-Number(ch) * 10}%)` }}>
                {DIGITS.map((x) => <span key={x} className={`${p}digit`}>{x}</span>)}
              </span>
            </span>
          ))}
        </div>
        <div className={`${p}of`}>of {n}</div>
      </div>
      </div>
      <div className={`${p}steps`}>
        {([-1, 1] as const).map((by) => (
          <button
            key={by}
            type="button"
            className={`${p}step`}
            aria-label={by < 0 ? "Older version" : "Newer version"}
            aria-disabled={clamp(sel + by) === sel}
            onClick={() => { cancelAnimationFrame(r.current.spin); select(sel + by); }}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d={by < 0 ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"} /></svg>
          </button>
        ))}
      </div>
      <p className={`${p}sr`} aria-live="polite">{said}</p>
    </div>
  );
}
