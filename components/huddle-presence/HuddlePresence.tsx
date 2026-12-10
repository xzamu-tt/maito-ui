// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import "./HuddlePresence.css";
import "../../tokens.css";

const P = "maito-huddle-presence-";

export interface HuddlePresenceProps {
  /** People in the huddle, 1 to 8. */
  people?: number;
  /** Names of the people, in order; the first `people` are shown. */
  names?: string[];
  className?: string;
}

export const DEFAULT_NAMES = ["Lucy", "Mark", "Anna", "Dean", "Sophie", "Ivan", "Vera", "Tom"];
const SZ = 44, STEP = 30, FAN = 52, SQUEEZE = 0.8;
const STIFF = 320, DAMP = 22;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const count = (n: number, max: number) => clamp(Math.round(n) || 1, 1, Math.max(1, max));
const restX = (i: number, n: number) => (i - (n - 1) / 2) * STEP;

export function HuddlePresence({ people = 6, names: NAMES = DEFAULT_NAMES, className }: HuddlePresenceProps) {
  const n = count(people, NAMES.length);
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [rove, setRove] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLButtonElement | null)[]>([]);
  /* spring state per avatar: position, velocity, target, queued target and when it starts */
  const sim = useRef({ x: [] as number[], v: [] as number[], t: [] as number[], next: [] as number[], due: [] as number[], raf: 0, last: 0, was: false });

  useLayoutEffect(() => {
    const s = sim.current;
    const el = root.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const now = performance.now();
    const step = n > 1 ? clamp((el.clientWidth - SZ - 8) / (n - 1), STEP, FAN) : FAN;
    const opening = open && !s.was;
    s.was = open;
    for (let i = 0; i < n; i++) {
      const rest = restX(i, n);
      const goal = open ? (i - (n - 1) / 2) * step : rest;
      if (s.x[i] === undefined) { s.x[i] = rest; s.v[i] = 0; s.t[i] = rest; }
      s.next[i] = goal;
      if (still) { s.x[i] = s.t[i] = goal; s.v[i] = 0; s.due[i] = 0; }
      else if (opening) { s.t[i] = rest * SQUEEZE; s.due[i] = now + 90 + i * 30; }
      else if (!open) s.due[i] = now + (n - 1 - i) * 25;
      else s.due[i] = 0;
    }
    s.x.length = s.v.length = s.t.length = s.next.length = s.due.length = n;

    const paint = () => {
      for (let i = 0; i < n; i++) {
        const node = nodes.current[i];
        if (node) node.style.transform = `translate3d(${s.x[i].toFixed(2)}px,0,0)`;
      }
    };
    const frame = (time: number) => {
      const dt = Math.min(0.033, (time - s.last) / 1000);
      s.last = time;
      let busy = false;
      for (let i = 0; i < n; i++) {
        if (time >= s.due[i]) s.t[i] = s.next[i];
        else busy = true;
        s.v[i] += (STIFF * (s.t[i] - s.x[i]) - DAMP * s.v[i]) * dt;
        s.x[i] += s.v[i] * dt;
        if (Math.abs(s.v[i]) > 0.5 || Math.abs(s.t[i] - s.x[i]) > 0.1) busy = true;
        else { s.x[i] = s.t[i]; s.v[i] = 0; }
      }
      paint();
      s.raf = busy ? requestAnimationFrame(frame) : 0;
    };
    paint();
    if (!still && !s.raf) { s.last = now; s.raf = requestAnimationFrame(frame); }
    return () => { cancelAnimationFrame(s.raf); s.raf = 0; };
  }, [open, n]);

  useEffect(() => {
    if (picked !== null && picked >= n) setPicked(null);
    if (rove >= n) setRove(0);
  }, [n, picked, rove]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") { setPicked(null); setOpen(false); (document.activeElement as HTMLElement | null)?.blur(); return; }
    const i = nodes.current.indexOf(e.target as HTMLButtonElement);
    if (i < 0) return;
    const to = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    nodes.current[clamp(to, 0, n - 1)]?.focus();
  };
  const hover = (on: boolean) => (e: PointerEvent<HTMLDivElement>) => { if (e.pointerType !== "touch") setOpen(on || !!root.current?.contains(document.activeElement)); };

  return (
    <div
      ref={root}
      className={P + "root" + (className ? " " + className : "")}
      role="group"
      aria-label={n + (n === 1 ? " person here" : " people here")}
      onPointerEnter={hover(true)}
      onPointerLeave={hover(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false); }}
      onKeyDown={onKey}
    >
      {NAMES.slice(0, n).map((name, i) => (
        <button
          key={name}
          ref={(el) => { nodes.current[i] = el; }}
          type="button"
          className={P + "av"}
          style={{ ["--hp-x" as string]: restX(i, n) + "px", ["--hp-i" as string]: i, zIndex: n - i }}
          tabIndex={i === rove ? 0 : -1}
          aria-label={name}
          aria-pressed={picked === i}
          onFocus={() => setRove(i)}
          onClick={() => setPicked(picked === i ? null : i)}
        >
          <span className={P + "body"}>
            <span className={P + "ring"} />
            <span className={P + "face"}>{name[0]}</span>
          </span>
        </button>
      ))}
      <span className={P + "sr"} aria-live="polite">{picked !== null && picked < n ? "Following " + NAMES[picked] : ""}</span>
    </div>
  );
}

export default HuddlePresence;
