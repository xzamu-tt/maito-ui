// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import "./ValveRouter.css";
import "../../tokens.css";

export const DEFAULT_VALVES = ["Pending", "This month", "Over $500"];

function rand(seed: number) {
  let t = (seed * 2654435761) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/* Each result matches some filters; the first open valve it matches takes it. */
function route(results: number, open: boolean[]) {
  const counts = [0, 0, 0];
  const n = Math.max(6, Math.min(96, results));
  for (let i = 0; i < n; i++) {
    const id = 2041 + i;
    const attr = [rand(id * 7 + 4) < 0.36, rand(id * 7 + 5) < 0.42, rand(id * 7 + 1) < 0.32];
    const k = attr.findIndex((a, j) => a && open[j]);
    if (k >= 0) counts[k]++;
  }
  return counts;
}

function Roll({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const cur = useRef(value);
  useEffect(() => {
    const from = cur.current;
    if (from === value) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cur.current = value;
      setShown(value);
      return;
    }
    const start = performance.now();
    let raf = requestAnimationFrame(function step(now: number) {
      const t = Math.min(1, (now - start) / 520);
      cur.current = from + (value - from) * (1 - Math.pow(1 - t, 3));
      setShown(Math.round(cur.current));
      if (t < 1) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span className="maito-valve-router-count">{shown}</span>;
}

export interface ValveRouterProps {
  size?: "full" | "compact";
  results?: number;
  pending?: boolean;
  month?: boolean;
  big?: boolean;
  /** Names of the three filters, in order. */
  valves?: string[];
}

export function ValveRouter({ size = "full", results = 42, pending = true, month = true, big = false, valves: VALVES = DEFAULT_VALVES }: ValveRouterProps) {
  const [open, setOpen] = useState<boolean[]>([pending, month, big]);
  const [live, setLive] = useState("");
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    setOpen([pending, month, big]);
  }, [pending, month, big]);

  const counts = route(results, open);
  const liveText = VALVES.map((name, k) => `${name} ${open[k] ? counts[k] : "off"}`).join(", ");
  useEffect(() => {
    const t = setTimeout(() => setLive(liveText), 400);
    return () => clearTimeout(t);
  }, [liveText]);

  const arrows = (e: KeyboardEvent, k: number) => {
    const j = e.key === "ArrowRight" ? k + 1 : e.key === "ArrowLeft" ? k - 1 : -1;
    if (j < 0 || j >= VALVES.length) return;
    e.preventDefault();
    refs.current[j]?.focus();
  };

  return (
    <div className="maito-valve-router" data-size={size} role="group" aria-label="Filters">
      <span className="maito-valve-router-pipe" aria-hidden="true" />
      {VALVES.map((name, k) => (
        <button
          key={name}
          ref={(n) => {
            refs.current[k] = n;
          }}
          type="button"
          className="maito-valve-router-valve"
          role="switch"
          aria-checked={open[k]}
          aria-label={name}
          onClick={() => setOpen((o) => o.map((v, i) => (i === k ? !v : v)))}
          onKeyDown={(e) => arrows(e, k)}
        >
          <span className="maito-valve-router-knob" aria-hidden="true">
            <span className="maito-valve-router-stripe" />
          </span>
          <span className="maito-valve-router-branch" aria-hidden="true" />
          <span className="maito-valve-router-read" aria-hidden="true">
            <Roll value={counts[k]} />
            {size === "full" && <span className="maito-valve-router-label">{name}</span>}
          </span>
        </button>
      ))}
      <span className="maito-valve-router-sr" aria-live="polite">
        {live}
      </span>
    </div>
  );
}
