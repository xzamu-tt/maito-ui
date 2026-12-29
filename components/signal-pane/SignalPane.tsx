// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./SignalPane.css";
import "../../tokens.css";

export type SignalStatus = "up" | "slow" | "down";

export interface SignalPaneProps {
  /** Names of the signals, in order. */
  names?: string[];
  /** How many signals to show, from 3 to 12. */
  count?: number;
  /** Simulated state of the whole system. */
  scene?: "calm" | "busy" | "outage";
  /** Increase this number to send a burst of activity to one signal. */
  ping?: number;
}

export const NAMES = ["API", "Payments", "Search", "Auth", "Storage", "Email", "CDN", "Queue", "Database", "Webhooks", "Billing", "Analytics"];
const WORD: Record<SignalStatus, string> = { up: "Up", slow: "Slow", down: "Down" };
const RANK: Record<SignalStatus, number> = { down: 0, slow: 1, up: 2 };
/** How close a light sits: 0 is far and soft, 1 is right at the front. */
const DEPTH: Record<SignalStatus, number> = { up: 0, slow: 0.6, down: 1 };
const STIFFNESS = 170;
const DAMPING = 13;
const STAGGER = 40;

function statusOf(i: number, scene: SignalPaneProps["scene"]): SignalStatus {
  if (scene === "outage") return i === 1 ? "down" : i === 4 || i === 6 ? "slow" : "up";
  if (scene === "busy") return i === 1 || i === 4 ? "slow" : "up";
  return "up";
}

const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** The look of a light at a given depth. The spring writes the same values straight to the DOM. */
function look(d: number) {
  const warm = clamp(d / 0.6);
  return {
    transform: `scale(${(0.55 + 0.75 * d).toFixed(4)})`,
    filter: `blur(${((1 - warm) * 1.2).toFixed(2)}px)`,
    warm: warm.toFixed(3),
    hot: clamp((d - 0.6) / 0.4).toFixed(3),
  };
}

