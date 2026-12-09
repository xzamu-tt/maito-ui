// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import "./GrainHorizonProgress.css";
import "../../tokens.css";

type Status = "run" | "paused" | "error";

export interface GrainHorizonProgressProps {
  /** Progress from 0 to 100. */
  value?: number;
  /** Running, paused or failed. */
  status?: Status;
  /** Label while running. */
  label?: string;
}

const STIFF = 170, DAMP = 18, STEP = 1 / 120;

export function GrainHorizonProgress({ value = 18, status = "run", label = "Uploading" }: GrainHorizonProgressProps) {
  const target = Math.max(0, Math.min(100, value));
  const [n, setN] = useState(0);
  const [q, setQ] = useState(0);
  const [said, setSaid] = useState("");
  const moveRef = useRef<HTMLDivElement>(null);
  const edgeRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const clipInRef = useRef<HTMLDivElement>(null);
  const S = useRef({ target, status, pos: 0, vel: 0, num: 0, reduce: false, raf: 0, last: 0, n: 0, q: 0, glow: false });
  S.current.target = target;
  S.current.status = status;

  const done = status === "run" && q >= 4;
  const shownLabel = status === "error" ? "Failed" : status === "paused" ? "Paused" : done ? "Done" : label;

  const tick = (now: number) => {
    const s = S.current;
    let dt = Math.min(0.064, (now - s.last) / 1000);
    s.last = now;
    const goal = s.status === "error" ? 0 : s.target;
    if (s.reduce) { s.pos = goal; s.vel = 0; s.num = s.target; }
    else {
      // spring: keeps its velocity, so a new value mid-flight continues from here
      for (; dt > 0; dt -= STEP) {
        const h = Math.min(STEP, dt);
        s.vel += (STIFF * (goal - s.pos) - DAMP * s.vel) * h;
        s.pos += s.vel * h;
        s.num += (s.target - s.num) * (1 - Math.exp(-h / 0.16));
      }
      if (Math.abs(goal - s.pos) < 0.02 && Math.abs(s.vel) < 0.05) { s.pos = goal; s.vel = 0; }
      if (Math.abs(s.target - s.num) < 0.3) s.num = s.target;
    }
    const moving = s.pos !== goal || s.num !== s.target;
    const c = Math.max(0, Math.min(100, s.pos));
    if (moveRef.current) moveRef.current.style.transform = `translateY(${s.pos}%)`;
    if (clipRef.current) clipRef.current.style.transform = `translateY(${c - 100}%)`;
    if (clipInRef.current) clipInRef.current.style.transform = `translateY(${100 - c}%)`;
    const glow = !s.reduce && (Math.abs(goal - s.pos) > 0.5 || Math.abs(s.vel) > 4);
    if (glow !== s.glow && edgeRef.current) { s.glow = glow; edgeRef.current.style.opacity = glow ? "1" : "0"; }

    const num = Math.round(s.num);
    if (num !== s.n) { s.n = num; setN(num); }
    const quarter = Math.floor(s.num / 25 + 0.02);
    if (quarter !== s.q) {
      if (quarter > s.q && s.status !== "error") setSaid(quarter >= 4 ? "Done" : `${quarter * 25}%`);
      s.q = quarter; setQ(quarter);
    }
    s.raf = moving ? requestAnimationFrame(tick) : 0;
  };

  useEffect(() => {
    const s = S.current;
    s.reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => { cancelAnimationFrame(s.raf); s.raf = 0; };
  }, []);

  useEffect(() => {
    const s = S.current, gap = (status === "error" ? 0 : target) - s.pos;
    // anticipation: a small kick against the direction of travel
    if (!s.reduce && Math.abs(gap) > 1) s.vel -= Math.sign(gap) * Math.min(40, 14 + Math.abs(gap) * 0.5);
    if (!s.raf) { s.last = performance.now(); s.raf = requestAnimationFrame(tick); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, status]);

  const firstStatus = useRef(true);
  useEffect(() => {
    if (firstStatus.current) { firstStatus.current = false; return; }
    setSaid(status === "error" ? "Failed" : status === "paused" ? "Paused" : label);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const p = "maito-grain-horizon-progress-";
  const text = (
    <>
      <span className={`${p}lbl`}>{shownLabel}</span>
      <span className={`${p}num`}>{n}<span className={`${p}pct`}>%</span></span>
    </>
  );

  return (
    <div
      className={`${p}root${done ? ` ${p}done` : ""}`}
      tabIndex={0}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={n}
      aria-valuetext={`${n}%, ${shownLabel}`}
    >
      <div className={`${p}txt`} aria-hidden="true">{text}</div>
      <div ref={moveRef} className={`${p}move`} style={{ transform: "translateY(0%)" }}>
        <div className={`${p}fill`} />
        <div ref={edgeRef} className={`${p}edge`} style={{ opacity: 0 }} />
      </div>
      <div className={`${p}sheen`} />
      <div ref={clipRef} className={`${p}clip`} aria-hidden="true" style={{ transform: "translateY(-100%)" }}>
        <div ref={clipInRef} className={`${p}txt ${p}over`} style={{ transform: "translateY(100%)" }}>{text}</div>
      </div>
      <p className={`${p}sr`} aria-live="polite">{said}</p>
    </div>
  );
}
