// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import "./BreakawayTicket.css";
import "../../tokens.css";

export type BreakawayTicketProps = {
  title?: string;
  seat?: string;
  /** Small label above the seat. */
  seatLabel?: string;
  /** Number of perforation joints, 6 to 12. */
  joints?: number;
  defaultTorn?: boolean;
  onTornChange?: (torn: boolean) => void;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
};

/** Travel of the stub, in px, between attached and torn. */
const TRAVEL = 36;
const STIFFNESS = 260;
const DAMPING = 20;
/** Opposite-direction kick that gives the click its counter-move, px/s. */
const KICK = 280;

const rubber = (x: number) => (x < 0 ? x * 0.3 : x > TRAVEL ? TRAVEL + (x - TRAVEL) * 0.3 : x);

export function BreakawayTicket({
  title = "Oaxaca",
  seat = "14C",
  seatLabel = "Seat",
  joints = 9,
  defaultTorn = false,
  onTornChange,
  ariaLabel = "Boarding pass",
  className,
  style,
}: BreakawayTicketProps) {
  const count = Math.min(12, Math.max(6, Math.round(joints)));
  const [torn, setTorn] = useState(defaultTorn);
  const [broken, setBroken] = useState(defaultTorn ? count : 0);
  const [held, setHeld] = useState(false);
  const stub = useRef<HTMLButtonElement>(null);
  const pos = useRef(defaultTorn ? TRAVEL : 0);
  const vel = useRef(0);
  const target = useRef(pos.current);
  const frame = useRef(0);
  const tornRef = useRef(defaultTorn);
  const countRef = useRef(count);
  const drag = useRef<{ start: number; origin: number; moved: boolean; lastX: number; lastT: number } | null>(null);
  const swallowClick = useRef(false);
  countRef.current = count;

  const apply = (x: number) => {
    pos.current = x;
    const p = Math.min(1, Math.max(0, x / TRAVEL));
    const el = stub.current;
    if (el) {
      el.style.setProperty("--bkt-x", `${x.toFixed(2)}px`);
      el.style.setProperty("--bkt-p", p.toFixed(4));
    }
    setBroken(Math.min(countRef.current, Math.floor(p * countRef.current + 0.001)));
  };

  const stop = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
  };

  const settle = (next: boolean, velocity: number) => {
    if (next !== tornRef.current) {
      tornRef.current = next;
      setTorn(next);
      onTornChange?.(next);
    }
    target.current = next ? TRAVEL : 0;
    stop();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      vel.current = 0;
      apply(target.current);
      return;
    }
    vel.current = velocity;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      const offset = pos.current - target.current;
      vel.current += (-STIFFNESS * offset - DAMPING * vel.current) * dt;
      const x = pos.current + vel.current * dt;
      if (Math.abs(x - target.current) < 0.05 && Math.abs(vel.current) < 2) {
        vel.current = 0;
        frame.current = 0;
        apply(target.current);
        return;
      }
      apply(x);
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  useEffect(() => stop, []);

  useEffect(() => {
    if (!frame.current && !drag.current) apply(pos.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    drag.current = { start: e.clientX, origin: pos.current, moved: false, lastX: pos.current, lastT: e.timeStamp };
    e.currentTarget.setPointerCapture(e.pointerId);
    setHeld(true);
  };

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    const delta = e.clientX - d.start;
    if (!d.moved) {
      if (Math.abs(delta) < 4) return;
      d.moved = true;
      stop();
      d.origin = pos.current;
      d.start = e.clientX;
      d.lastX = pos.current;
      d.lastT = e.timeStamp;
      vel.current = 0;
      return;
    }
    const x = rubber(d.origin + delta);
    const dt = (e.timeStamp - d.lastT) / 1000;
    if (dt > 0) vel.current = vel.current * 0.4 + ((x - d.lastX) / dt) * 0.6;
    d.lastX = x;
    d.lastT = e.timeStamp;
    apply(x);
  };

  const release = (e: PointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    const d = drag.current;
    drag.current = null;
    setHeld(false);
    if (!d?.moved) return;
    if (!cancelled) swallowClick.current = true;
    const stale = e.timeStamp - d.lastT > 80;
    const velocity = stale ? 0 : Math.max(-1600, Math.min(1600, vel.current));
    settle(pos.current + velocity * 0.12 > TRAVEL / 2, velocity);
  };

  const onClick = () => {
    if (swallowClick.current) {
      swallowClick.current = false;
      return;
    }
    const next = !tornRef.current;
    settle(next, vel.current + (next ? -KICK : KICK));
  };

  return (
    <div
      className={["maito-breakaway-ticket", className].filter(Boolean).join(" ")}
      style={style}
      role="group"
      aria-label={ariaLabel}
      data-torn={torn || undefined}
    >
      <div className="maito-breakaway-ticket-body">
        <span className="maito-breakaway-ticket-title">{title}</span>
      </div>
      <div className="maito-breakaway-ticket-seam" aria-hidden="true">
        {Array.from({ length: count }, (_, k) => (
          <span key={k} className="maito-breakaway-ticket-joint" data-broken={k < broken || undefined} />
        ))}
      </div>
      <button
        ref={stub}
        className="maito-breakaway-ticket-stub"
        type="button"
        style={{ "--bkt-x": `${defaultTorn ? TRAVEL : 0}px`, "--bkt-p": defaultTorn ? 1 : 0 } as CSSProperties}
        aria-label={torn ? "Reattach stub" : "Tear off stub"}
        aria-pressed={torn}
        data-held={held || undefined}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={(e) => release(e, false)}
        onPointerCancel={(e) => release(e, true)}
        onClick={onClick}
      >
        <span className="maito-breakaway-ticket-face">
          <span className="maito-breakaway-ticket-aurora" aria-hidden="true" />
          <span className="maito-breakaway-ticket-label">{seatLabel}</span>
          <span className="maito-breakaway-ticket-seat">{seat}</span>
        </span>
      </button>
      <span className="maito-breakaway-ticket-sr" aria-live="polite">
        {torn ? "Stub torn off" : ""}
      </span>
    </div>
  );
}

export default BreakawayTicket;
