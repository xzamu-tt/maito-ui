// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import "./QuotaMouth.css";
import "../../tokens.css";

const CX = 85, CY = 85, R = 70, IN = 63, MX = CX + R, SP = 5, VISIBLE = 14;

const rad = (a: number) => (a * Math.PI) / 180;
const pt = (a: number) => `${(CX + R * Math.cos(rad(a))).toFixed(2)} ${(CY + R * Math.sin(rad(a))).toFixed(2)}`;
const LIP_UP = `M${pt(-30)} A${R} ${R} 0 0 0 ${pt(150)}`;
const LIP_DOWN = `M${pt(30)} A${R} ${R} 0 0 1 ${pt(210)}`;
const WAVE = `M${CX - 80} 0 C${CX - 25} -12 ${CX + 25} 12 ${CX + 80} 0`;
const stripeX = (k: number) => MX + 10 + k * SP;
const stripeOpacity = (k: number) => (k < VISIBLE - 6 ? 1 : Math.max(0, 1 - (k - (VISIBLE - 7)) * 0.14));
const fmt = (n: number) => n.toFixed(1);
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const cls = (n: string) => `maito-quota-mouth-${n}`;

type Stripe = { id: number; enter?: "spit" | "grow"; delay?: number };
type Eaten = { id: number; i: number };

