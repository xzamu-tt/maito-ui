// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef } from "react";
import "./ScratchHistory.css";
import "../../tokens.css";

export type ScratchHistorySize = "large" | "small";

export type ScratchHistoryProps = {
  /** A large disc or a small one. */
  size?: ScratchHistorySize;
  /** Version the disc rests on, from 1 to 22. */
  version?: number;
  className?: string;
};

const P = "maito-scratch-history-";
const N = 22;
const R_OUT = 112, R_IN = 50, STEP = 30, LH = 60; // 30° of rotation = one version
const IDX = Array.from({ length: N }, (_, i) => i);
const TICKS = Array.from({ length: 12 }, (_, i) => i * 30);
const clamp = (x: number) => Math.max(0, Math.min(N - 1, x));
const grooveR = (p: number) => R_OUT - ((R_OUT - R_IN) * p) / (N - 1);
const label = (v: number) => `Version ${v + 1} of ${N}`;
const rotT = (p: number) => `rotate(${(p * STEP).toFixed(2)})`;
const ringT = (p: number) => `scale(${grooveR(clamp(p)).toFixed(3)})`;
const rollT = (p: number) => `translate(0 ${(-p * LH).toFixed(2)})`;
/* past a limit the disc resists: slope 1 at the edge, never more than 0.6 of a version */
const soft = (o: number) => (0.6 * o) / (o + 0.6);
const band = (x: number) => (x < 0 ? -soft(-x) : x > N - 1 ? N - 1 + soft(x - (N - 1)) : x);

type Els = { stage: HTMLDivElement; grooves: SVGGElement; rot: SVGGElement; ring: SVGCircleElement; pulse: SVGGElement; roll: SVGGElement; live: HTMLDivElement; readout: HTMLSpanElement };

