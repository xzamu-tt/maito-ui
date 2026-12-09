// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import "./ShadowboxCard.css";
import "../../tokens.css";

export interface ShadowboxCardProps {
  /** Label on the pane. */
  title?: string;
}

/* resting lean of the box, and how far the pointer can turn it (deg) */
const BASE_X = -12;
const BASE_Y = 22;
const RANGE_X = 9;
const RANGE_Y = 14;
const STIFFNESS = 170;
const DAMPING = 16;

export function ShadowboxCard({ title = "Analytics" }: ShadowboxCardProps) {
  const boxRef = useRef<HTMLSpanElement>(null);
  const [selected, setSelected] = useState(false);
  /* tilt spring: position, velocity, target per axis; the loop stops when settled */
  const sim = useRef({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, raf: 0, last: 0 });

  const run = () => {
    const m = sim.current;
    if (m.raf) return;
    m.last = 0;
    const step = (now: number) => {
      const dt = m.last ? Math.min((now - m.last) / 1000, 1 / 30) : 1 / 60;
      m.last = now;
      m.vx += (STIFFNESS * (m.tx - m.x) - DAMPING * m.vx) * dt;
      m.vy += (STIFFNESS * (m.ty - m.y) - DAMPING * m.vy) * dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      const still = Math.abs(m.vx) + Math.abs(m.vy) < 0.05 && Math.abs(m.tx - m.x) + Math.abs(m.ty - m.y) < 0.02;
      if (still) { m.x = m.tx; m.y = m.ty; m.vx = 0; m.vy = 0; }
      if (boxRef.current) {
        boxRef.current.style.transform = `rotateX(${(BASE_X + m.x).toFixed(2)}deg) rotateY(${(BASE_Y + m.y).toFixed(2)}deg)`;
      }
      m.raf = still ? 0 : requestAnimationFrame(step);
    };
    m.raf = requestAnimationFrame(step);
  };

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse" || calm()) return;
    const r = e.currentTarget.getBoundingClientRect();
    sim.current.ty = (((e.clientX - r.left) / r.width) * 2 - 1) * RANGE_Y;
    sim.current.tx = -(((e.clientY - r.top) / r.height) * 2 - 1) * RANGE_X;
    run();
  };

  const onLeave = () => {
    sim.current.tx = 0;
    sim.current.ty = 0;
    run();
  };

  const toggle = () => {
    const next = !selected;
    setSelected(next);
    if (calm()) return;
    /* follow-through: the frame takes the recoil of the pane and settles */
    sim.current.vy += next ? 90 : -55;
    sim.current.vx += next ? 40 : -25;
    run();
  };

  return (
    <button
      type="button"
      className={`maito-shadowbox-card${selected ? " maito-shadowbox-card-is-selected" : ""}`}
      aria-pressed={selected}
      aria-label={title}
      onClick={toggle}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <span ref={boxRef} className="maito-shadowbox-card-box" aria-hidden="true">
        <span className="maito-shadowbox-card-face maito-shadowbox-card-back" />
        <span className="maito-shadowbox-card-side maito-shadowbox-card-left" />
        <span className="maito-shadowbox-card-side maito-shadowbox-card-right" />
        <span className="maito-shadowbox-card-shadow" />
        <span className="maito-shadowbox-card-pane">
          <span className="maito-shadowbox-card-aurora" />
          <span className="maito-shadowbox-card-title">{title}</span>
        </span>
        <span className="maito-shadowbox-card-face maito-shadowbox-card-front" />
      </span>
    </button>
  );
}

export default ShadowboxCard;
