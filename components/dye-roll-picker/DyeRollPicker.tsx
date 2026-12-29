// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import "./DyeRollPicker.css";
import "../../tokens.css";

const p = "maito-dye-roll-picker";

export type DyeRollPickerProps = {
  value?: string;
  defaultValue?: string;
  label?: string;
  onChange?: (hex: string) => void;
};

type Dye = { hue: number; sat: number; lum: number };
type Phase = "rest" | "held" | "spin";

const PX = 2; // px of print per degree of hue
const STEP = 5; // detent, in degrees
const TILE = 360 * PX;
const STIFF = 170;
const DAMP = 17;
const NAMES: [number, string][] = [
  [12, "Red"], [30, "Coral"], [48, "Ochre"], [68, "Gold"], [100, "Moss"], [140, "Leaf"], [170, "Jade"],
  [192, "Teal"], [232, "Indigo"], [258, "Navy"], [288, "Violet"], [320, "Plum"], [346, "Rose"], [361, "Red"],
];
const PRINT = `linear-gradient(90deg,${Array.from({ length: 25 }, (_, i) => `hsl(${i * 15} 82% 66%) ${i * 15 * PX}px`).join(",")})`;

const wrap = (h: number) => ((h % 360) + 360) % 360;
const snap = (h: number) => Math.round(h / STEP) * STEP;
const nameOf = (h: number) => (NAMES.find(([max]) => wrap(h) < max) ?? NAMES[0])[1];

function toHex({ hue, sat, lum }: Dye) {
  const a = sat * Math.min(lum, 1 - lum);
  const f = (n: number) => {
    const k = (n + wrap(hue) / 30) % 12;
    return lum - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return "#" + [f(0), f(8), f(4)].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
}

function fromHex(input: string, keepHue: number): Dye | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(input.trim());
  if (!m) return null;
  const full = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1];
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), lum = (max + min) / 2, d = max - min;
  const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * lum - 1));
  let h = keepHue;
  if (d !== 0) h = 60 * (max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
  return { hue: wrap(h), sat, lum };
}

