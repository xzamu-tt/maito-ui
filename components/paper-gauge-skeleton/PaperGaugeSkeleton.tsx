// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "./PaperGaugeSkeleton.css";
import "../../tokens.css";

const p = "maito-paper-gauge-skeleton";
const SEGMENTS = 24;
const RELOAD_MS = 900;
const ROLL_MS = 720;

export type PaperGaugeSkeletonProps = {
  loading?: boolean;
  value?: number;
  max?: number;
  unit?: string;
  label?: string;
};

function format(n: number) {
  return n.toFixed(1);
}

export function PaperGaugeSkeleton({
  loading = false,
  value = 6.5,
  max = 8,
  unit = "h",
  label = "Focus today",
}: PaperGaugeSkeletonProps) {
  const [reloading, setReloading] = useState(false);
  const busy = loading || reloading;
  const target = busy ? 0 : value;
  const [shown, setShown] = useState(target);
  const shownRef = useRef(target);
  const [announce, setAnnounce] = useState("");
  const wasBusy = useRef(busy);

  useEffect(() => {
    if (!reloading) return;
    const t = window.setTimeout(() => setReloading(false), RELOAD_MS);
    return () => window.clearTimeout(t);
  }, [reloading]);

  useEffect(() => {
    if (wasBusy.current && !busy) setAnnounce(`Loaded ${format(value)} ${unit}`);
    if (busy) setAnnounce("");
    wasBusy.current = busy;
  }, [busy, value, unit]);

  useEffect(() => {
    const from = shownRef.current;
    if (from === target) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) {
      shownRef.current = target;
      setShown(target);
      return;
    }
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / ROLL_MS);
      const eased = 1 - Math.pow(1 - t, 4);
      const next = t === 1 ? target : from + (target - from) * eased;
      shownRef.current = next;
      setShown(next);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const filled = Math.round(ratio * SEGMENTS);

  return (
    <button
      type="button"
      className={p}
      data-state={busy ? "loading" : "ready"}
      aria-busy={busy}
      aria-label={`Reload ${label}`}
      onClick={() => setReloading(true)}
    >
      <span className={`${p}-head`}>
        <span className={`${p}-label`}>{label}</span>
        <span className={`${p}-num`}>
          <span className={`${p}-slot`} aria-hidden="true" />
          <span className={`${p}-val`} aria-hidden="true">
            {format(shown)}
            <span className={`${p}-unit`}>{unit}</span>
          </span>
        </span>
      </span>
      <span className={`${p}-track`} aria-hidden="true">
        {Array.from({ length: SEGMENTS }, (_, i) => {
          const on = i < filled;
          const h = on ? (0.55 + (0.45 * ((i * 5) % 7)) / 6).toFixed(2) : "0.24";
          const x = ((i / (SEGMENTS - 1)) * 100).toFixed(2);
          return (
            <span
              key={i}
              className={`${p}-seg`}
              data-on={on || undefined}
              style={{ "--pgs-i": i, "--pgs-h": h, "--pgs-x": `${x}%` } as CSSProperties}
            />
          );
        })}
      </span>
      <span className={`${p}-sr`} aria-live="polite">{announce}</span>
    </button>
  );
}

export default PaperGaugeSkeleton;
