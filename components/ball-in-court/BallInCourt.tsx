// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import "./BallInCourt.css";
import "../../tokens.css";

const SEAT = 28; // seat centre, measured from each end of the pill
const LEAP = 480; // launch speed, px/s
const G = 2600; // gravity, px/s²

type Spring = { v: number; vel: number };

export interface BallInCourtProps {
  /** Name of the first side. */
  you?: string;
  /** Name of the second side. */
  them?: string;
  /** Increment to pass the ball. */
  hit?: number;
}

export function BallInCourt({ you = "You", them = "Legal", hit = 0 }: BallInCourtProps) {
  const [turn, setTurn] = useState(0);
  const [said, setSaid] = useState("");
  const people = [you, them];

  const pillRef = useRef<HTMLButtonElement>(null);
  const ballRef = useRef<HTMLSpanElement>(null);
  const shadeRef = useRef<HTMLSpanElement>(null);
  const S = useRef({
    turn: 0, span: 0, reduce: false, raf: 0, last: 0,
    x: 0, vx: 0, y: 0, vy: 0, air: false, crouch: 0,
    sq: { v: 0, vel: 0 } as Spring,
  });

  const spring = (o: Spring, target: number, dt: number, k: number, d: number) => {
    o.vel += (k * (target - o.v) - d * o.vel) * dt;
    o.v += o.vel * dt;
    return Math.abs(target - o.v) > 0.002 || Math.abs(o.vel) > 0.02;
  };

  const paint = () => {
    const s = S.current, sy = 1 + s.sq.v, sx = 1 - s.sq.v * 0.6, h = Math.min(1, -s.y / 70);
    if (ballRef.current) ballRef.current.style.transform = `translate(${s.x}px,${s.y}px) scale(${sx},${sy})`;
    if (shadeRef.current) {
      shadeRef.current.style.transform = `translateX(${s.x}px) scale(${1 - h * 0.55})`;
      shadeRef.current.style.opacity = String(1 - h * 0.7);
    }
  };

  const tick = (t: number) => {
    const s = S.current, dt = Math.min(0.033, (t - s.last) / 1000), tx = s.turn ? s.span : 0;
    s.last = t;
    let moving = true;
    if (s.crouch > 0) {
      // anticipation: sink into the seat, then leap
      s.crouch -= dt;
      spring(s.sq, -0.3, dt, 900, 42);
      if (s.crouch <= 0) { s.air = true; s.vy = -LEAP; s.sq.vel = 8; }
    } else if (s.air) {
      s.vy += G * dt;
      s.y += s.vy * dt;
      // steer so the ball lands on the target seat, from wherever it is now
      const rem = (-s.vy + Math.sqrt(Math.max(0, s.vy * s.vy - 2 * G * s.y))) / G;
      const want = rem > 0.02 ? (tx - s.x) / rem : 0;
      s.vx += (want - s.vx) * Math.min(1, dt * 18);
      s.x += s.vx * dt;
      spring(s.sq, Math.min(0.16, (Math.abs(s.vy) / LEAP) * 0.16), dt, 420, 22);
      if (s.y >= 0 && s.vy > 0) {
        s.y = 0;
        s.sq.vel = (-8 * s.vy) / LEAP; // landing squash
        if (s.vy > 140) s.vy = -s.vy * 0.32; // follow-through bounce
        else { s.vy = 0; s.air = false; }
      }
    } else {
      s.vx += (220 * (tx - s.x) - 26 * s.vx) * dt;
      s.x += s.vx * dt;
      const m = spring(s.sq, 0, dt, 420, 22);
      moving = m || Math.abs(tx - s.x) > 0.1 || Math.abs(s.vx) > 1;
      if (!moving) { s.x = tx; s.vx = 0; s.sq.v = 0; s.sq.vel = 0; }
    }
    paint();
    s.raf = moving ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    const s = S.current;
    if (!s.raf) { s.last = performance.now(); s.raf = requestAnimationFrame(tick); }
  };

  const pass = () => {
    const s = S.current;
    s.turn = 1 - s.turn;
    setTurn(s.turn);
    setSaid(`${people[s.turn]}'s turn.`);
    if (s.reduce) { s.x = s.turn ? s.span : 0; paint(); return; }
    if (s.air) s.vy = -LEAP; // struck mid-air: turns back from where it is
    else if (s.crouch <= 0) s.crouch = 0.09;
    wake();
  };

  useEffect(() => {
    const s = S.current, el = pillRef.current;
    if (!el) return;
    s.reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const measure = () => {
      s.span = Math.max(0, el.clientWidth - SEAT * 2);
      if (!s.air && s.crouch <= 0) { s.x = s.turn ? s.span : 0; s.vx = 0; paint(); }
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => { ro.disconnect(); cancelAnimationFrame(s.raf); s.raf = 0; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const firstHit = useRef(hit);
  useEffect(() => { if (hit !== firstHit.current) { firstHit.current = hit; pass(); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [hit]);

  const p = "maito-ball-in-court-";
  return (
    <span className={`${p}root`}>
      <button ref={pillRef} className={`${p}pill`} type="button" aria-label={`Pass turn to ${people[1 - turn]}`} onClick={pass}>
        {[0, 1].map((i) => (
          <span key={i} className={`${p}name${i === turn ? ` ${p}on` : ""}`}>{people[i]}</span>
        ))}
        <span ref={shadeRef} className={`${p}shade`} aria-hidden="true" />
        <span ref={ballRef} className={`${p}ball`} aria-hidden="true" />
      </button>
      <span className={`${p}sr`} aria-live="polite">{said}</span>
    </span>
  );
}
