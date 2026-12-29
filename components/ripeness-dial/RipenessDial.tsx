// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./RipenessDial.css";
import "../../tokens.css";

export type RipenessDialProps = {
  /** Days left before the plan expires. */
  left?: number;
  /** Length of the plan in days; the ring has one tick per day. */
  total?: number;
  /** Increase by one to renew the plan back to its full length. */
  renew?: number;
  className?: string;
};

const P = "maito-ripeness-dial-";
const STEP = 30;
const plural = (n: number) => (n === 1 ? "day" : "days");

export function RipenessDial({ left = 3, total = 14, renew = 0, className = "" }: RipenessDialProps) {
  const hint = useId();
  const T = Math.max(1, Math.round(total));
  const clamp = (v: number) => Math.max(0, Math.min(T, Math.round(v)));
  const [days, setDays] = useState(clamp(left));
  const [preview, setPreviewRaw] = useState(0);
  const [press, setPress] = useState(false);
  /* while a renewal plays: the day count it started from */
  const [wave, setWave] = useState<number | null>(null);
  const [roll, setRoll] = useState<{ old: number | null; up: boolean; k: number }>({ old: null, up: false, k: 0 });
  const [alert, setAlert] = useState("");
  const seenRenew = useRef(renew);
  const prevEff = useRef<number | null>(null);
  const prevDays = useRef(days);
  const daysRef = useRef(days);
  daysRef.current = days;

  const setPreview = (p: number) => setPreviewRaw(Math.max(0, Math.min(days, p)));
  const shownPreview = Math.min(preview, days);
  const eff = days - shownPreview;

  useEffect(() => {
    setDays(clamp(left));
    setPreviewRaw(0);
  }, [left, T]);

  useEffect(() => {
    if (renew === seenRenew.current) return;
    seenRenew.current = renew;
    const from = daysRef.current;
    setWave(from);
    setDays(T);
    setPreviewRaw(0);
    const t = setTimeout(() => setWave(null), 820 + (T - from) * STEP);
    return () => clearTimeout(t);
  }, [renew, T]);

  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const out = (e: globalThis.PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setPreviewRaw(0);
    };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, []);

  /* the number rolls up or down when the shown count changes */
  useEffect(() => {
    const was = prevEff.current;
    prevEff.current = eff;
    if (was === null || was === eff) return;
    setRoll((r) => ({ old: was, up: was > eff, k: r.k + 1 }));
    const t = setTimeout(() => setRoll((r) => ({ ...r, old: null })), 280);
    return () => clearTimeout(t);
  }, [eff]);

  useEffect(() => {
    const was = prevDays.current;
    prevDays.current = days;
    if (was === days) return;
    const band = (v: number) => (v === 0 ? 2 : v / T < 0.2 ? 1 : 0);
    if (band(days) > band(was)) setAlert(days === 0 ? "Expired" : "Expires soon");
    else if (days === T && was < T) setAlert("Renewed");
  }, [days, T]);

  /* the pointer's angle around the ring picks the day, 1:1 */
  const scrub = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const a = Math.atan2(e.clientX - (r.left + r.width / 2), r.top + r.height / 2 - e.clientY);
    const f = (a < 0 ? a + Math.PI * 2 : a) / (Math.PI * 2);
    setPreview(days - Math.min(days, Math.round(f * T)));
  };
  const release = () => {
    touch.current = null;
    setPress(false);
    setPreview(0);
  };

  /* a finger slides sideways to run the days, or taps a tick to hold that day */
  const touch = useRef<null | { x: number; y: number; from: number; sliding: boolean }>(null);
  const slide = (e: PointerEvent<HTMLDivElement>) => {
    const t = touch.current;
    if (!t) return;
    const dx = e.clientX - t.x;
    if (!t.sliding && (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - t.y))) return;
    t.sliding = true;
    setPreview(t.from - Math.round(dx / Math.max(16, Math.min(44, 240 / Math.max(1, days)))));
  };
  const lift = (e: PointerEvent<HTMLDivElement>) => {
    const t = touch.current;
    if (!t) return release();
    touch.current = null;
    setPress(false);
    if (t.sliding) return setPreview(0);
    if (Math.hypot(e.clientX - t.x, e.clientY - t.y) > 10) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width * 0.24) setPreview(0);
    else scrub(e);
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); setPreview(preview + 1); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); setPreview(preview - 1); }
    else if (e.key === "Home" || e.key === "Escape") { e.preventDefault(); setPreview(0); }
    else if (e.key === "End") { e.preventDefault(); setPreview(days); }
  };

  const valueText =
    days === 0
      ? "Expired"
      : `Expires in ${days} ${plural(days)}` + (shownPreview ? `. Preview: ${eff} ${plural(eff)} left` : "");

  return (
    <div
      ref={rootRef}
      className={`maito-ripeness-dial ${className}`}
      data-press={press}
      data-wave={wave !== null}
      tabIndex={0}
      role="meter"
      aria-label="Plan time left"
      aria-valuemin={0}
      aria-valuemax={T}
      aria-valuenow={days}
      aria-valuetext={valueText}
      aria-describedby={hint}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setPress(true);
        if (e.pointerType === "mouse") scrub(e);
        else touch.current = { x: e.clientX, y: e.clientY, from: preview, sliding: false };
      }}
      onPointerMove={(e) => { if (touch.current) slide(e); else if (press) scrub(e); }}
      onPointerUp={lift}
      onPointerCancel={() => { touch.current = null; setPress(false); }}
      onKeyDown={key}
      onBlur={release}
    >
      <div className={P + "face"}>
        <span className={P + "aurora"} aria-hidden="true" />
        <span className={P + "ticks"} aria-hidden="true">
          {Array.from({ length: T }, (_, i) => (
            <span key={i} className={P + "slot"} style={{ transform: `rotate(${((i + 0.5) * 360) / T}deg)` }}>
              <span className={P + "tick"}>
                <span
                  className={P + "lit"}
                  data-state={i < eff ? "on" : i < days ? "ghost" : "off"}
                  style={{ transitionDelay: wave !== null && i >= wave ? `${130 + (i - wave) * STEP}ms` : "0ms" }}
                />
              </span>
            </span>
          ))}
        </span>
        <div className={P + "readout"} aria-hidden="true">
          <span className={P + "digits"}>
            {roll.old !== null && (
              <span key={"o" + roll.k} className={P + "out " + P + (roll.up ? "exit-up" : "exit-down")}>{roll.old}</span>
            )}
            <span key={"n" + roll.k} className={roll.old !== null ? P + (roll.up ? "enter-up" : "enter-down") : undefined}>{eff}</span>
          </span>
          <span className={P + "unit"}>{plural(eff)} left</span>
        </div>
      </div>
      <p id={hint} className={P + "sr"}>Slide sideways or tap a tick to preview the coming days. Arrows do the same, Home returns to today.</p>
      <p className={P + "sr"} aria-live="assertive">{alert}</p>
    </div>
  );
}
