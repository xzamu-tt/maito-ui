// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import "./RelayHairlines.css";
import "../../tokens.css";

const s = {
  root: "maito-relay-hairlines",
  list: "maito-relay-hairlines-list",
  lane: "maito-relay-hairlines-lane",
  name: "maito-relay-hairlines-name",
  label: "maito-relay-hairlines-label",
  track: "maito-relay-hairlines-track",
  trail: "maito-relay-hairlines-trail",
  layer: "maito-relay-hairlines-layer",
  mover: "maito-relay-hairlines-mover",
  bead: "maito-relay-hairlines-bead",
  core: "maito-relay-hairlines-core",
  aurora: "maito-relay-hairlines-aurora",
  ring: "maito-relay-hairlines-ring",
  sr: "maito-relay-hairlines-sr",
};

export type RelayLane = {
  name: string;
};

export type RelayHairlinesProps = {
  lanes?: RelayLane[];
  /** Lane that holds the task. `lanes.length` means delivered. */
  current?: number;
  /** How far the current lane is through its part, 0 to 1. */
  progress?: number;
  size?: "compact" | "regular" | "large";
  /** Called when a lane is chosen; the task also moves to it. */
  onOpen?: (index: number) => void;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
};

export const DEMO_LANES: RelayLane[] = [{ name: "Scout" }, { name: "Quill" }, { name: "Lens" }, { name: "Ada" }];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const STIFF = 190;
const DAMP = 20;
const LIFT = 14;

type Sim = { x: number; y: number; vx: number; vy: number; lift: number; tx: number; ty: number; raf: number };

export function RelayHairlines({
  lanes = DEMO_LANES,
  current = 1,
  progress = 0.5,
  size = "regular",
  onOpen,
  ariaLabel = "Task handoffs",
  className,
  style,
}: RelayHairlinesProps) {
  const n = Math.max(1, lanes.length);
  const wanted = clamp(Math.round(current), 0, n);
  const [seen, setSeen] = useState(wanted);
  const [at, setAt] = useState(wanted);
  if (seen !== wanted) {
    setSeen(wanted);
    setAt(wanted);
  }
  const delivered = at >= n;
  const p = clamp(progress, 0, 1);
  const tx = delivered ? 1 : (at + p) / n;
  const ty = Math.min(at, n - 1);

  const [focus, setFocus] = useState(ty);
  const [said, setSaid] = useState("");
  const prev = useRef(at);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const mover = useRef<HTMLDivElement>(null);
  const bead = useRef<HTMLDivElement>(null);
  const names = useRef(lanes);
  names.current = lanes;
  // The first painted position never changes, so React leaves the inline transform to the spring.
  const start = useRef({ x: tx, y: ty }).current;
  const sim = useRef<Sim>({ x: tx, y: ty, vx: 0, vy: 0, lift: 0, tx, ty, raf: 0 });

  useEffect(() => {
    const from = prev.current;
    if (from === at) return;
    prev.current = at;
    const name = (i: number) => names.current[i]?.name ?? "";
    if (at >= n) setSaid(`${name(Math.min(from, n - 1))} delivered the task.`);
    else if (at < from) setSaid(`Back to ${name(at)}.`);
    else setSaid(`${name(from)} handed off to ${name(at)}.`);
  }, [at, n]);

  useEffect(() => {
    const st = sim.current;
    const paint = () => {
      if (mover.current) mover.current.style.transform = `translate3d(${st.x * 100}%,${st.y * 100}%,0)`;
      if (bead.current) {
        const stretch = 1 + (st.lift / LIFT) * 0.2;
        bead.current.style.transform = `translate3d(0,${-st.lift}px,0) scale(${1 / stretch},${stretch})`;
      }
    };
    const hop = ty !== st.ty;
    st.tx = tx;
    st.ty = ty;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      st.x = tx;
      st.y = ty;
      st.vx = st.vy = st.lift = 0;
      paint();
      return;
    }
    // Anticipation: a small push away from the next lane before the spring pulls the task over.
    if (hop) st.vy -= Math.sign(ty - st.y) * 2.4;
    if (st.raf) return;
    let last = performance.now();
    const tick = (now: number) => {
      let dt = Math.min(0.048, (now - last) / 1000);
      last = now;
      while (dt > 0) {
        const h = Math.min(dt, 1 / 120);
        dt -= h;
        st.vx += (STIFF * (st.tx - st.x) - DAMP * st.vx) * h;
        st.vy += (STIFF * (st.ty - st.y) - DAMP * st.vy) * h;
        st.x += st.vx * h;
        st.y += st.vy * h;
        const want = Math.min(LIFT, Math.abs(st.vy) * 2.8);
        st.lift += (want - st.lift) * (1 - Math.exp(-h * 16));
      }
      const still =
        Math.abs(st.tx - st.x) < 0.0005 && Math.abs(st.ty - st.y) < 0.002 &&
        Math.abs(st.vx) < 0.002 && Math.abs(st.vy) < 0.01 && st.lift < 0.05;
      if (still) {
        st.x = st.tx;
        st.y = st.ty;
        st.vx = st.vy = st.lift = 0;
        st.raf = 0;
      } else {
        st.raf = requestAnimationFrame(tick);
      }
      paint();
    };
    st.raf = requestAnimationFrame(tick);
  }, [tx, ty]);

  useEffect(() => {
    const st = sim.current;
    return () => {
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
  }, []);

  const onKey = (e: KeyboardEvent<HTMLOListElement>) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const next = clamp(focus + d, 0, n - 1);
    setFocus(next);
    buttons.current[next]?.focus();
  };

  return (
    <div className={className ? `${s.root} ${className}` : s.root} data-size={size} style={style}>
      <ol className={s.list} aria-label={ariaLabel} onKeyDown={onKey}>
        {lanes.map((lane, i) => {
          const fill = i < at ? 1 : i === at ? p : 0;
          return (
            <li key={i} className={s.lane} data-on={i === ty ? "" : undefined} aria-current={i === at ? "step" : undefined}>
              <button
                ref={(el) => { buttons.current[i] = el; }}
                type="button"
                className={s.name}
                tabIndex={i === Math.min(focus, n - 1) ? 0 : -1}
                onFocus={() => setFocus(i)}
                onClick={() => {
                  setAt(i);
                  onOpen?.(i);
                }}
              >
                <span className={s.label}>{lane.name}</span>
              </button>
              <span className={s.track} aria-hidden="true">
                <i
                  className={s.trail}
                  style={{ left: `${(i / n) * 100}%`, width: `${100 / n}%`, transform: `scaleX(${fill})` }}
                />
              </span>
            </li>
          );
        })}
      </ol>

      <div className={s.layer} aria-hidden="true">
        <div ref={mover} className={s.mover} style={{ transform: `translate3d(${start.x * 100}%,${start.y * 100}%,0)` }}>
          <div ref={bead} className={s.bead} data-done={delivered ? "" : undefined}>
            <span className={s.ring} />
            <span className={s.core} />
            <span className={s.aurora} />
          </div>
        </div>
      </div>

      <p className={s.sr} aria-live="polite">{said}</p>
    </div>
  );
}

export default RelayHairlines;
