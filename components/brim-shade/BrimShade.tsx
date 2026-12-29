// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./BrimShade.css";
import "../../tokens.css";

export type BrimShadeProps = {
  /** Amount hidden under the brim. */
  balance?: number;
  /** Name of the value. */
  label?: string;
  className?: string;
};

const LIFT = 58; /* px the brim travels; keep in sync with --mbs-lift */
const STIFF = 260;
const DAMP = 18;

const money = (v: number) => {
  const [int, dec] = Math.abs(v).toFixed(2).split(".");
  return (v < 0 ? "−" : "") + "$" + int.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "." + dec;
};
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/* past the limits the brim follows the pointer with growing resistance */
const band = (p: number) => (p > 1 ? 1 + (1 - 1 / (1 + (p - 1) * 1.2)) * 0.45 : p < 0 ? -(1 - 1 / (1 - p * 1.2)) * 0.25 : p);

export function BrimShade({ balance = 12450, label = "Balance", className = "" }: BrimShadeProps) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(balance);
  const [live, setLive] = useState("");
  const root = useRef<HTMLButtonElement>(null);
  const sim = useRef({ p: 0, v: 0, target: 0, raf: 0, last: 0 });
  const drag = useRef<{ x: number; y: number; p: number; handle: boolean; moved: boolean; t: number } | null>(null);
  const openRef = useRef(false);
  const amount = useRef(balance);
  const text = useRef("");
  text.current = label + " " + money(balance);

  const paint = (p: number) => root.current?.style.setProperty("--mbs-p", p.toFixed(4));

  /* one spring owns the brim: a new target or a release continues from the current position and speed */
  const run = useCallback(() => {
    const s = sim.current;
    if (s.raf) return;
    s.last = 0;
    const tick = (now: number) => {
      const dt = s.last ? Math.min(0.032, (now - s.last) / 1000) : 1 / 60;
      s.last = now;
      s.v += (STIFF * (s.target - s.p) - DAMP * s.v) * dt;
      s.p += s.v * dt;
      if (Math.abs(s.target - s.p) < 0.001 && Math.abs(s.v) < 0.01) {
        s.p = s.target;
        s.v = 0;
        s.raf = 0;
        paint(s.p);
        return;
      }
      paint(s.p);
      s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  }, []);

  const go = useCallback(
    (next: boolean, kick: number) => {
      const s = sim.current;
      if (openRef.current !== next) {
        openRef.current = next;
        setOpen(next);
        setLive(next ? text.current : "Hidden");
      }
      s.target = next ? 1 : 0;
      if (still()) {
        cancelAnimationFrame(s.raf);
        s.raf = 0;
        s.p = s.target;
        s.v = 0;
        paint(s.p);
        return;
      }
      s.v += kick;
      run();
    },
    [run],
  );
  /* a tap winds up against the move first: a small dip before the lift, a small rise before the drop */
  const toggle = () => go(!openRef.current, openRef.current ? 2 : -3);

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  /* the amount rolls to a new balance from wherever it is */
  useEffect(() => {
    const from = amount.current;
    if (from === balance) return;
    if (still()) {
      amount.current = balance;
      setShown(balance);
      return;
    }
    let raf = 0;
    let t0 = 0;
    const tick = (now: number) => {
      t0 ||= now;
      const t = Math.min(1, (now - t0) / 700);
      const v = from + (balance - from) * (1 - Math.pow(1 - t, 4));
      amount.current = t < 1 ? v : balance;
      setShown(amount.current);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [balance]);

  /* lower the brim when the page is left */
  useEffect(() => {
    const drop = () => openRef.current && go(false, 0);
    const vis = () => document.hidden && drop();
    document.addEventListener("visibilitychange", vis);
    window.addEventListener("blur", drop);
    return () => {
      document.removeEventListener("visibilitychange", vis);
      window.removeEventListener("blur", drop);
    };
  }, [go]);

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    /* a finger drags only by the brim, so a swipe on the rest of the card scrolls the page; a mouse drags anywhere */
    const handle = e.pointerType === "mouse" || !!(e.target as Element).closest(".maito-brim-shade-brim");
    drag.current = { x: e.clientX, y: e.clientY, p: sim.current.p, handle, moved: false, t: e.timeStamp };
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    const dy = d.y - e.clientY;
    if (!d.moved && Math.abs(dy) < 4) return;
    const s = sim.current;
    if (!d.handle) {
      if (Math.hypot(e.clientX - d.x, dy) > 8) drag.current = null;
      return;
    }
    if (!d.moved) {
      d.moved = true;
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    }
    const next = band(d.p + dy / LIFT);
    const dt = Math.max(1, e.timeStamp - d.t) / 1000;
    s.v = s.v * 0.4 + ((next - s.p) / dt) * 0.6;
    s.p = next;
    d.t = e.timeStamp;
    paint(next);
  };
  const up = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    if (!d.moved) return toggle();
    const s = sim.current;
    if (e.timeStamp - d.t > 80) s.v = 0;
    s.v = Math.max(-10, Math.min(10, s.v));
    go(s.p + s.v * 0.12 > 0.5, 0);
  };
  /* the browser took the gesture (a scroll): never count it as a tap */
  const cancel = () => {
    const d = drag.current;
    drag.current = null;
    if (d?.moved) go(openRef.current, 0);
  };
  const key = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Escape" && openRef.current) go(false, 2);
  };

  return (
    <div className={`maito-brim-shade ${className}`}>
      <button
        ref={root}
        type="button"
        className="maito-brim-shade-card"
        aria-pressed={open}
        aria-label={(open ? "Hide " : "Show ") + label}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={cancel}
        onClick={(e) => e.detail === 0 && toggle()}
        onKeyDown={key}
      >
        <span className="maito-brim-shade-slot">
          <span className="maito-brim-shade-value">{money(shown)}</span>
          <span className="maito-brim-shade-brim" />
        </span>
        <span className="maito-brim-shade-lbl">{label}</span>
      </button>
      <p className="maito-brim-shade-sr" aria-live="polite">{live}</p>
    </div>
  );
}
