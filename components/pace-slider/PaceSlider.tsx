// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./PaceSlider.css";
import "../../tokens.css";

const s = {
  root: "maito-pace-slider",
  slider: "maito-pace-slider-slider",
  active: "maito-pace-slider-active",
  rail: "maito-pace-slider-rail",
  fill: "maito-pace-slider-fill",
  thumb: "maito-pace-slider-thumb",
  knob: "maito-pace-slider-knob",
  bubble: "maito-pace-slider-bubble",
  chip: "maito-pace-slider-chip",
  num: "maito-pace-slider-num",
  unit: "maito-pace-slider-unit",
  slot: "maito-pace-slider-slot",
  ch: "maito-pace-slider-ch",
  chIn: "maito-pace-slider-ch-in",
  chOut: "maito-pace-slider-ch-out",
  sr: "maito-pace-slider-sr",
};

export type PaceScenario = "course" | "savings";

export interface PaceSliderProps {
  /** Which scale is shown: tasks per week or money per month. */
  scenario?: PaceScenario;
  /** Position on the pace scale, 0 (slowest) to 100 (fastest). */
  pace?: number;
  className?: string;
  style?: CSSProperties;
}

interface Scale {
  min: number; max: number; step: number;
  val: (v: number) => [string, string];
  valText: (v: number) => string;
}

const nf = new Intl.NumberFormat("en-US");
const SCALES: Record<PaceScenario, Scale> = {
  course: { min: 8, max: 36, step: 1, val: (v) => [String(v), "/wk"], valText: (v) => `${v} tasks per week` },
  savings: { min: 800, max: 4000, step: 100, val: (v) => ["$" + nf.format(v), "/mo"], valText: (v) => `${nf.format(v)} dollars per month` },
};

const THUMB = 24;
const STIFF = 320, DAMP = 24; /* release spring: a little under-damped, so it overshoots once */
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const snap = (d: Scale, v: number) => clamp(Math.round(v / d.step) * d.step, d.min, d.max);
const fromPercent = (d: Scale, pct: number) => snap(d, d.min + (clamp(pct, 0, 100) / 100) * (d.max - d.min));
/* past a limit the thumb gives way less and less, up to about 28px */
const rubber = (d: number) => (d * 0.55 * 28) / (28 + 0.55 * d);
const band = (x: number, span: number) => (x < 0 ? -rubber(-x) : x > span ? span + rubber(x - span) : x);

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return reduced;
}

/* ---------- rolling text: each character slot rolls on its own ---------- */
interface Glyph { ch: string; key: number; anim: boolean }
interface Slot { cur: Glyph | null; out: Glyph | null; dy: string }

const toSlots = (text: string, keys: { n: number }): Slot[] =>
  [...text].reverse().map((ch) => ({ cur: { ch, key: keys.n++, anim: false }, out: null, dy: "55%" }));

function Roll({ text, dir, animate, className }: { text: string; dir: number; animate: boolean; className: string }) {
  const keys = useRef({ n: 0 });
  const [slots, setSlots] = useState<Slot[]>(() => toSlots(text, keys.current));
  const prev = useRef(text);

  useLayoutEffect(() => {
    const before = prev.current;
    if (before === text) return;
    prev.current = text;
    setSlots((old) => {
      const nc = [...text].reverse(), oc = [...before].reverse();
      const next: Slot[] = [];
      for (let i = 0; i < Math.max(nc.length, oc.length); i++) {
        const slot: Slot = old[i] ? { ...old[i] } : { cur: null, out: null, dy: "55%" };
        const c = nc[i] ?? "", o = oc[i] ?? "";
        if (c !== o) {
          slot.dy = dir >= 0 ? "55%" : "-55%";
          slot.out = animate && slot.cur ? slot.cur : null;
          slot.cur = c !== "" ? { ch: c, key: keys.current.n++, anim: animate } : null;
        }
        next.push(slot);
      }
      return next;
    });
  }, [text, dir, animate]);

  return (
    <span className={className}>
      {[...slots].reverse().map((sl, ri) => {
        const i = slots.length - 1 - ri;
        if (!sl.cur && !sl.out) return null;
        return (
          <span key={i} className={s.slot} style={{ "--ps-dy": sl.dy } as CSSProperties}>
            {sl.out && (
              <span
                key={sl.out.key}
                className={`${s.ch} ${s.chOut}`}
                onAnimationEnd={() => setSlots((o) => o.map((x, k) => (k === i && x.out === sl.out ? { ...x, out: null } : x)))}
              >
                {sl.out.ch}
              </span>
            )}
            {sl.cur && <span key={sl.cur.key} className={sl.cur.anim ? `${s.ch} ${s.chIn}` : s.ch}>{sl.cur.ch}</span>}
          </span>
        );
      })}
    </span>
  );
}