/* numbers roll from wherever they are to the new value */
function useRoll(target: number) {
  const [shown, setShown] = useState(target);
  const cur = useRef(target);
  useEffect(() => {
    if (cur.current === target) return;
    if (reduced()) { cur.current = target; setShown(target); return; }
    const from = cur.current, t0 = performance.now();
    let raf = 0;
    const run = (t: number) => {
      const k = Math.min(1, (t - t0) / 480), e = 1 - Math.pow(1 - k, 3);
      cur.current = from + (target - from) * e;
      setShown(cur.current);
      if (k < 1) raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

export interface QuotaMouthProps {
  used?: number;
  total?: number;
  unit?: string;
  step?: number;
}

export function QuotaMouth({ used = 38.4, total = 50, unit = "GB", step = 10 }: QuotaMouthProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [cap, setCap] = useState(total);
  const [hover, setHover] = useState(false);
  const [live, setLive] = useState("");
  const value = clamp(used, 0, cap);
  const remaining = Math.max(0, Math.round(cap - value));
  const full = value >= cap - 0.001;
  const rest = full ? 30 : hover ? -7 : 0;
  const nextId = useRef(remaining);
  const [stripes, setStripes] = useState<Stripe[]>(() => Array.from({ length: remaining }, (_, i) => ({ id: i })));
  const [eaten, setEaten] = useState<Eaten[]>([]);
  const prev = useRef({ cap, remaining });
  const upRef = useRef<SVGGElement>(null);
  const downRef = useRef<SVGGElement>(null);
  const [jaw0] = useState(rest);
  const jaw = useRef({ x: jaw0, v: 0, target: jaw0, raf: 0, last: 0, timer: 0 });
  const shownValue = useRoll(value);
  const shownCap = useRoll(cap);

  useEffect(() => setCap(total), [total]);

  /* jaw spring: one loop, always continues from the current angle, stops when settled */
  const paint = () => {
    const a = jaw.current.x;
    if (upRef.current) upRef.current.style.transform = `rotate(${a.toFixed(2)}deg)`;
    if (downRef.current) downRef.current.style.transform = `rotate(${(-a).toFixed(2)}deg)`;
  };
  const run = () => {
    const j = jaw.current;
    if (reduced()) { j.x = j.target; j.v = 0; paint(); return; }
    if (j.raf) return;
    j.last = performance.now();
    const frame = (t: number) => {
      let dt = Math.min(0.032, (t - j.last) / 1000);
      j.last = t;
      while (dt > 0) {
        const h = Math.min(dt, 0.008);
        j.v += (-260 * (j.x - j.target) - 15 * j.v) * h;
        j.x += j.v * h;
        dt -= h;
      }
      if (Math.abs(j.x - j.target) < 0.05 && Math.abs(j.v) < 0.5) { j.x = j.target; j.v = 0; j.raf = 0; paint(); return; }
      paint();
      j.raf = requestAnimationFrame(frame);
    };
    j.raf = requestAnimationFrame(frame);
  };
  /* anticipation (counter-move), then the bite or the pop with a velocity kick */
  const chew = (spit: boolean) => {
    const j = jaw.current;
    if (reduced()) return;
    window.clearTimeout(j.timer);
    j.target = restRef.current + (spit ? 7 : -13);
    run();
    j.timer = window.setTimeout(() => {
      j.target = restRef.current;
      j.v += spit ? -240 : 300;
      run();
    }, spit ? 110 : 150);
  };
  const restRef = useRef(rest);
  useEffect(() => {
    restRef.current = rest;
    jaw.current.target = rest;
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rest]);
  useEffect(() => {
    const j = jaw.current;
    return () => { cancelAnimationFrame(j.raf); j.raf = 0; window.clearTimeout(j.timer); };
  }, []);

  /* one stripe per free unit: swallowed when usage grows, spat back when it drops */
  useEffect(() => {
    const p = prev.current;
    prev.current = { cap, remaining };
    if (p.remaining === remaining) return;
    const calm = reduced();
    if (remaining < p.remaining) {
      const n = p.remaining - remaining;
      const gone = stripes.slice(0, Math.min(n, 3)).map((s, i) => ({ id: s.id, i }));
      setStripes(list => list.slice(n));
      if (!calm) { setEaten(e => [...e, ...gone]); chew(false); }
      setLive(`${fmt(value)} of ${cap} ${unit} used`);
    } else {
      const n = remaining - p.remaining;
      const grew = cap > p.cap;
      setStripes(list => {
        const fresh = Array.from({ length: n }, (_, k) => ({
          id: nextId.current++, enter: grew ? "grow" as const : "spit" as const, delay: grew ? Math.min(k, 12) * 35 : 0,
        }));
        return grew ? [...list, ...fresh] : [...fresh, ...list];
      });
      if (grew) setLive(`Plan expanded to ${cap} ${unit}`);
      else { chew(true); setLive(`${fmt(value)} of ${cap} ${unit} used`); }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining]);

  const level = CY + IN - (value / cap) * IN * 2;
  const expand = () => setCap(c => c + step);
  const onKey = (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); expand(); } };

  return (
    <div className={[cls("root"), full && cls("full")].filter(Boolean).join(" ")}>
      <svg className={cls("dial")} viewBox="0 0 236 170">
        <defs>
          <clipPath id={`${uid}-in`}><circle cx={CX} cy={CY} r={IN} /></clipPath>
          <linearGradient id={`${uid}-aurora`} gradientUnits="userSpaceOnUse" x1={CX - 60} y1="-10" x2={CX + 50} y2="120">
            <stop offset="0" className={cls("stop-0")} />
            <stop offset="0.2" className={cls("stop-1")} />
            <stop offset="0.6" className={cls("stop-2")} />
            <stop offset="1" className={cls("stop-3")} />
          </linearGradient>
        </defs>
        <circle className={cls("plate")} cx={CX} cy={CY} r={R} />
        <g role="meter" aria-valuemin={0} aria-valuemax={cap} aria-valuenow={Number(fmt(value))} aria-label={`${fmt(value)} of ${cap} ${unit} used`}>
          <g clipPath={`url(#${uid}-in)`}>
            <g className={cls("band")} style={{ transform: `translateY(${level.toFixed(2)}px)` }}>
              <path className={cls("fill")} d={`${WAVE} L${CX + 80} 200 L${CX - 80} 200 Z`} />
              <path className={cls("aurora")} d={`${WAVE} L${CX + 80} 200 L${CX - 80} 200 Z`} fill={`url(#${uid}-aurora)`} />
              <path className={cls("crest")} d={WAVE} />
            </g>
          </g>
          <g ref={upRef} className={cls("jaw")} style={{ transform: `rotate(${jaw0}deg)` }}>
            <path className={cls("lip")} d={LIP_UP} />
          </g>
          <g ref={downRef} className={cls("jaw")} style={{ transform: `rotate(${-jaw0}deg)` }}>
            <path className={cls("lip")} d={LIP_DOWN} />
          </g>
        </g>
        <g aria-hidden="true">
          {stripes.slice(0, VISIBLE).map((s, k) => (
            <g key={s.id} className={cls("slot")}
              style={{ transform: `translateX(${stripeX(k)}px)`, opacity: stripeOpacity(k), transitionDelay: `${Math.min(k, 8) * 25}ms` }}>
              <rect className={[cls("stripe"), s.enter && cls(s.enter)].filter(Boolean).join(" ")} x="-0.75" y={CY - 26} width="1.5" height="52" rx="0.75"
                style={s.delay ? { animationDelay: `${s.delay}ms` } : undefined} />
            </g>
          ))}
          {eaten.map(e => (
            <rect key={`e${e.id}`} className={cls("eaten")} x="-0.75" y={CY - 26} width="1.5" height="52" rx="0.75"
              style={{ animationDelay: `${e.i * 40}ms` }}
              onAnimationEnd={() => setEaten(list => list.filter(x => x.id !== e.id))} />
          ))}
        </g>
        <circle className={cls("hit")} cx={CX} cy={CY} r={R} role="button" tabIndex={0} aria-label="Expand plan"
          onClick={expand} onKeyDown={onKey}
          onPointerEnter={e => { if (e.pointerType === "mouse") setHover(true); }} onPointerLeave={() => setHover(false)} />
        <circle className={cls("ring")} cx={CX} cy={CY} r={R + 6} />
      </svg>
      <div className={cls("nums")} aria-hidden="true">
        <span className={cls("big")}>{fmt(shownValue)}</span>
        <span className={cls("unit")}>/ {Math.round(shownCap)} {unit}</span>
      </div>
      <div className={cls("sr")} aria-live="polite">{live}</div>
    </div>
  );
}
