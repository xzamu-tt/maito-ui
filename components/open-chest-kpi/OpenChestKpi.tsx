// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import "./OpenChestKpi.css";
import "../../tokens.css";

const P = "maito-open-chest-kpi";

export type OpenChestKpiSize = "hero" | "compact";

export type OpenChestKpiProps = {
  /** Large pill or a smaller one for grids. */
  size?: OpenChestKpiSize;
  /** Current value. 0 flatlines the heart. */
  value?: number;
  /** Value at which the heart beats fastest. */
  max?: number;
  /** Short label above the number. */
  title?: string;
  /** Unit after the number. */
  unit?: string;
  className?: string;
};

const HEART = "M50 90 C 18 66 0 48 0 27 C 0 11 12 0 27 0 C 37 0 45 5 50 14 C 55 5 63 0 73 0 C 88 0 100 11 100 27 C 100 48 82 66 50 90Z";
const BEATS = 3; // beats after each change or press, then the heart rests
const SPAN = 640; // length of one full beat shape, ms

/* one beat: a small squeeze (anticipation), lub, dub, rest */
const beatScale = (ms: number) => {
  if (ms < 80) return 1 - 0.05 * Math.sin((Math.PI * ms) / 80);
  if (ms < 340) return 1 + 0.16 * Math.sin((Math.PI * (ms - 80)) / 260);
  if (ms > 380 && ms < 600) return 1 + 0.07 * Math.sin((Math.PI * (ms - 380)) / 220);
  return 1;
};
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

export function OpenChestKpi({
  size = "hero",
  value = 1340,
  max = 3000,
  title = "Online now",
  unit = "users",
  className = "",
}: OpenChestKpiProps) {
  const uid = "ock" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const v = Math.max(0, Math.round(value));
  const flat = v <= 0;
  const [live, setLive] = useState("");

  const heartRef = useRef<HTMLSpanElement>(null);
  const digitsRef = useRef<HTMLSpanElement>(null);
  /* the digits are written by the loop, so React keeps the first text only */
  const firstText = useRef(fmt(v)).current;

  const bpmOf = (x: number) => (x <= 0 ? 0 : 50 + 90 * Math.min(1, x / Math.max(1, max)));

  /* one loop: the number roll and the heartbeats; it stops when both settle */
  const anim = useRef({ raf: 0, last: 0, shown: v, value: v, beatLeft: 0, phase: 0, bpm: bpmOf(v) });
  anim.current.value = v;

  const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  const kick = () => {
    const a = anim.current;
    if (a.raf) return;
    a.last = performance.now();
    const frame = (t: number) => {
      const dt = Math.min(64, t - a.last);
      a.last = t;
      const still = reduced();
      let busy = false;

      a.shown = still ? a.value : a.shown + (a.value - a.shown) * Math.min(1, dt / 160);
      if (Math.abs(a.value - a.shown) < 0.5) a.shown = a.value;
      else busy = true;
      if (digitsRef.current) digitsRef.current.textContent = fmt(a.shown);

      a.bpm += (bpmOf(a.value) - a.bpm) * Math.min(1, dt / 600);
      let s = 1;
      if (still || a.value <= 0) a.beatLeft = 0;
      if (a.beatLeft > 0) {
        const period = 60000 / Math.max(50, a.bpm);
        a.phase += dt;
        if (a.phase >= period) {
          a.phase -= period;
          a.beatLeft--;
        }
        if (a.beatLeft > 0) {
          s = beatScale(a.phase * Math.max(1, SPAN / period));
          busy = true;
        }
      }
      const h = heartRef.current;
      if (h) {
        h.style.transform = s === 1 ? "" : `scale(${s.toFixed(4)})`;
        h.dataset.beat = a.beatLeft > 0 ? "true" : "false";
      }
      a.raf = busy ? requestAnimationFrame(frame) : 0;
    };
    a.raf = requestAnimationFrame(frame);
  };

  /* a beat asked mid-beat keeps the current phase, so the heart never snaps */
  const beat = () => {
    const a = anim.current;
    if (a.beatLeft <= 0) a.phase = 0;
    a.beatLeft = BEATS;
    kick();
  };

  /* value changes: roll, beat, announce bands of 250 */
  const prev = useRef({ v, first: true });
  useEffect(() => {
    const pr = prev.current;
    prev.current = { v, first: false };
    beat();
    if (!pr.first && Math.floor(pr.v / 250) !== Math.floor(v / 250)) setLive(v <= 0 ? "Flatline" : `${fmt(v)} ${unit}`);
  }, [v]);

  useEffect(() => {
    const a = anim.current;
    return () => {
      cancelAnimationFrame(a.raf);
      a.raf = 0;
    };
  }, []);

  return (
    <div className={`${P} ${className}`.trim()} data-size={size} data-flat={flat}>
      <button type="button" className={`${P}-hit`} aria-label={`${title}: ${fmt(v)} ${unit}`} onClick={beat}>
        <span className={`${P}-well`} aria-hidden="true">
          <span className={`${P}-heart`} ref={heartRef}>
            <svg viewBox="0 0 100 92">
              <defs>
                <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" className={`${P}-s1`} />
                  <stop offset="0.32" className={`${P}-s2`} />
                  <stop offset="0.68" className={`${P}-s3`} />
                  <stop offset="1" className={`${P}-s4`} />
                </linearGradient>
              </defs>
              <path className={`${P}-rest`} d={HEART} />
              <path className={`${P}-aurora`} fill={`url(#${uid})`} d={HEART} />
            </svg>
          </span>
        </span>
        <span className={`${P}-text`} aria-hidden="true">
          <span className={`${P}-title`}>{title}</span>
          <span className={`${P}-num`}>
            <span ref={digitsRef}>{firstText}</span>
            <small className={`${P}-unit`}>{unit}</small>
          </span>
        </span>
      </button>
      <span className={`${P}-sr`} aria-live="polite">{live}</span>
    </div>
  );
}