/* The disc follows the pointer, keeps its speed on release and springs onto a groove; the rAF loop stops at rest. */
function engine(e: Els, start: number) {
  const { stage, grooves, rot, ring, pulse, roll, live, readout } = e;
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const grooveEls = [...grooves.children];
  const S = { pos: start, raw: start, cur: start, vel: 0, target: start, coast: false, dragging: false };

  const paint = () => {
    rot.setAttribute("transform", rotT(S.pos));
    ring.setAttribute("transform", ringT(S.pos));
    roll.setAttribute("transform", rollT(S.pos));
    const c = clamp(Math.round(S.pos));
    if (c !== S.cur) {
      S.cur = c;
      grooveEls.forEach((g, i) => g.classList.toggle(P + "ahead", i > c));
      stage.setAttribute("aria-valuenow", String(c + 1));
      stage.setAttribute("aria-valuetext", label(c));
      readout.textContent = String(c + 1);
    }
  };
  const settle = () => {
    live.textContent = label(S.cur);
    pulse.classList.remove(P + "confirm");
    void pulse.getBoundingClientRect();
    pulse.classList.add(P + "confirm");
  };

  let raf = 0;
  const loop = () => {
    if (!S.dragging) {
      if (S.coast && Math.abs(S.vel) > 0.02) {
        S.pos += S.vel;
        S.vel *= 0.93;
        S.target = clamp(Math.round(S.pos));
        if (S.pos < 0 || S.pos > N - 1) { S.coast = false; S.vel = Math.max(-0.2, Math.min(0.2, S.vel)); }
      } else {
        S.coast = false;
        S.vel = (S.vel + (S.target - S.pos) * 0.18) * 0.62;
        S.pos += S.vel;
        if (Math.abs(S.target - S.pos) < 0.002 && Math.abs(S.vel) < 0.002) { S.pos = S.target; S.vel = 0; }
      }
    }
    paint();
    if (S.dragging || S.vel !== 0 || S.pos !== S.target) raf = requestAnimationFrame(loop);
    else { raf = 0; settle(); }
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

  const goTo = (v: number) => {
    S.target = clamp(v);
    S.coast = false;
    if (reduce()) { S.pos = S.target; S.vel = 0; paint(); settle(); return; }
    kick();
  };

  const local = (ev: PointerEvent) => {
    const r = stage.getBoundingClientRect(), k = 256 / r.width;
    return { x: (ev.clientX - r.left - r.width / 2) * k, y: (ev.clientY - r.top - r.height / 2) * k };
  };
  let lastA = 0, lastT = 0, moved = 0, downAt = 0, smooth = 0;
  /* a finger scrubs sideways, so up and down still scroll the page */
  let finger = false, lastX = 0, from = 0;
  const down = (ev: PointerEvent) => {
    const p = local(ev), d = Math.hypot(p.x, p.y);
    if (d > 128) return;
    finger = ev.pointerType === "touch";
    lastX = ev.clientX;
    from = S.target;
    if (finger) stage.classList.add(P + "touching");
    S.dragging = true;
    S.raw = S.pos;
    S.vel = 0;
    stage.classList.add(P + "dragging");
    lastA = (Math.atan2(p.y, p.x) * 180) / Math.PI;
    lastT = ev.timeStamp; moved = 0; downAt = d; smooth = 0;
    stage.setPointerCapture(ev.pointerId);
    kick();
  };
  const move = (ev: PointerEvent) => {
    if (!S.dragging) return;
    const p = local(ev), d = Math.hypot(p.x, p.y);
    const a = (Math.atan2(p.y, p.x) * 180) / Math.PI;
    let da = a - lastA;
    if (da > 180) da -= 360;
    if (da < -180) da += 360;
    lastA = a;
    if (finger) {
      da = ((ev.clientX - lastX) / 32) * STEP; // 32px of travel = one version
      moved += Math.abs(ev.clientX - lastX) / 2;
      lastX = ev.clientX;
    } else {
      if (d < 18) return;
      moved += Math.abs(da);
    }
    S.raw += da / STEP;
    S.pos = band(S.raw);
    const dt = Math.max(8, ev.timeStamp - lastT);
    lastT = ev.timeStamp;
    smooth = smooth * 0.5 + (da / STEP / dt) * 16.7 * 0.5; // versions per frame
  };
  const release = (ev: PointerEvent) => {
    if (!S.dragging) return;
    S.dragging = false;
    stage.classList.remove(P + "dragging", P + "touching");
    if (ev.type === "pointercancel") { goTo(from); return; }
    if (moved < 4 && downAt > R_IN - 3) { goTo(Math.round(((R_OUT - downAt) / (R_OUT - R_IN)) * (N - 1))); return; }
    const still = reduce() || ev.timeStamp - lastT > 90 || S.pos < 0 || S.pos > N - 1;
    S.vel = still ? 0 : Math.max(-0.45, Math.min(0.45, smooth));
    S.coast = S.vel !== 0;
    S.target = clamp(Math.round(S.pos));
    if (reduce()) { S.pos = S.target; paint(); }
    kick();
  };
  const key = (ev: KeyboardEvent) => {
    const k = ({ ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -5, PageUp: 5, Home: -N, End: N } as Record<string, number>)[ev.key];
    if (!k) return;
    goTo(S.target + k);
    ev.preventDefault();
  };

  stage.addEventListener("pointerdown", down);
  stage.addEventListener("pointermove", move);
  stage.addEventListener("pointerup", release);
  stage.addEventListener("pointercancel", release);
  stage.addEventListener("keydown", key);

  return {
    goTo,
    step: (d: number) => goTo(S.target + d),
    destroy() {
      cancelAnimationFrame(raf);
      stage.removeEventListener("pointerdown", down);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerup", release);
      stage.removeEventListener("pointercancel", release);
      stage.removeEventListener("keydown", key);
    },
  };
}

export function ScratchHistory({ size = "large", version = 19, className = "" }: ScratchHistoryProps) {
  const uid = useId().replace(/:/g, "");
  const v = Math.max(1, Math.min(N, Math.round(version))) - 1;
  const stage = useRef<HTMLDivElement>(null);
  const grooves = useRef<SVGGElement>(null);
  const rot = useRef<SVGGElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const pulse = useRef<SVGGElement>(null);
  const roll = useRef<SVGGElement>(null);
  const live = useRef<HTMLDivElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const api = useRef<ReturnType<typeof engine> | null>(null);
  const init = useRef(v).current; // the engine owns every later position
  const seen = useRef(v);

  useEffect(() => {
    const els = { stage: stage.current, grooves: grooves.current, rot: rot.current, ring: ring.current, pulse: pulse.current, roll: roll.current, live: live.current, readout: readout.current };
    if (Object.values(els).some((x) => !x)) return;
    const a = engine(els as Els, init);
    api.current = a;
    return () => {
      a.destroy();
      api.current = null;
    };
  }, [init]);

  useEffect(() => {
    if (v !== seen.current) api.current?.goTo(v);
    seen.current = v;
  }, [v]);

  return (
    <div className={`maito-scratch-history ${className}`} data-size={size}>
      <div
        ref={stage}
        className="maito-scratch-history-stage"
        tabIndex={0}
        role="slider"
        aria-label="Version history"
        aria-valuemin={1}
        aria-valuemax={N}
        aria-valuenow={init + 1}
        aria-valuetext={label(init)}
      >
        <svg className="maito-scratch-history-svg" viewBox="-128 -128 256 256" aria-hidden="true">
          <defs>
            <linearGradient id={uid + "-aurora"} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" className="maito-scratch-history-stop-a" />
              <stop offset=".3" className="maito-scratch-history-stop-b" />
              <stop offset=".65" className="maito-scratch-history-stop-c" />
              <stop offset="1" className="maito-scratch-history-stop-d" />
            </linearGradient>
            <clipPath id={uid + "-hub"}>
              <circle r="38" />
            </clipPath>
          </defs>
          <g ref={grooves}>
            {IDX.map((i) => (
              <circle key={i} r={grooveR(i)} className={"maito-scratch-history-groove" + (i > init ? " maito-scratch-history-ahead" : "")} />
            ))}
          </g>
          <g ref={pulse} className="maito-scratch-history-pulse">
            <g ref={rot} transform={rotT(init)}>
              {TICKS.map((a) => (
                <circle key={a} className={"maito-scratch-history-tick" + (a ? "" : " maito-scratch-history-tick-lead")} r="1.6" cy="-120" transform={`rotate(${a})`} />
              ))}
              <circle ref={ring} className="maito-scratch-history-ring" r="1" stroke={`url(#${uid}-aurora)`} transform={ringT(init)} />
            </g>
          </g>
          <circle className="maito-scratch-history-hub" r="40" />
          <g clipPath={`url(#${uid}-hub)`}>
            <g ref={roll} transform={rollT(init)}>
              {IDX.map((i) => (
                <text key={i} className="maito-scratch-history-num" y={i * LH} dy=".35em">
                  {i + 1}
                </text>
              ))}
            </g>
          </g>
        </svg>
      </div>
      <span ref={readout} className="maito-scratch-history-readout" aria-hidden="true">{init + 1}</span>
      <div className="maito-scratch-history-steps">
        <button type="button" aria-label="Previous version" onClick={() => api.current?.step(-1)}>‹</button>
        <button type="button" aria-label="Next version" onClick={() => api.current?.step(1)}>›</button>
      </div>
      <div ref={live} className="maito-scratch-history-sr" aria-live="polite" />
    </div>
  );
}
