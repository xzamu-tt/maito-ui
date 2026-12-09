// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import "./CleanRecordBadge.css";
import "../../tokens.css";

type Status = "ok" | "minor" | "major";

export type CleanRecordBadgeProps = {
  /** Counter: each increase adds one clean day. */
  day?: number;
  /** Counter: each increase logs an incident today (minor, then major). */
  incident?: number;
  className?: string;
};

const START_STREAK = 24;
const STIFFNESS = 260, DAMPING = 14;
const SLOTS = ["", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/** One place of the count: a column that rolls to its digit, or to blank when the place is leaving. */
function Place({ digit, place, enter }: { digit: number; place: number; enter: boolean }) {
  const [rollsIn] = useState(enter);
  return (
    <span className="maito-clean-record-badge-place">
      <span
        className={"maito-clean-record-badge-col" + (rollsIn ? " maito-clean-record-badge-col-in" : "")}
        style={{ transform: `translateY(${(-(digit + 1) / SLOTS.length) * 100}%)`, transitionDelay: `${60 + place * 40}ms` }}
      >
        {SLOTS.map((d) => <span key={d} className="maito-clean-record-badge-slot">{d}</span>)}
      </span>
    </span>
  );
}

export function CleanRecordBadge({ day = 0, incident = 0, className }: CleanRecordBadgeProps) {
  const [streak, setStreak] = useState(START_STREAK);
  const [status, setStatus] = useState<Status>("ok");
  const [hold, setHold] = useState(0);
  const [ready, setReady] = useState(false);
  const [live, setLive] = useState("");
  const gradId = useId();
  const shieldRef = useRef<HTMLSpanElement>(null);
  const spring = useRef({ s: 1, v: 0, t: 0, raf: 0 });
  const holdTimer = useRef(0);
  const prevDay = useRef(day);
  const prevIncident = useRef(incident);

  useEffect(() => {
    setReady(true);
    return () => {
      cancelAnimationFrame(spring.current.raf);
      window.clearTimeout(holdTimer.current);
    };
  }, []);

  /** Push the shield down; the spring carries it back past rest and settles. Adds to any motion in flight. */
  const kick = (velocity: number) => {
    const el = shieldRef.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const sp = spring.current;
    sp.v += velocity;
    if (sp.raf) return;
    sp.t = 0;
    const step = (now: number) => {
      const dt = sp.t ? Math.min(0.032, (now - sp.t) / 1000) : 0.016;
      sp.t = now;
      sp.v += (-STIFFNESS * (sp.s - 1) - DAMPING * sp.v) * dt;
      sp.s += sp.v * dt;
      if (Math.abs(sp.s - 1) < 0.001 && Math.abs(sp.v) < 0.01) {
        sp.s = 1; sp.v = 0; sp.raf = 0;
        el.style.transform = "";
        return;
      }
      el.style.transform = `scale(${sp.s.toFixed(4)})`;
      sp.raf = requestAnimationFrame(step);
    };
    sp.raf = requestAnimationFrame(step);
  };

  const commit = (next: number, nextStatus: Status, message: string, velocity: number) => {
    const from = String(streak).length;
    if (String(next).length < from) {
      // keep the leaving place mounted while it rolls to blank
      setHold(from);
      window.clearTimeout(holdTimer.current);
      holdTimer.current = window.setTimeout(() => setHold(0), 700);
    }
    setStreak(next);
    setStatus(nextStatus);
    setLive(message);
    kick(velocity);
  };

  const addDay = () => commit(streak + 1, "ok", `Clean day. ${streak + 1} days clean.`, -4.5);

  useEffect(() => {
    if (day === prevDay.current) return;
    prevDay.current = day;
    addDay();
  }, [day]);

  useEffect(() => {
    if (incident === prevIncident.current) return;
    prevIncident.current = incident;
    if (status === "major") return;
    const minor = status === "ok";
    commit(0, minor ? "minor" : "major", minor ? "Minor incident. Streak reset." : "Major incident. Streak reset.", -6.5);
  }, [incident]);

  const text = String(streak);
  const places = Math.max(text.length, hold);

  return (
    <span className={["maito-clean-record-badge", className].filter(Boolean).join(" ")} data-s={status}>
      <button
        type="button"
        className="maito-clean-record-badge-pill"
        aria-label={`${streak} ${streak === 1 ? "day" : "days"} clean, add day`}
        onClick={addDay}
      >
        <span ref={shieldRef} className="maito-clean-record-badge-shield" aria-hidden="true">
          <svg className="maito-clean-record-badge-l maito-clean-record-badge-l-ok" viewBox="0 0 32 32">
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0.9" y2="1">
                <stop className="maito-clean-record-badge-stop-0" offset="0" />
                <stop className="maito-clean-record-badge-stop-1" offset="0.18" />
                <stop className="maito-clean-record-badge-stop-2" offset="0.5" />
                <stop className="maito-clean-record-badge-stop-3" offset="1" />
              </linearGradient>
            </defs>
            <path fill={`url(#${gradId})`} d="M16 2.5 5 6.8V15c0 7 4.6 11.4 11 14.5 6.4-3.1 11-7.5 11-14.5V6.8z" />
            <path className="maito-clean-record-badge-glyph" d="m10.8 16.2 3.9 3.9 6.6-7.2" />
          </svg>
          <svg className="maito-clean-record-badge-l maito-clean-record-badge-l-minor" viewBox="0 0 32 32">
            <path className="maito-clean-record-badge-face" d="M16 2.5 5 6.8V15c0 7 4.6 11.4 11 14.5 6.4-3.1 11-7.5 11-14.5V6.8z" />
            <path className="maito-clean-record-badge-glyph" d="M16 10.5v7" />
            <circle className="maito-clean-record-badge-glyph-dot" cx="16" cy="21.4" r="1.6" />
          </svg>
          <svg className="maito-clean-record-badge-l maito-clean-record-badge-l-major" viewBox="0 0 32 32">
            <path className="maito-clean-record-badge-face" d="M16 2.5 5 6.8V15c0 7 4.6 11.4 11 14.5 6.4-3.1 11-7.5 11-14.5V6.8z" />
            <path className="maito-clean-record-badge-glyph" d="m12 12 8 8M20 12l-8 8" />
          </svg>
        </span>
        <span className="maito-clean-record-badge-count" aria-hidden="true">
          {Array.from({ length: places }, (_, i) => {
            const place = places - 1 - i;
            const digit = place < text.length ? Number(text[text.length - 1 - place]) : -1;
            return <Place key={place} digit={digit} place={place} enter={ready} />;
          })}
        </span>
        <span className="maito-clean-record-badge-unit" aria-hidden="true">{streak === 1 ? "day" : "days"} clean</span>
      </button>
      <span className="maito-clean-record-badge-sr" aria-live="polite">{live}</span>
    </span>
  );
}
