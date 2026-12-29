// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./TrailNumber.css";
import "../../tokens.css";

export interface TrailNumberProps {
  /** The number shown now, from 0 to 100. */
  value?: number;
  /** How many earlier values stay behind as faded copies, from 0 to 4. */
  trail?: number;
  /** Accessible name of the number. */
  label?: string;
  className?: string;
}

const MAX_TRAIL = 4;
/** Pixels between two points on the level scale. */
const UNIT = 1.8;
/** Height of one earlier value when they are laid out beside the number. */
const ROW = 44;
const FADE = [0.34, 0.2, 0.12, 0.07];
/** Spring for the level: a little under-damped, so it overshoots once and rests. */
const STIFF = 170;
const DAMP = 18;
/** How fast the digits roll toward the new value, per second. */
const ROLL = 9;

type Ghost = { id: number; v: number };

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const levelOf = (v: number) => (100 - v) * UNIT;

export function TrailNumber({ value = 72, trail = 3, label = "Active users", className }: TrailNumberProps) {
  const now = clamp(Math.round(value), 0, 100);
  const [first] = useState(now);
  const [shown, setShown] = useState(now);
  const [moving, setMoving] = useState(false);
  const [ghosts, setGhosts] = useState<Ghost[]>([]);
  const [said, setSaid] = useState("");
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const el = useRef<HTMLSpanElement>(null);
  const last = useRef(now);
  const serial = useRef(0);
  const sim = useRef({ y: levelOf(now), v: 0, n: now, target: now, raf: 0, t: 0 });

  /* Each change leaves the old value behind and springs the number to its new level. */
  useEffect(() => {
    const prev = last.current;
    if (prev === now) return;
    last.current = now;
    serial.current += 1;
    const id = serial.current;
    setGhosts((g) => [{ id, v: prev }, ...g].slice(0, MAX_TRAIL));
    setSaid(`${label} ${now}, was ${prev}`);

    const s = sim.current;
    const to = levelOf(now);
    const place = () => {
      if (el.current) el.current.style.transform = `translateY(${s.y.toFixed(2)}px)`;
    };
    s.target = now;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      s.y = to;
      s.v = 0;
      s.n = now;
      place();
      setShown(now);
      setMoving(false);
      return;
    }

    /* Anticipation: a kick away from the goal, added to whatever speed it already has. */
    const gap = to - s.y;
    s.v -= Math.sign(gap) * Math.min(260, Math.abs(gap) * 12);
    setMoving(true);
    if (s.raf) return;

    s.t = 0;
    const tick = (time: number) => {
      const dt = s.t ? Math.min(0.032, (time - s.t) / 1000) : 0.016;
      s.t = time;
      const goal = levelOf(s.target);
      s.v += (STIFF * (goal - s.y) - DAMP * s.v) * dt;
      s.y += s.v * dt;
      s.n += (s.target - s.n) * (1 - Math.exp(-ROLL * dt));
      const rolled = Math.abs(s.target - s.n) < 0.5;
      const rested = Math.abs(goal - s.y) < 0.1 && Math.abs(s.v) < 2;
      if (rolled && rested) {
        s.y = goal;
        s.v = 0;
        s.n = s.target;
        s.raf = 0;
        place();
        setShown(s.target);
        setMoving(false);
        return;
      }
      place();
      setShown(Math.round(s.n));
      s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  }, [now, label]);

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  useEffect(() => {
    const s = sim.current;
    return () => {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, []);

  const kept = ghosts.slice(0, clamp(Math.round(trail), 0, MAX_TRAIL));
  const shownOpen = open && kept.length > 0;
  /* open: the copies line up beside the number, newest first, one row each */
  const rowTop = clamp(levelOf(now) - ((kept.length - 1) * ROW) / 2, 0, 244 - kept.length * ROW);
  const cls = ["maito-trail-number", className].filter(Boolean).join(" ");

  return (
    <div
      ref={root}
      className={cls}
      role="button"
      tabIndex={0}
      aria-expanded={shownOpen}
      aria-label={shownOpen ? `${label}: ${now}, earlier ${kept.map((g) => g.v).join(", ")}` : `${label}: ${now}`}
      data-open={shownOpen || undefined}
      onClick={() => setOpen((o) => !o)}
      onBlur={() => setOpen(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        setOpen((o) => !o);
      }}
    >
      {kept.map((g, i) => (
        <span
          key={g.id}
          className="maito-trail-number-ghost"
          aria-hidden="true"
          style={{ transform: shownOpen ? `translate(calc(100% + 16px), ${rowTop + i * ROW}px)` : `translateY(${levelOf(g.v)}px)` }}
        >
          <span className="maito-trail-number-fade" style={{ "--tn-o": FADE[i] } as CSSProperties}>
            {g.v}
          </span>
        </span>
      ))}
      <span
        ref={el}
        className="maito-trail-number-now"
        data-moving={moving ? "true" : undefined}
        aria-hidden="true"
        style={{ transform: `translateY(${levelOf(first)}px)` }}
      >
        <span className="maito-trail-number-ink">{shown}</span>
        <span className="maito-trail-number-aurora">{shown}</span>
      </span>
      <span className="maito-trail-number-sr" aria-live="polite">
        {said}
      </span>
    </div>
  );
}
