// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import "./DogEarStepNode.css";
import "../../tokens.css";

const s = {
  root: "maito-dog-ear-step-node-root",
  step: "maito-dog-ear-step-node-step",
  compact: "maito-dog-ear-step-node-compact",
  kind: "maito-dog-ear-step-node-kind",
  title: "maito-dog-ear-step-node-title",
  ear: "maito-dog-ear-step-node-ear",
  hole: "maito-dog-ear-step-node-hole",
  flap: "maito-dog-ear-step-node-flap",
  aurora: "maito-dog-ear-step-node-aurora",
  sr: "maito-dog-ear-step-node-sr",
};

export type StepNodeSize = "full" | "compact";

export type DogEarStepNodeProps = {
  /** Full card with a kind line, or a small card with only the title. */
  size?: StepNodeSize;
  /** The step name. */
  title?: string;
  /** The kind line shown above the title on the full card. */
  kind?: string;
  className?: string;
};

/* fold sizes in px: the leg of the folded triangle at rest and when marked */
const S = 56, REST = 20;
const STIFF = 320, DAMP = 22;
const fold = (t: number) => `translate(${S} 0) scale(${(t / S).toFixed(4)}) translate(${-S} 0)`;
const band = (t: number) => (t < REST ? REST - (REST - t) * 0.35 : t > S ? S + (t - S) * 0.35 : t);

export const DEFAULT_TITLE = "Invoices inbox";
export const DEFAULT_KIND = "Email received";

export function DogEarStepNode({ size = "full", title = DEFAULT_TITLE, kind = DEFAULT_KIND, className }: DogEarStepNodeProps) {
  const [marked, setMarked] = useState(false);
  const [said, setSaid] = useState("");
  const gradId = useId();
  const shape = useRef<SVGGElement>(null);
  const aurora = useRef<SVGPathElement>(null);
  const markedRef = useRef(false);
  /* one spring drives the fold; it keeps position and velocity between states */
  const sim = useRef({ pos: REST, vel: 0, target: REST, raf: 0, last: 0 });
  const drag = useRef<{ x: number; y: number; t0: number; moved: boolean; lastT: number; lastAt: number } | null>(null);
  const hover = useRef(false);
  const skipClick = useRef(false);

  const paint = () => {
    const { pos } = sim.current;
    shape.current?.setAttribute("transform", fold(pos));
    if (aurora.current) aurora.current.style.opacity = String(Math.min(1, Math.max(0, (pos - REST) / (S - REST))));
  };

  const tick = (now: number) => {
    const m = sim.current;
    const dt = Math.min(0.033, m.last ? (now - m.last) / 1000 : 0.016);
    m.last = now;
    m.vel += (STIFF * (m.target - m.pos) - DAMP * m.vel) * dt;
    m.pos += m.vel * dt;
    if (Math.abs(m.vel) < 2 && Math.abs(m.target - m.pos) < 0.05) {
      m.pos = m.target;
      m.vel = 0;
      m.raf = 0;
      paint();
      return;
    }
    paint();
    m.raf = requestAnimationFrame(tick);
  };

  const go = (target: number) => {
    const m = sim.current;
    m.target = target;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(m.raf);
      m.raf = 0;
      m.pos = target;
      m.vel = 0;
      paint();
    } else if (!m.raf) {
      m.last = 0;
      m.raf = requestAnimationFrame(tick);
    }
  };

  const rest = (on = markedRef.current) => (on ? S : REST) + (hover.current ? 3 : 0);

  const commit = (on: boolean) => {
    if (on !== markedRef.current) setSaid(on ? "Step marked." : "Mark removed.");
    markedRef.current = on;
    setMarked(on);
    go(rest(on));
  };

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, t0: 0, moved: false, lastT: sim.current.pos, lastAt: e.timeStamp };
    skipClick.current = false;
    /* anticipation: the corner tightens before it peels */
    go((markedRef.current ? S : REST) - 3);
  };

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    /* travel along the diagonal, from the corner toward the middle of the card */
    const along = (d.x - e.clientX + e.clientY - d.y) / 2;
    const m = sim.current;
    if (!d.moved) {
      if (Math.abs(along) < 3) return;
      d.moved = true;
      d.t0 = m.pos - along;
      cancelAnimationFrame(m.raf);
      m.raf = 0;
    }
    const t = band(d.t0 + along);
    const dt = (e.timeStamp - d.lastAt) / 1000;
    if (dt > 0) m.vel = m.vel * 0.4 + ((t - d.lastT) / dt) * 0.6;
    d.lastT = t;
    d.lastAt = e.timeStamp;
    m.pos = t;
    paint();
  };

  const onUp = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (e.type === "pointercancel") { go(rest()); return; }
    if (!d.moved) return; /* a plain press: the click toggles */
    skipClick.current = true;
    const m = sim.current;
    if (e.timeStamp - d.lastAt > 80) m.vel = 0;
    m.vel = Math.max(-1600, Math.min(1600, m.vel));
    commit(m.pos + m.vel * 0.12 > (REST + S) / 2);
  };

  const onHover = (on: boolean) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") return;
    hover.current = on;
    if (!drag.current) go(rest());
  };

  return (
    <div className={`${s.root}${className ? " " + className : ""}`}>
      <div className={`${s.step}${size === "compact" ? " " + s.compact : ""}`} role="group" aria-label={`${title} step`}>
        {size !== "compact" && <span className={s.kind}>{kind}</span>}
        <span className={s.title}>{title}</span>
        <button
          type="button"
          className={s.ear}
          aria-pressed={marked}
          aria-label="Mark step"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerEnter={onHover(true)}
          onPointerLeave={onHover(false)}
          onClick={() => {
            if (skipClick.current) { skipClick.current = false; return; }
            commit(!markedRef.current);
          }}
        >
          <svg viewBox={`0 0 ${S} ${S}`} aria-hidden="true">
            <defs>
              <linearGradient id={gradId} x1="1" y1="0" x2="0" y2="1">
                <stop offset="0.5" className={`${s.aurora}-a`} />
                <stop offset="0.66" className={`${s.aurora}-b`} />
                <stop offset="0.84" className={`${s.aurora}-c`} />
                <stop offset="1" className={`${s.aurora}-d`} />
              </linearGradient>
            </defs>
            <g ref={shape} transform={fold(REST)}>
              <path className={s.hole} d={`M-2 -2H${S + 2}V${S + 2}Z`} />
              <path className={s.flap} d={`M0 0L${S} ${S}H0Z`} vectorEffect="non-scaling-stroke" />
              <path ref={aurora} className={s.aurora} d={`M0 0L${S} ${S}H0Z`} fill={`url(#${gradId})`} style={{ opacity: 0 }} />
            </g>
          </svg>
        </button>
      </div>
      <p className={s.sr} aria-live="polite">{said}</p>
    </div>
  );
}

export default DogEarStepNode;