export function SignalPane({ names = NAMES, count = 9, scene = "calm", ping = 0 }: SignalPaneProps) {
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const dots = useRef<(HTMLSpanElement | null)[]>([]);
  const first = useRef<number[]>([]);
  const sim = useRef({ pos: [] as number[], vel: [] as number[], to: [] as number[], raf: 0, last: 0, timers: [] as number[] });
  const prev = useRef<SignalStatus[] | null>(null);
  const [cursor, setCursor] = useState(0);
  const [say, setSay] = useState({ polite: "", urgent: "" });

  const n = Math.max(3, Math.min(count, names.length, 12));
  const lights = Array.from({ length: n }, (_, i) => ({ i, name: names[i], status: statusOf(i, scene) }));
  const order = [...lights].sort((a, b) => RANK[a.status] - RANK[b.status] || a.i - b.i).map((l) => l.i);
  const tabbable = cursor < n ? cursor : order[0];

  function paint(i: number) {
    const el = dots.current[i];
    if (!el) return;
    const v = look(sim.current.pos[i]);
    el.style.transform = v.transform;
    el.style.filter = v.filter;
    (el.children[0] as HTMLElement).style.opacity = v.warm;
    (el.children[1] as HTMLElement).style.opacity = v.hot;
  }

  function run() {
    const s = sim.current;
    if (s.raf) return;
    s.last = 0;
    const tick = (now: number) => {
      const dt = s.last ? Math.min((now - s.last) / 1000, 0.032) : 0.016;
      s.last = now;
      let moving = false;
      for (let i = 0; i < s.pos.length; i++) {
        const gap = s.to[i] - s.pos[i];
        if (Math.abs(gap) < 0.001 && Math.abs(s.vel[i]) < 0.01) {
          if (s.pos[i] !== s.to[i]) {
            s.pos[i] = s.to[i];
            s.vel[i] = 0;
            paint(i);
          }
          continue;
        }
        s.vel[i] += (gap * STIFFNESS - s.vel[i] * DAMPING) * dt;
        s.pos[i] += s.vel[i] * dt;
        paint(i);
        moving = true;
      }
      s.raf = moving ? requestAnimationFrame(tick) : 0;
    };
    s.raf = requestAnimationFrame(tick);
  }

  const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** A push toward the front: the light swells, overshoots and settles back where it belongs. */
  function nudge(i: number) {
    if (still() || sim.current.pos[i] === undefined) return;
    sim.current.vel[i] += 7;
    run();
  }

  useEffect(() => {
    const s = sim.current;
    const calm = still();
    s.timers.forEach((t) => window.clearTimeout(t));
    s.timers = [];
    s.pos.length = s.vel.length = s.to.length = n;
    let step = 0;
    order.forEach((i) => {
      const to = DEPTH[lights[i].status];
      if (s.pos[i] === undefined || calm) {
        s.pos[i] = s.to[i] = to;
        s.vel[i] = 0;
        paint(i);
        return;
      }
      if (s.to[i] === to) return;
      s.timers.push(
        window.setTimeout(() => {
          // Anticipation: a short pull the other way before the spring takes the light to its new depth.
          s.vel[i] += to > s.to[i] ? -3 : 3;
          s.to[i] = to;
          run();
        }, step++ * STAGGER),
      );
    });

    const now = lights.map((l) => l.status);
    const before = prev.current;
    prev.current = now;
    if (!before) return;
    const changed = lights.filter((l, i) => before[i] !== undefined && before[i] !== l.status);
    if (!changed.length) return;
    const text = changed.map((l) => `${l.name}: ${WORD[l.status].toLowerCase()}`).join(", ");
    setSay(changed.some((l) => l.status === "down") ? { polite: "", urgent: text } : { polite: text, urgent: "" });
  }, [scene, n]);

  useEffect(() => {
    if (ping) nudge((ping * 5 + 2) % n);
  }, [ping]);

  useEffect(() => {
    const s = sim.current;
    return () => {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      s.timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  /* a finger has no hover: the tapped light keeps its name up until a tap elsewhere */
  const [open, setOpen] = useState(-1);
  useEffect(() => {
    if (open < 0) return;
    const out = (e: globalThis.PointerEvent) => {
      if (!btns.current[open]?.contains(e.target as Node)) setOpen(-1);
    };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, [open]);

  function onKey(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const k = order.indexOf(i);
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = order[(k + 1) % order.length];
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = order[(k - 1 + order.length) % order.length];
    else if (e.key === "Home") next = order[0];
    else if (e.key === "End") next = order[order.length - 1];
    else if (e.key === "Escape") {
      setOpen(-1);
      btns.current[i]?.blur();
      return;
    }
    if (next < 0) return;
    e.preventDefault();
    setCursor(next);
    btns.current[next]?.focus();
  }

  return (
    <div className="maito-signal-pane" role="group" aria-label="System signals">
      {lights.map((l) => {
        if (first.current[l.i] === undefined) first.current[l.i] = DEPTH[l.status];
        const v = look(first.current[l.i]);
        return (
          <button
            key={l.i}
            ref={(el) => {
              btns.current[l.i] = el;
            }}
            type="button"
            className={l.i === open ? "maito-signal-pane-light maito-signal-pane-open" : "maito-signal-pane-light"}
            tabIndex={l.i === tabbable ? 0 : -1}
            aria-label={`${l.name}, ${WORD[l.status]}`}
            onClick={(e) => {
              nudge(l.i);
              if (e.detail) setOpen(l.i);
            }}
            onBlur={() => setOpen(-1)}
            onFocus={() => setCursor(l.i)}
            onKeyDown={(e) => onKey(e, l.i)}
          >
            <span className="maito-signal-pane-lift">
              <span
                ref={(el) => {
                  dots.current[l.i] = el;
                }}
                className="maito-signal-pane-dot"
                style={{ transform: v.transform, filter: v.filter } as CSSProperties}
              >
                <span className="maito-signal-pane-warm" style={{ opacity: v.warm } as CSSProperties} />
                <span className="maito-signal-pane-hot" style={{ opacity: v.hot } as CSSProperties} />
              </span>
            </span>
            <span className="maito-signal-pane-tip" aria-hidden="true">
              {l.name}
              <span className="maito-signal-pane-state">{WORD[l.status]}</span>
            </span>
          </button>
        );
      })}
      <div className="maito-signal-pane-sr" aria-live="polite">{say.polite}</div>
      <div className="maito-signal-pane-sr" aria-live="assertive">{say.urgent}</div>
    </div>
  );
}
