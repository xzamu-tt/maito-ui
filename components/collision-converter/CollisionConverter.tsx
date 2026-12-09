// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef } from "react";
import "./CollisionConverter.css";
import "../../tokens.css";

type Mode = "size" | "temp" | "weight";

export type CollisionConverterProps = {
  /** Which pair of units the handle converts between. */
  mode?: Mode;
  /** Counter: each change steps the left unit up by one. */
  increase?: number;
  /** Counter: each change steps the left unit down by one. */
  decrease?: number;
};

const P = "maito-collision-converter";
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const half = (v: number) => {
  const neg = v < 0, a = Math.abs(v), i = Math.floor(a + 1e-9), h = a - i > 0.25;
  return (neg ? "−" : "") + (i === 0 && h ? "" : i) + (h ? "½" : "");
};
const num = (v: number, suffix = "") => (v < 0 ? "−" : "") + Math.abs(v) + suffix;

type Pair = {
  label: string; a: string; b: string; nameA: string; nameB: string; min: number; max: number;
  stepA: number; stepB: number; start: number;
  to: (v: number) => number; fa: (v: number) => string; fb: (v: number) => string;
};

const MODES: Record<Mode, Pair> = {
  size: { label: "Size", a: "MX", b: "US", nameA: "Mexican size", nameB: "US size", min: 22, max: 31, stepA: 0.5, stepB: 0.5,
    to: (v) => v - 17.5, start: 26, fa: half, fb: half },
  temp: { label: "Temperature", a: "°C", b: "°F", nameA: "degrees Celsius", nameB: "degrees Fahrenheit", min: -10, max: 40, stepA: 1, stepB: 1,
    to: (v) => v * 1.8 + 32, start: 21, fa: (v) => num(v, "°"), fb: (v) => num(v, "°") },
  weight: { label: "Weight", a: "kg", b: "lb", nameA: "kilograms", nameB: "pounds", min: 1, max: 30, stepA: 0.5, stepB: 1,
    to: (v) => v * 2.20462, start: 10, fa: (v) => num(v), fb: (v) => num(v) },
};

const read = (m: Pair, q: number) => {
  const a = clamp(Math.round(q / m.stepA) * m.stepA, m.min, m.max), bRaw = m.to(a), b = Math.round(bRaw / m.stepB) * m.stepB;
  return { a, b, exact: Math.abs(bRaw - b) < 1e-3 };
};
const say = (m: Pair, q: number) => {
  const r = read(m, q);
  return `${m.fa(r.a)} ${m.nameA}, ${r.exact ? "equals" : "about"} ${m.fb(r.b)} ${m.nameB}`;
};

/* past a limit the handle keeps following, with growing resistance */
const band = (d: number) => 0.18 * (1 - 1 / (d * 3 + 1));
const rubber = (x: number) => (x < 0 ? -band(-x) : x > 1 ? 1 + band(x - 1) : x);

type Engine = { setMode: (m: Mode) => void; step: (dir: number, big?: number) => void; end: (dir: number) => void; destroy: () => void };

