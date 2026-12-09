// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import "./SteppedCurtainTimeout.css";
import "../../tokens.css";

const P = "maito-stepped-curtain-timeout";
const cx = (...names: (string | false)[]) => names.filter(Boolean).map((n) => `${P}-${n}`).join(" ");

const BANDS = 5; // translucent bands per side; their overlap draws the steps
const REST = 0.14; // share of each half the curtain covers when fully open
const STAGGER = 35; // ms between bands on the way back, inner band first
const OPEN_MS = 480 + STAGGER * BANDS + 80;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const spoken = (s: number) => (s >= 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`);

export type SteppedCurtainTimeoutProps = {
  /** Seconds until the curtain closes. */
  duration?: number;
  /** Counter; each change reopens the curtain and restarts the time. */
  restart?: number;
  onExpire?: () => void;
  onExtend?: () => void;
  className?: string;
};

export function SteppedCurtainTimeout({
  duration = 30,
  restart = 0,
  onExpire,
  onExtend,
  className = "",
}: SteppedCurtainTimeoutProps) {
  const total = Math.max(5, Math.round(duration));
  const startRef = useRef(0);
  const openTimer = useRef(0);
  const warned = useRef({ soft: false, hard: false });

  const [sec, setSec] = useState(0);
  const [opening, setOpening] = useState(false);
  const [burst, setBurst] = useState(0);
  const [polite, setPolite] = useState("");
  const [assertive, setAssertive] = useState("");

  const closed = sec >= total;
  const remaining = Math.max(0, total - sec);
  const live = useRef({ closed, onExpire, onExtend });
  live.current = { closed, onExpire, onExtend };

  useEffect(() => () => window.clearTimeout(openTimer.current), []);

  /* the clock ticks only while the curtain is open; it stops for good once closed */
  useEffect(() => {
    if (closed) return;
    if (!startRef.current) startRef.current = performance.now();
    const id = window.setInterval(() => {
      setSec(Math.min(total, Math.floor((performance.now() - startRef.current) / 1000)));
    }, 250);
    return () => window.clearInterval(id);
  }, [closed, total]);

  const reset = useCallback(() => {
    const wasLate = live.current.closed || warned.current.soft;
    startRef.current = performance.now();
    warned.current = { soft: false, hard: false };
    setSec(0);
    setOpening(true);
    setBurst((b) => b + 1);
    window.clearTimeout(openTimer.current);
    openTimer.current = window.setTimeout(() => setOpening(false), OPEN_MS);
    if (wasLate) setPolite(`Reopened, ${spoken(total)} left`);
    live.current.onExtend?.();
  }, [total]);

  /* the restart counter or a new duration reopens the curtain */
  const prev = useRef({ restart, total });
  useEffect(() => {
    if (prev.current.restart === restart && prev.current.total === total) return;
    prev.current = { restart, total };
    reset();
  }, [restart, total, reset]);

  const warnSoft = Math.min(120, Math.round(total / 2));
  const warnHard = Math.min(30, Math.max(3, Math.round(total / 5)));

  /* announcements: halfway (polite), near the end and on close (assertive) */
  useEffect(() => {
    if (remaining <= 0) {
      setAssertive("Time is up");
      live.current.onExpire?.();
    } else if (remaining <= warnHard && !warned.current.hard) {
      warned.current.hard = warned.current.soft = true;
      setAssertive(`${spoken(remaining)} left`);
    } else if (remaining <= warnSoft && !warned.current.soft) {
      warned.current.soft = true;
      setPolite(`${spoken(remaining)} left`);
    }
  }, [remaining, warnSoft, warnHard]);

  /* f = share of each half covered by the curtain; it steps once a second */
  const f = REST + (1 - REST) * Math.pow(sec / total, 1.4);
  const text = clock(remaining);

  return (
    <div className={className ? `${P} ${className}` : P}>
      <button
        type="button"
        className={cx("pill")}
        data-opening={opening || undefined}
        data-urgent={remaining <= warnHard || undefined}
        aria-label={closed ? "Reopen timer" : `Extend, ${text} left`}
        onClick={reset}
      >
        <span className={cx("shade")} aria-hidden="true" />
        <span className={cx("face")} aria-hidden="true">
          {(["l", "r"] as const).map((side) => (
            <span key={side} className={cx("side", `side-${side}`)}>
              {Array.from({ length: BANDS }, (_, i) => (
                <span
                  key={i}
                  className={cx("band")}
                  style={{
                    transform: `scaleX(${((f * (i + 1)) / BANDS).toFixed(4)})`,
                    transitionDelay: opening ? `${(BANDS - 1 - i) * STAGGER}ms` : "0ms",
                  }}
                />
              ))}
            </span>
          ))}
          {burst > 0 && <span key={burst} className={cx("flash")} />}
        </span>
        <span className={cx("time")} aria-hidden="true">
          {text.split("").map((ch, i) =>
            ch === ":" ? (
              <span key={i} className={cx("colon")}>:</span>
            ) : (
              <span key={i} className={cx("digit")}>
                <span
                  className={cx("strip")}
                  style={{
                    transform: `translateY(-${Number(ch) * 10}%)`,
                    transitionDelay: opening ? `${i * STAGGER}ms` : "0ms",
                  }}
                >
                  {DIGITS.map((d) => (
                    <span key={d} className={cx("num")}>{d}</span>
                  ))}
                </span>
              </span>
            ),
          )}
        </span>
      </button>
      <span className={cx("sr")} aria-live="polite">{polite}</span>
      <span className={cx("sr")} aria-live="assertive">{assertive}</span>
    </div>
  );
}

export default SteppedCurtainTimeout;
