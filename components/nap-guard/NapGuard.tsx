// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./NapGuard.css";
import "../../tokens.css";

export type NapGuardProps = {
  /** Seconds of inactivity before the session closes. */
  timeout?: number;
  /** Small corner badge or a large kiosk badge. */
  size?: "corner" | "kiosk";
  /** Counter: each change restarts the countdown or signs back in. */
  restart?: number;
};

const P = "maito-nap-guard";
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const ACTIVITY = ["pointermove", "pointerdown", "wheel", "touchstart", "keydown"] as const;

function Digit({ value, index }: { value: number; index: number }) {
  return (
    <span className={`${P}-digit`}>
      <span className={`${P}-reel`} style={{ transform: `translateY(${-value * 10}%)`, "--i": index } as CSSProperties}>
        {DIGITS.map((d) => <span key={d}>{d}</span>)}
      </span>
    </span>
  );
}

export function NapGuard({ timeout = 30, size = "corner", restart = 0 }: NapGuardProps) {
  const total = Math.max(5, Math.round(timeout));
  const [left, setLeft] = useState(total);
  const [off, setOff] = useState(false);
  const [kick, setKick] = useState(false);
  /* the clock stays full and still until the first activity arms it */
  const [armed, setArmed] = useState(false);
  const [live, setLive] = useState("");
  const s = useRef({ deadline: 0, total, left: total, off: false, said: 0, kickTimer: 0 });

  /* refill the clock; the pill dips and springs only when it had visibly run down */
  const refill = useRef((force: boolean) => {
    const st = s.current;
    setArmed(true);
    const low = st.left / st.total < 0.62;
    if (!force && st.left === st.total) { st.deadline = performance.now() + st.total * 1000; return; }
    st.deadline = performance.now() + st.total * 1000;
    st.left = st.total; st.said = 0;
    setLeft(st.total);
    if (force || low) {
      setKick(true);
      clearTimeout(st.kickTimer);
      st.kickTimer = window.setTimeout(() => setKick(false), 150);
    }
  }).current;

  const signIn = useRef(() => {
    s.current.off = false;
    setOff(false);
    setLive("Session restored");
    refill(true);
  }).current;

  useEffect(() => {
    const st = s.current;
    st.total = total;
    if (!st.off) { st.left = total; st.said = 0; st.deadline = performance.now() + total * 1000; setLeft(total); }
  }, [total]);

  /* tick only while the session is open and armed */
  useEffect(() => {
    if (off) return;
    const st = s.current;
    const iv = !armed ? 0 : window.setInterval(() => {
      const secs = Math.max(0, Math.ceil((st.deadline - performance.now()) / 1000));
      if (secs === st.left) return;
      st.left = secs;
      setLeft(secs);
      const r = secs / st.total;
      const mark = r <= 0.15 ? 2 : r <= 0.5 ? 1 : 0;
      if (secs === 0) { st.off = true; setOff(true); setLive("Signed out"); }
      else if (mark > st.said) { st.said = mark; setLive(`Session ends in ${secs} seconds`); }
    }, 200);
    const onActivity = () => { if (!st.off) refill(false); };
    ACTIVITY.forEach((ev) => window.addEventListener(ev, onActivity, { passive: true }));
    return () => {
      clearInterval(iv);
      ACTIVITY.forEach((ev) => window.removeEventListener(ev, onActivity));
    };
  }, [off, armed, refill]);

  useEffect(() => () => clearTimeout(s.current.kickTimer), []);

  const r = useRef(restart);
  useEffect(() => {
    if (restart === r.current) return;
    r.current = restart;
    if (s.current.off) signIn(); else refill(true);
  }, [restart, signIn, refill]);

  const m = Math.floor(left / 60), sec = left % 60;
  const cls = [P, off && `${P}-off`, kick && `${P}-kick`, !off && left / total <= 0.15 && `${P}-low`].filter(Boolean).join(" ");
  return (
    <div className={cls} data-size={size}>
      <button
        type="button"
        className={`${P}-pill`}
        aria-label={off ? "Signed out, sign back in" : `Session timer, ${left} seconds left`}
        onClick={() => (off ? signIn() : refill(true))}
      >
        <span className={`${P}-aura`} aria-hidden="true" />
        <span className={`${P}-face`} aria-hidden="true" />
        <svg className={`${P}-lock`} viewBox="0 0 12 12" aria-hidden="true" focusable="false">
          <path className={`${P}-shackle`} d="M3.8 5.6V4a2.2 2.2 0 0 1 4.4 0v1.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          <rect x="2" y="5.2" width="8" height="5.8" rx="1.6" fill="currentColor" />
        </svg>
        <span className={`${P}-label`} aria-hidden="true">
          <span className={`${P}-time`}>
            <Digit value={m} index={0} />:<Digit value={Math.floor(sec / 10)} index={1} /><Digit value={sec % 10} index={2} />
          </span>
          <span className={`${P}-out`}>Signed out</span>
        </span>
      </button>
      <span className={`${P}-live`} role="status" aria-live="polite">{live}</span>
    </div>
  );
}