export function DyeRollPicker({ value, defaultValue = "#3D7798", label = "Color", onChange }: DyeRollPickerProps) {
  const [dye, setDye] = useState<Dye>(() => fromHex(value ?? defaultValue, 205) ?? { hue: 205, sat: 0.43, lum: 0.42 });
  const [phase, setPhase] = useState<Phase>("rest");
  const [said, setSaid] = useState("");
  const roll = useRef<HTMLDivElement>(null);
  const live = useRef(dye);
  const emit = useRef(onChange);
  emit.current = onChange;
  // pos is the unwrapped hue; target null = coasting on friction, number = springing into a detent
  const sim = useRef({ pos: dye.hue, v: 0, target: null as number | null, raf: 0, last: 0, on: false, moved: false, x0: 0, x: 0, t: 0, caught: false });

  const commit = (pos: number) => {
    const prev = live.current;
    const next = { ...prev, hue: wrap(pos) };
    live.current = next;
    setDye(next);
    const h = toHex(next);
    if (h !== toHex(prev)) emit.current?.(h);
  };
  const rest = () => {
    const s = sim.current;
    cancelAnimationFrame(s.raf);
    s.raf = 0;
    s.v = 0;
    s.target = null;
    setPhase("rest");
    setSaid(`${nameOf(s.pos)}, ${toHex(live.current)}`);
  };
  const step = (now: number) => {
    const s = sim.current;
    const dt = Math.min(0.032, (now - s.last) / 1000);
    s.last = now;
    if (s.target === null) {
      s.v *= Math.exp(-3.2 * dt);
      s.pos += s.v * dt;
      if (Math.abs(s.v) < 40) s.target = snap(s.pos + s.v * 0.12);
    } else {
      s.v += (-STIFF * (s.pos - s.target) - DAMP * s.v) * dt;
      s.pos += s.v * dt;
      if (Math.abs(s.pos - s.target) < 0.05 && Math.abs(s.v) < 1) {
        s.pos = s.target;
        commit(s.pos);
        return rest();
      }
    }
    commit(s.pos);
    s.raf = requestAnimationFrame(step);
  };
  // Springs toward a detent from wherever the roll is now, keeping its velocity.
  const go = (target: number | null) => {
    const s = sim.current;
    if (target !== null && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      s.pos = target;
      commit(target);
      return rest();
    }
    s.target = target;
    setPhase("spin");
    if (s.raf) return;
    s.last = performance.now();
    s.raf = requestAnimationFrame(step);
  };

  useEffect(() => {
    if (!value) return;
    const next = fromHex(value, live.current.hue);
    if (!next || toHex(next) === toHex(live.current)) return;
    const s = sim.current;
    cancelAnimationFrame(s.raf);
    s.raf = 0;
    s.v = 0;
    s.pos = next.hue;
    live.current = next;
    setDye(next);
    setPhase("rest");
  }, [value]);

  useEffect(() => {
    const el = roll.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const s = sim.current;
      go(snap(s.target ?? s.pos) + Math.sign(e.deltaY || e.deltaX) * STEP);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      cancelAnimationFrame(sim.current.raf);
    };
  }, []);

  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const s = sim.current;
    s.caught = s.raf !== 0;
    cancelAnimationFrame(s.raf);
    s.raf = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    Object.assign(s, { on: true, moved: false, x0: e.clientX, x: e.clientX, t: performance.now(), v: 0, target: null });
    setPhase("held");
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (!s.on) return;
    if (!s.moved && Math.abs(e.clientX - s.x0) < 3) return;
    s.moved = true;
    const now = performance.now();
    const dh = -(e.clientX - s.x) / PX;
    s.v = s.v * 0.4 + ((dh / Math.max(1, now - s.t)) * 1000) * 0.6;
    s.x = e.clientX;
    s.t = now;
    s.pos += dh;
    commit(s.pos);
  };
  const up = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (!s.on) return;
    s.on = false;
    // the page took the finger to scroll: settle where the roll is, pick nothing
    if (!s.moved && e.type === "pointercancel") return s.caught ? go(snap(s.pos)) : setPhase("rest");
    if (!s.moved) {
      // a tap brings the tapped hue under the lens
      const r = e.currentTarget.getBoundingClientRect();
      s.v = 0;
      return go(snap(s.pos + (e.clientX - (r.left + r.width / 2)) / PX));
    }
    if (performance.now() - s.t > 80) s.v = 0;
    s.v = Math.max(-1400, Math.min(1400, s.v));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return go(snap(s.pos));
    go(Math.abs(s.v) < 40 ? snap(s.pos + s.v * 0.12) : null);
  };

  const keys = (e: ReactKeyboardEvent) => {
    const s = sim.current;
    const base = snap(s.target ?? s.pos);
    const home = base - wrap(base);
    const map: Record<string, number> = {
      ArrowUp: base + STEP, ArrowRight: base + STEP, ArrowDown: base - STEP, ArrowLeft: base - STEP,
      PageUp: base + 30, PageDown: base - 30, Home: home, End: home + 355,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    go(map[e.key]);
  };

  const hex = toHex(dye);
  const deg = Math.round(dye.hue) % 360;
  const vars = { "--drp-x": `${(-dye.hue * PX - TILE).toFixed(2)}px`, "--drp-print": PRINT, "--drp-dye": hex } as CSSProperties;

  return (
    <div className={p} data-phase={phase} role="group" aria-label={label} style={vars}>
      <div
        ref={roll}
        className={`${p}-roll`}
        role="slider"
        tabIndex={0}
        aria-label="Hue"
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={deg}
        aria-valuetext={`${deg}°, ${nameOf(dye.hue).toLowerCase()}`}
        onKeyDown={keys}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <span className={`${p}-body`}><span className={`${p}-print`} /></span>
        <span className={`${p}-lens`}><span className={`${p}-dye`} /></span>
      </div>
      <span className={`${p}-value`}>{hex}</span>
      <span className={`${p}-sr`} aria-live="polite">{said}</span>
    </div>
  );
}

export default DyeRollPicker;
