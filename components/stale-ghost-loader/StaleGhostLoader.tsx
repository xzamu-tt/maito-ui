// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./StaleGhostLoader.css";
import "../../tokens.css";

export interface StaleGhostLoaderProps {
  /** Raise this counter to start a refresh. */
  refresh?: number;
  /** When on, every refresh fails and the stale value stays. */
  fail?: boolean;
  /** How long a refresh takes, in milliseconds. */
  latency?: number;
  /** Short label above the value. */
  label?: string;
  /** Value shown before the first refresh. */
  initial?: number;
  className?: string;
}

type Phase = "idle" | "stale" | "landing" | "error";

const P = "maito-stale-ghost-loader";
export const DEFAULT_START = 1284;
/** How long the landing styles stay on after fresh data arrives. */
const LAND = 1500;
const PULSE = 900;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const group = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** Deterministic noise so server and browser agree on every refresh. */
function noise(seed: number) {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function revalidate(value: number, gen: number) {
  const step = Math.round(3 + noise(gen * 97) * 180);
  const up = noise(gen * 53) < 0.55 || value < step;
  return value + (up ? step : -step);
}

export function StaleGhostLoader({
  refresh = 0,
  fail = false,
  latency = 1400,
  label = "Inventory",
  initial = DEFAULT_START,
  className,
}: StaleGhostLoaderProps) {
  const wait = clamp(Math.round(latency), 300, 4000);

  const [value, setValue] = useState(initial);
  const [was, setWas] = useState(initial);
  const [phase, setPhase] = useState<Phase>("idle");
  const [said, setSaid] = useState("");

  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const gen = useRef(0);
  const live = useRef({ value, phase, wait, fail });
  live.current = { value, phase, wait, fail };

  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = undefined;
  };

  const start = () => {
    const cur = live.current;
    if (cur.phase === "stale") return;
    stop();
    setWas(cur.value);
    setPhase("stale");
    timer.current = setTimeout(() => {
      const now = live.current;
      if (now.fail) {
        setPhase("error");
        setSaid("Update failed, showing old value");
        return;
      }
      gen.current += 1;
      const next = revalidate(now.value, gen.current);
      setValue(next);
      setPhase("landing");
      setSaid(`Updated to ${group(next)}`);
      timer.current = setTimeout(() => setPhase("idle"), LAND);
    }, cur.wait);
  };

  /* The action control: each new count asks for fresh data. */
  const seen = useRef(refresh);
  useEffect(() => {
    if (seen.current === refresh) return;
    seen.current = refresh;
    start();
  }, [refresh]);

  useEffect(() => stop, []);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "Escape" || phase !== "stale") return;
    e.preventDefault();
    stop();
    setPhase("idle");
    setSaid("Update canceled");
  };

  const now = group(value);
  const old = group(was);
  const fresh = phase === "landing";

  /* Digits are matched from the right, so 998 → 1,004 lines up by place. */
  const digits = now.split("").map((ch, k) => {
    const fromRight = now.length - k;
    const changed = fresh && ch !== (old[old.length - fromRight] ?? "");
    return (
      <span
        key={fromRight}
        className={`${P}-digit${changed ? ` ${P}-is-changed` : ""}`}
        style={{ "--sgl-i": k } as CSSProperties}
      >
        <span className={`${P}-ink`}>
          {ch}
          <span className={`${P}-glow`} aria-hidden="true">
            {ch}
          </span>
        </span>
        <span className={`${P}-bar`} aria-hidden="true" />
      </span>
    );
  });

  const loops = Math.max(1, Math.floor((wait - 300) / PULSE));
  const cls = [P, `${P}-is-${phase}`, className].filter(Boolean).join(" ");

  return (
    <div className={cls} style={{ "--sgl-loops": loops } as CSSProperties}>
      <button
        type="button"
        className={`${P}-stat`}
        aria-busy={phase === "stale"}
        onClick={start}
        onKeyDown={onKey}
      >
        <span className={`${P}-label`}>{label}</span>
        <span className={`${P}-value`}>{digits}</span>
      </button>
      <span className={`${P}-sr`} aria-live="polite">
        {said}
      </span>
    </div>
  );
}