export function PaceSlider({ scenario = "course", pace: paceProp = 30, className, style }: PaceSliderProps) {
  const ds = SCALES[scenario] ?? SCALES.course;
  const reduced = useReducedMotion();

  const [pace, setPace] = useState(() => fromPercent(ds, paceProp));
  const [drag, setDrag] = useState(false);
  const [focus, setFocus] = useState(false);
  const [live, setLive] = useState("");

  const railRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  /* x: thumb position in px, v: its speed in px/s, px: where the pointer wants it,
     off: distance between pointer and thumb at press, grab: the press landed on the thumb */
  const sim = useRef({ x: 0, v: 0, tilt: 0, px: 0, off: 0, left: 0, railW: 0, drag: false, grab: false, ready: false });
  const now = useRef({ ds, pace, reduced });
  now.current = { ds, pace, reduced };
  const raf = useRef(0);
  const last = useRef(0);

  const span = () => Math.max(1, sim.current.railW - THUMB);
  const targetX = () => {
    const { ds: d, pace: p } = now.current;
    return ((p - d.min) / (d.max - d.min)) * span();
  };

  const paint = () => {
    const st = sim.current;
    if (thumbRef.current) thumbRef.current.style.transform = `translate3d(${st.x.toFixed(2)}px,0,0)`;
    if (fillRef.current) fillRef.current.style.transform = `translate3d(${(st.x + THUMB / 2 - st.railW).toFixed(2)}px,0,0)`;
    if (bubbleRef.current) bubbleRef.current.style.transform = `translateX(-50%) rotate(${st.tilt.toFixed(2)}deg)`;
  };

  const frame = (t: number) => {
    raf.current = 0;
    const st = sim.current;
    const dt = clamp((t - last.current) / 1000, 1 / 240, 1 / 30);
    last.current = t;
    const sp = span();
    let busy = false;

    if (now.current.reduced) {
      st.x = st.drag ? clamp(st.px, 0, sp) : targetX();
      st.v = 0; st.tilt = 0; st.off = 0;
    } else if (st.drag) {
      /* a press on the rail closes the gap to the pointer, then the thumb follows 1:1 */
      if (!st.grab && st.off !== 0) {
        st.off *= Math.exp(-dt / 0.055);
        if (Math.abs(st.off) < 0.5) st.off = 0; else busy = true;
      }
      const x = band(st.px - st.off, sp);
      st.v += ((x - st.x) / dt - st.v) * 0.4;
      st.x = x;
      if (Math.abs(st.v) > 2) busy = true; else st.v = 0;
    } else {
      /* released: a spring carries the speed of the hand to the nearest step */
      const target = targetX();
      for (let i = 0; i < 2; i++) {
        const h = dt / 2;
        st.v += (-STIFF * (st.x - target) - DAMP * st.v) * h;
        st.x += st.v * h;
      }
      if (Math.abs(st.x - target) < 0.1 && Math.abs(st.v) < 4) { st.x = target; st.v = 0; } else busy = true;
    }

    if (!now.current.reduced) {
      /* the value chip leans back against the direction of travel and straightens at rest */
      const want = clamp(-st.v * 0.012, -12, 12);
      st.tilt += (want - st.tilt) * (1 - Math.exp(-dt / 0.09));
      if (Math.abs(st.tilt) < 0.05 && want === 0) st.tilt = 0; else busy = true;
    }

    if (st.drag) {
      const d = now.current.ds;
      setPace(snap(d, d.min + clamp(st.x / sp, 0, 1) * (d.max - d.min)));
    }
    paint();
    if (busy) raf.current = requestAnimationFrame(frame);
  };
  const kick = () => {
    if (raf.current) return;
    last.current = performance.now();
    raf.current = requestAnimationFrame(frame);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  /* the rail is measured; at rest the thumb sits exactly on its step */
  useLayoutEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const measure = () => {
      const st = sim.current;
      st.railW = rail.clientWidth;
      if (!st.ready || (!st.drag && !raf.current)) { st.x = targetX(); st.v = 0; st.ready = true; }
      paint();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(rail);
    return () => ro.disconnect();
  }, []);

  /* the pace follows the prop and the scenario */
  useEffect(() => { setPace(fromPercent(ds, paceProp)); }, [paceProp, scenario]);

  /* a new value moves the thumb from where it is now */
  useLayoutEffect(() => { if (sim.current.ready) kick(); }, [pace, scenario, reduced]);

  /* announce the value once it settles */
  useEffect(() => {
    if (drag) return;
    const t = window.setTimeout(() => setLive(ds.valText(pace)), 450);
    return () => window.clearTimeout(t);
  }, [pace, scenario, drag]);

  /* rolling direction follows the value */
  const prevPace = useRef(pace);
  const dir = Math.sign(pace - prevPace.current) || 1;
  useEffect(() => { prevPace.current = pace; });

  /* ---------- input ---------- */
  /* a finger that may still be scrolling the page: nothing moves until it taps or slides sideways */
  const wait = useRef<{ id: number; x: number; y: number } | null>(null);

  const start = (clientX: number) => {
    const st = sim.current;
    st.left = railRef.current!.getBoundingClientRect().left;
    st.px = clientX - st.left - THUMB / 2;
    st.off = st.px - st.x;
    st.grab = Math.abs(st.off) <= THUMB / 2 + 6;
    st.drag = true;
    setDrag(true);
    kick();
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !railRef.current) return;
    if (e.pointerType === "touch") {
      wait.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    start(e.clientX);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const st = sim.current;
    const w = wait.current;
    if (w && w.id === e.pointerId) {
      const dx = Math.abs(e.clientX - w.x);
      if (dx <= 6 || dx <= Math.abs(e.clientY - w.y)) return;
      wait.current = null;
      start(w.x);
    }
    if (!st.drag) return;
    st.px = e.clientX - st.left - THUMB / 2;
    kick();
  };
  const release = (e: PointerEvent<HTMLDivElement>) => {
    const st = sim.current;
    const w = wait.current;
    if (w && w.id === e.pointerId) {
      wait.current = null;
      if (e.type !== "pointerup" || !railRef.current) return; /* the page scrolled */
      const x = w.x - railRef.current.getBoundingClientRect().left - THUMB / 2;
      if (Math.abs(x - st.x) > THUMB / 2 + 6) setPace(snap(ds, ds.min + clamp(x / span(), 0, 1) * (ds.max - ds.min)));
      return;
    }
    if (!st.drag) return;
    st.drag = false;
    st.v = clamp(st.v, -2400, 2400);
    setDrag(false);
    kick();
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = {
      ArrowRight: pace + ds.step, ArrowUp: pace + ds.step, ArrowLeft: pace - ds.step, ArrowDown: pace - ds.step,
      PageUp: pace + ds.step * 5, PageDown: pace - ds.step * 5, Home: ds.min, End: ds.max,
    };
    if (!(e.key in moves)) return;
    e.preventDefault();
    const next = snap(ds, moves[e.key]);
    /* at a limit the thumb bumps the end and comes back */
    if (next === pace && moves[e.key] !== pace && !reduced) { sim.current.v += Math.sign(moves[e.key] - pace) * 260; kick(); }
    setPace(next);
  };

  const [num, unit] = ds.val(pace);

  return (
    <div className={[s.root, className].filter(Boolean).join(" ")} style={style}>
      <div
        className={`${s.slider}${drag || focus ? " " + s.active : ""}`}
        role="slider"
        tabIndex={0}
        aria-label="Pace"
        aria-valuemin={ds.min}
        aria-valuemax={ds.max}
        aria-valuenow={pace}
        aria-valuetext={ds.valText(pace)}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setFocus(true); }}
        onBlur={() => setFocus(false)}
        onKeyDown={onKey}
      >
        <div className={s.rail} ref={railRef}><div className={s.fill} ref={fillRef} /></div>
        <div className={s.thumb} ref={thumbRef}>
          <div className={s.bubble} ref={bubbleRef} aria-hidden="true">
            <div className={s.chip}>
              <Roll className={s.num} text={num} dir={dir} animate={!reduced} />
              <span className={s.unit}>{unit}</span>
            </div>
          </div>
          <div className={s.knob} />
        </div>
      </div>
      <div className={s.sr} aria-live="polite">{live}</div>
    </div>
  );
}

export default PaceSlider;