function mount(root: HTMLDivElement, start: Mode): Engine {
  const q = <T extends Element>(s: string) => root.querySelector(s) as T;
  const carrier = q<HTMLElement>(`.${P}-carrier`), thumb = q<HTMLElement>(`.${P}-thumb`);
  const valA = q<HTMLElement>(`[data-v="a"]`), valB = q<HTMLElement>(`[data-v="b"]`);
  const live = q<HTMLElement>("[aria-live]");

  const m0 = MODES[start], f0 = (m0.start - m0.min) / (m0.max - m0.min);
  /* p = shown position, t = resting position, both as a 0..1 fraction of the travel */
  const st = { m: m0, p: f0, t: f0, v: 0, drag: false, raw: 0, off: 0, decay: false, left: 0, w: 1, moved: 0, lastA: m0.start };
  const frac = (v: number) => (v - st.m.min) / (st.m.max - st.m.min);
  const value = (f: number) => st.m.min + clamp(f, 0, 1) * (st.m.max - st.m.min);

  function roll(el: HTMLElement, text: string, dir: number) {
    if (el.textContent === text) return;
    el.textContent = text;
    if (!reduced()) el.animate([{ transform: `translateY(${dir * 55}%)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 180, easing: "cubic-bezier(.22,1,.36,1)" });
  }

  function render() {
    carrier.style.transform = `translateX(${(st.p * 100).toFixed(3)}%)`;
    const m = st.m, r = read(m, value(st.p)), dir = r.a < st.lastA ? -1 : 1;
    st.lastA = r.a;
    roll(valA, m.fa(r.a), dir);
    roll(valB, m.fb(r.b), dir);
    thumb.setAttribute("aria-valuenow", String(r.a));
    thumb.setAttribute("aria-valuetext", say(m, r.a));
  }

  /* the loop runs only while something moves */
  let raf = 0, last = 0;
  const tick = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    let busy: boolean;
    if (st.drag) {
      st.off = st.decay && !reduced() ? st.off * Math.exp(-dt * 16) : st.decay ? 0 : st.off;
      if (Math.abs(st.off) < 5e-4 && st.decay) st.off = 0;
      st.p = rubber(st.raw + st.off);
      busy = st.decay && st.off !== 0;
    } else {
      if (reduced()) { st.p = st.t; st.v = 0; }
      else {
        st.v += (260 * (st.t - st.p) - 26 * st.v) * dt;
        st.p += st.v * dt;
        if (Math.abs(st.t - st.p) < 8e-4 && Math.abs(st.v) < 0.02) { st.p = st.t; st.v = 0; }
      }
      busy = st.p !== st.t;
      if (!busy) {
        /* full rest: the halves close, and meet only when both units agree */
        thumb.dataset.state = read(st.m, value(st.t)).exact ? "exact" : "about";
        live.textContent = say(st.m, value(st.t));
      }
    }
    render();
    raf = busy ? requestAnimationFrame(tick) : 0;
    if (!raf) last = 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

  function go(v: number) {
    st.t = frac(read(st.m, v).a);
    thumb.dataset.state = "apart";
    kick();
  }

  function step(dir: number, big = 1) {
    const m = st.m, next = read(m, value(st.t)).a + dir * m.stepA * big;
    if ((next < m.min || next > m.max) && !reduced()) st.v += dir * 1.4;
    go(next);
  }

  function setMode(key: Mode) {
    st.m = MODES[key];
    st.lastA = st.m.start;
    go(st.m.start);
  }

  const at = (e: PointerEvent) => (e.clientX - st.left) / st.w;
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const r = root.getBoundingClientRect(), tw = thumb.offsetWidth;
    st.left = r.left + tw / 2; st.w = Math.max(1, r.width - tw);
    st.raw = at(e); st.off = st.p - st.raw; st.v = 0; st.moved = e.timeStamp;
    st.decay = !(e.target as Element).closest(`.${P}-thumb`);
    st.drag = true;
    thumb.dataset.state = "drag";
    root.setPointerCapture(e.pointerId);
    thumb.focus({ preventScroll: true });
    e.preventDefault();
    kick();
  };
  const onMove = (e: PointerEvent) => {
    if (!st.drag) return;
    const raw = at(e), dt = (e.timeStamp - st.moved) / 1000;
    if (dt > 0) st.v = st.v * 0.6 + ((raw - st.raw) / dt) * 0.4;
    st.raw = raw; st.moved = e.timeStamp;
    st.p = rubber(raw + st.off);
    render();
  };
  const onUp = (e: PointerEvent) => {
    if (!st.drag) return;
    st.drag = false;
    st.v = e.timeStamp - st.moved > 80 ? 0 : clamp(st.v, -8, 8);
    go(value(st.raw + st.off + st.v * 0.1));
  };
  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 };
    if (e.key in map) { e.preventDefault(); step(Math.sign(map[e.key]), Math.abs(map[e.key])); }
    else if (e.key === "Home" || e.key === "End") { e.preventDefault(); go(e.key === "Home" ? st.m.min : st.m.max); }
  };
  root.addEventListener("pointerdown", onDown);
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerup", onUp);
  root.addEventListener("pointercancel", onUp);
  thumb.addEventListener("keydown", onKey);

  return {
    setMode,
    step,
    end: (dir) => go(dir < 0 ? st.m.min : st.m.max),
    destroy() {
      cancelAnimationFrame(raf);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onUp);
      thumb.removeEventListener("keydown", onKey);
    },
  };
}

export function CollisionConverter({ mode = "size", increase = 0, decrease = 0 }: CollisionConverterProps) {
  const root = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const m = MODES[mode] ?? MODES.size;
  const first = read(m, m.start);

  useEffect(() => {
    const e = mount(root.current!, MODES[mode] ? mode : "size");
    engine.current = e;
    return () => { e.destroy(); engine.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const shown = useRef(mode);
  useEffect(() => { if (mode !== shown.current && MODES[mode]) { shown.current = mode; engine.current?.setMode(mode); } }, [mode]);
  const inc = useRef(increase), dec = useRef(decrease);
  useEffect(() => { if (increase !== inc.current) { inc.current = increase; engine.current?.step(1); } }, [increase]);
  useEffect(() => { if (decrease !== dec.current) { dec.current = decrease; engine.current?.step(-1); } }, [decrease]);

  return (
    <div className={P} ref={root}>
      <div className={`${P}-rail`} />
      <div className={`${P}-carrier`} style={{ transform: `translateX(${(((m.start - m.min) / (m.max - m.min)) * 100).toFixed(3)}%)` }}>
        <div
          className={`${P}-thumb`}
          role="slider"
          tabIndex={0}
          aria-label={`${m.label} converter`}
          aria-valuemin={m.min}
          aria-valuemax={m.max}
          aria-valuenow={first.a}
          aria-valuetext={say(m, first.a)}
          data-state={first.exact ? "exact" : "about"}
        >
          <div className={`${P}-body`} aria-hidden="true">
            <span className={`${P}-half ${P}-a`}>
              <span className={`${P}-unit`}>{m.a}</span>
              <span className={`${P}-val`} data-v="a">{m.fa(first.a)}</span>
            </span>
            <span className={`${P}-half ${P}-b`}>
              <span className={`${P}-val`} data-v="b">{m.fb(first.b)}</span>
              <span className={`${P}-unit`}>{m.b}</span>
            </span>
            <span className={`${P}-seam`} />
          </div>
        </div>
      </div>
      <div className={`${P}-sr`} aria-live="polite" />
    </div>
  );
}
