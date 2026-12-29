// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import "./RotationRing.css";
import "../../tokens.css";

const P = "maito-rotation-ring-";
type Vars = CSSProperties & Record<`--${string}`, string | number>;

/* simulated data */
export const DEFAULT_PEOPLE = ["Ana", "Leo", "Mar", "Sofia", "Ivan", "Noa", "Luz", "Teo", "Eli", "Rafa"];
const mod = (a: number, n: number) => ((a % n) + n) % n;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export interface RotationRingProps {
  /** Index of the person on duty, starting at 0. */
  turn?: number;
  /** Each change passes the turn to the next person. */
  pass?: number;
  /** Names on the tiles, in rotation order. */
  people?: string[];
}

type Geo = { r: number; cw: number; ch: number };

export function RotationRing({ turn: turnProp = 0, pass = 0, people = DEFAULT_PEOPLE }: RotationRingProps) {
  const PEOPLE = people.length ? people : DEFAULT_PEOPLE;
  const N = PEOPLE.length;
  const start = mod(Math.round(turnProp), N);
  const [turn, setTurn] = useState(start);
  const [pos, setPos] = useState(start);
  const [geo, setGeo] = useState<Geo>({ r: 110, cw: 56, ch: 74 });
  const [dragging, setDragging] = useState(false);
  const [live, setLive] = useState("");

  const rootRef = useRef<HTMLDivElement>(null);
  const faceRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sim = useRef({
    pos: start, vel: 0, turn: start, raf: 0, last: 0, reduced: false,
    wind: 0, windPos: 0, dragging: false, moved: false,
  });

  /* spring: runs only until the ring rests */
  const tick = (now: number) => {
    const s = sim.current;
    s.raf = 0;
    const dt = Math.min((now - s.last) / 1000 || 0.016, 0.032);
    s.last = now;
    const rest = s.turn + N * Math.round((s.pos - s.turn) / N);
    const target = s.wind > 0 ? s.windPos : rest;
    s.wind = Math.max(0, s.wind - dt);
    s.vel += (-170 * (s.pos - target) - 15 * s.vel) * dt;
    s.pos += s.vel * dt;
    const settled = s.reduced || (s.wind === 0 && Math.abs(s.pos - rest) < 5e-4 && Math.abs(s.vel) < 5e-3);
    if (settled) { s.pos = rest; s.vel = 0; s.wind = 0; s.last = 0; }
    else s.raf = requestAnimationFrame(tick);
    setPos(s.pos);
  };
  const kick = () => { const s = sim.current; if (!s.raf) s.raf = requestAnimationFrame(tick); };

  /* hand the turn: a small counter-turn first, then the spring carries it round */
  const assign = (i: number, windUp: boolean) => {
    const s = sim.current;
    if (i === s.turn) return;
    let d = mod(i - s.pos, N);
    if (d > N / 2) d -= N;
    s.turn = i;
    if (windUp && !s.reduced) { s.wind = 0.11; s.windPos = s.pos - Math.sign(d) * 0.14; }
    setTurn(i);
    setLive(`${PEOPLE[i]} is on duty`);
    kick();
  };

  useEffect(() => {
    const s = sim.current;
    s.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = rootRef.current;
    const measure = () => {
      if (!el) return;
      const r = clamp(el.clientWidth * 0.35, 96, 154);
      const cw = Math.min(72, r * 0.5);
      setGeo({ r, cw, ch: (cw * 84) / 64 });
    };
    measure();
    let ro: ResizeObserver | undefined;
    if (el && typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(measure); ro.observe(el); }
    return () => { ro?.disconnect(); cancelAnimationFrame(s.raf); s.raf = 0; };
  }, []);

  /* props drive the same action */
  const seen = useRef({ turnProp, pass });
  useEffect(() => {
    if (seen.current.turnProp !== turnProp) assign(mod(Math.round(turnProp), N), true);
    if (seen.current.pass !== pass) assign(mod(sim.current.turn + 1, N), true);
    seen.current = { turnProp, pass };
  }, [turnProp, pass]);

  /* drag turns the ring 1:1; release keeps the speed and rests on the nearest person */
  const down = useRef<{ x: number; id: number; pos: number; t: number } | null>(null);
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    sim.current.moved = false;
    down.current = { x: e.clientX, id: e.pointerId, pos: sim.current.pos, t: e.timeStamp };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = down.current, s = sim.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x;
    if (!s.dragging && Math.abs(dx) > 6) {
      s.dragging = true; s.moved = true; s.wind = 0; s.vel = 0;
      cancelAnimationFrame(s.raf); s.raf = 0;
      d.x = e.clientX; d.pos = s.pos; d.t = e.timeStamp;
      setDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    if (!s.dragging) return;
    const next = d.pos - dx / ((2 * Math.PI * geo.r) / N);
    const dt = (e.timeStamp - d.t) / 1000;
    if (dt > 0) s.vel = s.vel * 0.4 + ((next - s.pos) / dt) * 0.6;
    d.t = e.timeStamp;
    s.pos = next;
    setPos(next);
  };
  const release = (e: PointerEvent<HTMLDivElement>) => {
    const d = down.current, s = sim.current;
    if (!d || e.pointerId !== d.id) return;
    down.current = null;
    if (!s.dragging) return;
    s.dragging = false;
    setDragging(false);
    if (e.timeStamp - d.t > 90) s.vel = 0;
    s.vel = clamp(s.vel, -14, 14);
    const i = mod(Math.round(s.pos + s.vel * 0.18), N);
    if (i === s.turn) kick();
    else assign(i, false);
  };

  /* side tiles are drawn edge-on and thin: a tap beside one picks the nearest within a finger's reach */
  const onNear = (e: MouseEvent<HTMLDivElement>) => {
    if (sim.current.moved || (e.target as Element).closest("button")) return;
    let best = -1, min = 32;
    faceRefs.current.slice(0, N).forEach((el, i) => {
      const r = el?.getBoundingClientRect();
      if (!r) return;
      const d = Math.hypot(e.clientX - r.left - r.width / 2, Math.max(0, Math.abs(e.clientY - r.top - r.height / 2) - r.height / 2));
      if (d < min) { min = d; best = i; }
    });
    if (best >= 0) assign(best, true);
  };

  const onKey = (e: KeyboardEvent) => {
    const dir = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
    if (!dir) return;
    e.preventDefault();
    const n = mod(sim.current.turn + dir, N);
    assign(n, true);
    faceRefs.current[n]?.focus();
  };

  const vars: Vars = { "--rr-cw": geo.cw + "px", "--rr-ch": geo.ch + "px" };

  return (
    <div
      ref={rootRef}
      className={P + "root" + (dragging ? " " + P + "drag" : "")}
      style={vars}
      onClick={onNear}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <div className={P + "view"}>
        <div className={P + "tilt"} role="radiogroup" aria-label="On duty" onKeyDown={onKey}>
          {PEOPLE.map((name, i) => {
            let d = mod(i - pos, N);
            if (d > N / 2) d -= N;
            const a = (d * 2 * Math.PI) / N;
            const act = Math.max(0, 1 - Math.abs(d));
            const x = geo.r * Math.sin(a);
            const z = geo.r * Math.cos(a) + act * 24;
            const op = 0.3 + 0.7 * Math.pow((Math.cos(a) + 1) / 2, 1.4);
            return (
              <div
                key={name}
                className={P + "slot"}
                style={{
                  transform: `translate3d(${x.toFixed(2)}px,0,${z.toFixed(2)}px) rotateY(${((a * 180) / Math.PI).toFixed(2)}deg) scale(${(1 + act * 0.12).toFixed(3)})`,
                  opacity: op.toFixed(3),
                }}
              >
                <button
                  ref={(el) => { faceRefs.current[i] = el; }}
                  type="button"
                  role="radio"
                  aria-checked={i === turn}
                  className={P + "face"}
                  tabIndex={i === turn ? 0 : -1}
                  onClick={() => { if (!sim.current.moved) assign(i, true); }}
                >
                  <span className={P + "aurora"} style={{ opacity: act.toFixed(3) }} aria-hidden="true" />
                  <span className={P + "name"} style={{ opacity: clamp(Math.cos(a) * 3, 0, 1).toFixed(3) }}>{name}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
      <div className={P + "sr"} aria-live="polite">{live}</div>
    </div>
  );
}
