// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import "./AmberBudget.css";
import "../../tokens.css";

export type AmberBudgetProps = {
  /** Row titles, top to bottom. */
  items?: string[];
};

const P = "maito-amber-budget";
export const DEFAULT_ITEMS = ["Review contract", "Ship onboarding copy", "Reply about rates", "Book venue", "Fix login timeout"];
const ROW = 44;
const STIFF = 230;
const DAMP = 20;
const WIND_MS = 90;
const WIND_PX = 5;

type Light = { row: number | null; at: number };
type State = { lights: Light[]; seq: number; say: string };
type Body = { pos: number; vel: number; target: number; wind: number; windUntil: number; live: boolean; landed: boolean };

const START: State = { lights: [{ row: 0, at: 1 }, { row: 3, at: 2 }], seq: 2, say: "" };
const START_Y = START.lights.map((l) => (l.row ?? 0) * ROW);

function toggle(s: State, i: number, ITEMS: string[]): State {
  const seq = s.seq + 1;
  const lights = s.lights.map((l) => ({ ...l }));
  const own = lights.findIndex((l) => l.row === i);
  if (own >= 0) {
    lights[own].row = null;
    return { lights, seq, say: `${ITEMS[i]} off` };
  }
  let k = lights.findIndex((l) => l.row === null);
  let say = `${ITEMS[i]} on`;
  if (k < 0) {
    k = lights.reduce((best, l, n) => (l.at < lights[best].at ? n : best), 0);
    say += `, ${ITEMS[lights[k].row as number]} off`;
  }
  lights[k] = { row: i, at: seq };
  return { lights, seq, say };
}

export function AmberBudget({ items: ITEMS = DEFAULT_ITEMS }: AmberBudgetProps = {}) {
  const labelId = useId();
  const [state, setState] = useState(START);
  const [focus, setFocus] = useState(0);
  const rows = useRef<(HTMLButtonElement | null)[]>([]);
  const els = useRef<(HTMLSpanElement | null)[]>([]);
  const rings = useRef<(HTMLSpanElement | null)[]>([]);
  const prev = useRef(START.lights.map((l) => l.row));
  const bodies = useRef<Body[]>(
    START_Y.map((y) => ({ pos: y, vel: 0, target: y, wind: y, windUntil: 0, live: false, landed: true })),
  );
  const raf = useRef(0);
  const last = useRef(0);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const write = (k: number) => {
      const b = bodies.current[k];
      const el = els.current[k];
      if (!el) return;
      const v = Math.abs(b.vel);
      const sy = 1 + Math.min(v / 1800, 0.3);
      const sx = 1 - Math.min(v / 3600, 0.15);
      el.style.transform = `translate3d(0, ${b.pos.toFixed(2)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
    };

    const ripple = (k: number) => {
      const ring = rings.current[k];
      if (!ring || still || !ring.animate) return;
      ring.animate(
        [
          { transform: "scale(1)", opacity: 0.55 },
          { transform: "scale(2.3)", opacity: 0 },
        ],
        { duration: 620, easing: "cubic-bezier(.22,1,.36,1)" },
      );
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last.current) / 1000, 1 / 30);
      last.current = now;
      let active = false;
      bodies.current.forEach((b, k) => {
        if (!b.live) return;
        const winding = now < b.windUntil;
        const goal = winding ? b.wind : b.target;
        const before = b.pos - b.target;
        b.vel += (-STIFF * (b.pos - goal) - DAMP * b.vel) * dt;
        b.pos += b.vel * dt;
        const after = b.pos - b.target;
        if (!winding && !b.landed && (before * after <= 0 || Math.abs(after) < 2)) {
          b.landed = true;
          ripple(k);
        }
        if (!winding && Math.abs(after) < 0.2 && Math.abs(b.vel) < 4) {
          b.pos = b.target;
          b.vel = 0;
          b.live = false;
        }
        write(k);
        active = active || b.live;
      });
      raf.current = active ? requestAnimationFrame(tick) : 0;
    };

    state.lights.forEach((l, k) => {
      const was = prev.current[k];
      prev.current[k] = l.row;
      if (l.row === null || l.row === was) return;
      const b = bodies.current[k];
      const target = l.row * ROW;
      if (was === null || still) {
        Object.assign(b, { pos: target, vel: 0, target, live: false, landed: true });
        write(k);
        ripple(k);
        return;
      }
      const now = performance.now();
      b.target = target;
      b.wind = b.pos - Math.sign(target - b.pos) * WIND_PX;
      b.windUntil = now + WIND_MS;
      b.landed = false;
      b.live = true;
      if (!raf.current) {
        last.current = now;
        raf.current = requestAnimationFrame(tick);
      }
    });
  }, [state.lights]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const end = ITEMS.length - 1;
    const next =
      e.key === "ArrowDown" ? Math.min(focus + 1, end)
      : e.key === "ArrowUp" ? Math.max(focus - 1, 0)
      : e.key === "Home" ? 0
      : e.key === "End" ? end
      : -1;
    if (next < 0) return;
    e.preventDefault();
    setFocus(next);
    rows.current[next]?.focus();
  };

  return (
    <div className={P}>
      <span id={labelId} className={`${P}-sr`}>Priorities, two at once</span>
      <div className={`${P}-list`} role="group" aria-labelledby={labelId} onKeyDown={onKeyDown}>
        {ITEMS.map((title, i) => {
          const lit = state.lights.some((l) => l.row === i);
          return (
            <button
              key={title}
              ref={(el) => { rows.current[i] = el; }}
              type="button"
              role="switch"
              aria-checked={lit}
              tabIndex={i === focus ? 0 : -1}
              className={`${P}-row${lit ? ` ${P}-row-lit` : ""}`}
              onFocus={() => setFocus(i)}
              onClick={() => setState((s) => toggle(s, i, ITEMS))}
            >
              <span className={`${P}-knot`} aria-hidden="true" />
              <span className={`${P}-label`}>{title}</span>
            </button>
          );
        })}
        {state.lights.map((l, k) => (
          <span
            key={k}
            ref={(el) => { els.current[k] = el; }}
            className={`${P}-light${l.row !== null ? ` ${P}-light-on` : ""}`}
            style={{ transform: `translate3d(0, ${START_Y[k]}px, 0)` }}
            aria-hidden="true"
          >
            <span ref={(el) => { rings.current[k] = el; }} className={`${P}-ring`} />
            <span className={`${P}-dot`} />
          </span>
        ))}
      </div>
      <span className={`${P}-sr`} aria-live="polite">{state.say}</span>
    </div>
  );
}
