// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./RelayPillars.css";
import "../../tokens.css";

const P = "maito-relay-pillars-";

/** The three agents, left to right. */
export type RelayPillarsAgents = [string, string, string];
export const DEFAULT_AGENTS: RelayPillarsAgents = ["Scout", "Writer", "Editor"];
const AGENTS = DEFAULT_AGENTS;
const HEIGHTS = [104, 128, 112];
const TALLEST = 128;
const PITCH = 92; /* pillar width 72 + gap 20, matches the css */
const LIFT = 24;
const clampIdx = (n: number) => Math.max(0, Math.min(AGENTS.length - 1, Math.round(n)));

/* the baton's whole pose is a function of its x position, so any interruption continues from where it is */
function pose(x: number, v: number, dips: number[]) {
  const u = x / PITCH;
  const c = Math.max(0, Math.min(AGENTS.length - 1, u));
  const i = Math.min(AGENTS.length - 2, Math.floor(c));
  const top = HEIGHTS[i] + (HEIGHTS[i + 1] - HEIGHTS[i]) * (c - i);
  const arc = Math.abs(Math.sin(Math.PI * u));
  const y = TALLEST - top - LIFT * arc + dips[clampIdx(u)] * (1 - arc);
  const sx = 1 + Math.min(Math.abs(v) / 3200, 0.16);
  return `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${sx.toFixed(3)}, ${(1 / sx).toFixed(3)})`;
}

export interface RelayPillarsProps {
  /** Index of the agent that holds the task. */
  holder?: number;
  /** Each change sends the task back to the previous agent. */
  sendBack?: number;
  /** Names of the three agents, left to right. */
  agents?: RelayPillarsAgents;
}

export function RelayPillars({ holder: holderProp = 1, sendBack = 0, agents = DEFAULT_AGENTS }: RelayPillarsProps) {
  const [start] = useState(() => clampIdx(holderProp));
  const [holder, setHolder] = useState(start);
  const [focusIdx, setFocusIdx] = useState(start);
  const [log, setLog] = useState("");

  const rowRef = useRef<HTMLDivElement>(null);
  const batonRef = useRef<HTMLSpanElement>(null);
  const colRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const sim = useRef({ x: start * PITCH, v: 0, target: start, prev: null as number | null, dips: [0, 0, 0], dv: [0, 0, 0], raf: 0, last: 0 });
  const seen = useRef({ holderProp, sendBack });

  const paint = () => {
    const s = sim.current;
    if (batonRef.current) batonRef.current.style.transform = pose(s.x, s.v, s.dips);
    colRefs.current.forEach((el, i) => { if (el) el.style.transform = `scaleY(${(1 - s.dips[i] / HEIGHTS[i]).toFixed(4)})`; });
  };

  const tick = (now: number) => {
    const s = sim.current;
    let left = Math.min(0.05, (now - s.last) / 1000);
    s.last = now;
    while (left > 0) {
      const dt = Math.min(left, 0.004);
      left -= dt;
      const before = s.x / PITCH;
      s.v += (170 * (s.target * PITCH - s.x) - 18 * s.v) * dt;
      s.x += s.v * dt;
      const after = s.x / PITCH;
      /* touching a pillar top presses it down */
      const hit = s.v > 0 ? Math.floor(after) : Math.ceil(after);
      if (Math.floor(before) !== Math.floor(after) && hit >= 0 && hit < AGENTS.length) s.dv[hit] += Math.min(Math.abs(s.v), 700) * 0.16;
      for (let i = 0; i < AGENTS.length; i++) {
        s.dv[i] += (-420 * s.dips[i] - 20 * s.dv[i]) * dt;
        s.dips[i] += s.dv[i] * dt;
      }
    }
    const still = Math.abs(s.v) < 2 && Math.abs(s.target * PITCH - s.x) < 0.2 && s.dips.every((d, i) => Math.abs(d) < 0.05 && Math.abs(s.dv[i]) < 1);
    if (still) {
      s.x = s.target * PITCH;
      s.v = 0;
      s.dips = [0, 0, 0];
      s.dv = [0, 0, 0];
      s.raf = 0;
    } else s.raf = requestAnimationFrame(tick);
    paint();
  };

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  const move = (to: number, back: boolean) => {
    const s = sim.current;
    const from = s.target;
    s.prev = back ? null : from;
    s.target = to;
    setHolder(to);
    setLog(back ? `${agents[from]} sent the task back to ${agents[to]}` : `${agents[from]} passed the task to ${agents[to]}`);
    if (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(s.raf);
      Object.assign(s, { x: to * PITCH, v: 0, dips: [0, 0, 0], dv: [0, 0, 0], raf: 0 });
      paint();
      return;
    }
    /* anticipation: from rest, a short kick away from the target */
    if (!s.raf) {
      s.v = to * PITCH > s.x ? -420 : 420;
      s.last = performance.now();
      s.raf = requestAnimationFrame(tick);
    }
  };
  const pass = (to: number) => { if (to !== sim.current.target) move(to, false); };
  const reject = () => { const p = sim.current.prev; if (p !== null) move(p, true); };

  /* prop changes drive the same actions */
  useEffect(() => {
    const was = seen.current;
    seen.current = { holderProp, sendBack };
    if (was.holderProp !== holderProp) pass(clampIdx(holderProp));
    else if (was.sendBack !== sendBack) reject();
  }, [holderProp, sendBack]);

  const onKey = (e: KeyboardEvent) => {
    const n = AGENTS.length, i = focusIdx;
    const to = ({ ArrowRight: (i + 1) % n, ArrowDown: (i + 1) % n, ArrowLeft: (i + n - 1) % n, ArrowUp: (i + n - 1) % n, Home: 0, End: n - 1 } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setFocusIdx(to);
    (rowRef.current?.children[to] as HTMLElement | undefined)?.focus();
  };

  return (
    <div className={P + "relay"}>
      <div ref={rowRef} className={P + "pillars"} role="group" aria-label="Agents" onKeyDown={onKey}>
        {agents.slice(0, AGENTS.length).map((name, i) => (
          <button
            key={name}
            type="button"
            className={P + "pillar" + (i === holder ? " " + P + "on" : "")}
            tabIndex={i === focusIdx ? 0 : -1}
            aria-pressed={i === holder}
            aria-label={`${name}, ${i === holder ? "has the task" : "waiting"}`}
            onFocus={() => setFocusIdx(i)}
            onClick={() => pass(i)}
          >
            <span className={P + "press"}>
              <span ref={(el) => { colRefs.current[i] = el; }} className={P + "column"} style={{ height: HEIGHTS[i] }} />
            </span>
            <span className={P + "name"}>{name}</span>
          </button>
        ))}
      </div>
      <span ref={batonRef} className={P + "baton"} style={{ transform: pose(start * PITCH, 0, [0, 0, 0]) }} aria-hidden="true" />
      <div className={P + "sr"} role="log" aria-live="polite">{log}</div>
    </div>
  );
}
