// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef } from "react";
import "./BrowVerdict.css";
import "../../tokens.css";

export type BrowVerdictProps = {
  /** Rating from 0 to 100. */
  value?: number;
  /** Accessible name of the slider. */
  label?: string;
  /** Names of the four moods, low to high, read as the slider value text. */
  moods?: string[];
  /** Called with the new rating when the user changes it. */
  onChange?: (value: number) => void;
};

const P = "maito-brow-verdict";
const SIZE = 168; // px of drag for the full 0 to 100 range
const ROW = 1.15; // em height of one digit row

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const r3 = (n: number) => Math.round(n * 1000) / 1000;
const smooth = (t: number) => t * t * (3 - 2 * t);

const MOODS = [{ at: 0, c: 12, label: "Nope" }, { at: 25, c: 37, label: "Not sure" }, { at: 50, c: 62, label: "Good" }, { at: 75, c: 90, label: "Love it" }];
export const DEFAULT_MOODS = MOODS.map((m) => m.label);
const moodIndex = (v: number) => MOODS.reduce((n, m, i) => (v >= m.at ? i : n), 0);

/* The face at one instant. d: shown score 0..100, b: brow position 0..1 (may overshoot), g: trailing position 0..1. */
function pose(d: number, b: number, g: number) {
  const t = clamp(d / 100);
  const doubt = Math.max(0, 1 - b * 2);
  const joy = Math.max(0, b * 2 - 1);
  const doubtT = Math.max(0, 1 - t * 2);
  const squint = smooth(clamp((t - 0.6) / 0.3));
  return {
    shift: `translate(0 ${r3(5 - 10 * g)})`,
    browL: `translate(42 ${r3(44 + 5 * doubt - 7 * joy)}) rotate(${r3(14 * doubt - 7 * joy)})`,
    browR: `translate(78 ${r3(44 - 5 * doubt - 7 * joy)}) rotate(${r3(7 * joy - 9 * doubt)})`,
    dotL: `translate(42 60) scale(1 ${r3(1 - 0.45 * doubtT)})`,
    dotR: `translate(78 60) scale(1 ${r3(1 + 0.14 * doubtT)})`,
    dot: r3(1 - squint),
    arc: r3(squint),
    mouth: `translate(60 84) scale(1 ${r3(-0.55 + 1.55 * smooth(t))})`,
  };
}

/* Odometer: each column rolls, and carries the next one during its last step. */
function reels(d: number) {
  const ones = d % 10;
  const tens = Math.floor(d / 10) % 10 + Math.max(0, ones - 9);
  const hundreds = Math.floor(d / 100) + Math.max(0, (d % 100) - 99);
  const showTens = clamp(d - 9);
  const showHundreds = clamp(d - 99);
  return {
    y: [hundreds, tens, ones].map((n) => `translateY(${r3(-n * ROW)}em)`),
    o: [r3(showHundreds), r3(showTens), 1],
    x: `translateX(${r3(-0.31 * (2 - showTens - showHundreds))}em)`,
  };
}

type Spring = { x: number; v: number; t: number; k: number; c: number; e: number };
const spring = (x: number, k: number, c: number, e: number): Spring => ({ x, v: 0, t: x, k, c, e });

export function BrowVerdict({ value = 62, label = "Rate this answer", moods = DEFAULT_MOODS, onChange }: BrowVerdictProps) {
  const names = useRef(moods);
  names.current = moods;
  const root = useRef<HTMLDivElement>(null);
  const setter = useRef<((v: number) => void) | null>(null);
  const change = useRef(onChange);
  change.current = onChange;
  const init = useRef(Math.round(clamp(value, 0, 100))).current;

  useEffect(() => {
    const el = root.current!;
    const $ = <T extends Element>(n: string) => el.querySelector<T>(`.${P}-${n}`)!;
    const face = $<HTMLDivElement>("face"), pull = $<HTMLDivElement>("pull"), strip = $<HTMLSpanElement>("strip");
    const cols = Array.from(el.querySelectorAll<HTMLSpanElement>(`.${P}-col`));
    const rolls = Array.from(el.querySelectorAll<HTMLSpanElement>(`.${P}-reel`));
    const parts = { shift: $("shift"), browL: $("brow-l"), browR: $("brow-r"), dotL: $("dot-l"), dotR: $("dot-r"), arcL: $("arc-l"), arcR: $("arc-r"), mouth: $("mouth") };
    const picks = Array.from(el.querySelectorAll<HTMLButtonElement>(`.${P}-mood`));
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const shown = spring(init / 100, 170, 26, 0.0004); // the number, eyes and mouth: no overshoot
    const brow = spring(init / 100, 260, 13, 0.0004); // the brows: overshoot and settle
    const trail = spring(init / 100, 80, 12, 0.0004); // the whole face drifts in last
    const over = spring(0, 240, 17, 0.02); // score points dragged past a limit
    const springs = [shown, brow, trail, over];
    let target = init, raf = 0, last = 0;

    const paint = () => {
      const p = pose(shown.x * 100, brow.x, trail.x);
      parts.shift.setAttribute("transform", p.shift);
      parts.browL.setAttribute("transform", p.browL);
      parts.browR.setAttribute("transform", p.browR);
      parts.dotL.setAttribute("transform", p.dotL);
      parts.dotR.setAttribute("transform", p.dotR);
      parts.dotL.setAttribute("opacity", String(p.dot));
      parts.dotR.setAttribute("opacity", String(p.dot));
      parts.arcL.setAttribute("opacity", String(p.arc));
      parts.arcR.setAttribute("opacity", String(p.arc));
      parts.mouth.setAttribute("transform", p.mouth);
      const n = reels(clamp(shown.x * 100, 0, 100));
      strip.style.transform = n.x;
      rolls.forEach((r, i) => { r.style.transform = n.y[i]; cols[i].style.opacity = String(n.o[i]); });
      const a = Math.abs(over.x);
      pull.style.transform = `translateY(${r3(-Math.sign(over.x) * 16 * (1 - 1 / (1 + a / 35)))}px)`;
    };
    const tick = (now: number) => {
      const h = Math.min(0.032, (now - last) / 1000) / 2;
      last = now;
      let busy = false;
      for (const s of springs) {
        for (let i = 0; i < 2; i++) { s.v += (-s.k * (s.x - s.t) - s.c * s.v) * h; s.x += s.v * h; }
        if (Math.abs(s.x - s.t) < s.e && Math.abs(s.v) < s.e * 20) { s.x = s.t; s.v = 0; } else busy = true;
      }
      paint();
      raf = busy ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (still) { for (const s of springs) { s.x = s.t; s.v = 0; } paint(); return; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    /* kick: a short counter-move of the brows before they leave. */
    const go = (v: number, tell: boolean, kick = false) => {
      const next = Math.round(clamp(v, 0, 100));
      if (kick && next !== target) brow.v -= Math.sign(next - target) * 1.2;
      const moved = next !== target;
      target = next;
      shown.t = brow.t = trail.t = next / 100;
      face.setAttribute("aria-valuenow", String(next));
      face.setAttribute("aria-valuetext", names.current[moodIndex(next)] ?? MOODS[moodIndex(next)].label);
      picks.forEach((b, i) => b.setAttribute("aria-pressed", String(i === moodIndex(next))));
      if (moved && tell) change.current?.(next);
      wake();
    };
    setter.current = (v) => go(v, false);

    let drag: { id: number; x: number; y: number; touch: boolean; from: number; trace: { t: number; raw: number }[] } | null = null;
    const end = (snap: boolean) => {
      if (!drag) return;
      const d = drag;
      drag = null;
      face.removeAttribute("data-held");
      if (el.hasPointerCapture(d.id)) el.releasePointerCapture(d.id);
      over.t = 0;
      if (!snap) { go(d.from, true); return; }
      const b = d.trace[d.trace.length - 1], a = d.trace.find((s) => b.t - s.t < 90) ?? b;
      const flick = b !== a && performance.now() - b.t < 60 ? (b.raw - a.raw) / Math.max(0.016, (b.t - a.t) / 1000) : 0;
      const here = moodIndex(target);
      const there = Math.abs(flick) > 140 ? moodIndex(clamp(target + flick * 0.12, 0, 100)) : here;
      shown.v = clamp(flick / 100, -4, 4); // the number keeps the hand's speed
      go(MOODS[clamp(there, here - 1, here + 1)].c, true, true);
    };
    const onDown = (e: PointerEvent) => {
      /* a finger may swipe anywhere on the piece, so it need not cover the face */
      if (e.button !== 0 || (e.target as Element).closest("button")) return;
      if (e.pointerType !== "touch" && !face.contains(e.target as Node)) return;
      el.setPointerCapture(e.pointerId);
      face.setAttribute("data-held", "");
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType === "touch", from: target, trace: [{ t: performance.now(), raw: target }] };
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const travel = drag.touch ? e.clientX - drag.x : drag.y - e.clientY;
      if (drag.touch && Math.abs(travel) < 6 && drag.trace.length < 2) return;
      const raw = drag.from + (travel * 100) / SIZE;
      drag.trace.push({ t: performance.now(), raw });
      if (drag.trace.length > 8) drag.trace.shift();
      const v = clamp(raw, 0, 100);
      over.x = over.t = raw - v;
      over.v = 0;
      shown.x = v / 100; // 1:1 with the pointer
      shown.v = 0;
      go(v, true);
    };
    const onUp = (e: PointerEvent) => { if (drag && e.pointerId === drag.id) end(true); };
    const onCancel = () => end(false);
    const onKey = (e: KeyboardEvent) => {
      const m = moodIndex(target);
      const next: Record<string, number> = {
        ArrowUp: target + 5, ArrowRight: target + 5, ArrowDown: target - 5, ArrowLeft: target - 5,
        PageUp: MOODS[Math.min(3, m + 1)].c, PageDown: MOODS[Math.max(0, m - 1)].c, Home: 0, End: 100,
      };
      if (e.key === "Escape" && drag) { end(false); return; }
      if (!(e.key in next) || drag) return;
      e.preventDefault();
      go(next[e.key], true, true);
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onCancel);
    face.addEventListener("keydown", onKey);
    const onPick = (e: Event) => {
      const i = picks.indexOf((e.target as Element).closest("button") as HTMLButtonElement);
      if (i >= 0) go(MOODS[i].c, true, true);
    };
    el.addEventListener("click", onPick);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("click", onPick);
      setter.current = null;
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onCancel);
      face.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { setter.current?.(value); }, [value]);

  const p = pose(init, init / 100, init / 100);
  const n = reels(init);
  const stroke = { fill: "none", stroke: "currentColor", strokeLinecap: "round" as const };
  return (
    <div className={P} ref={root}>
      <div className={`${P}-pull`}>
        <div
          className={`${P}-face`}
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={init}
          aria-valuetext={moods[moodIndex(init)] ?? MOODS[moodIndex(init)].label}
        >
          <span className={`${P}-aura`} />
          <span className={`${P}-disc`} />
          <svg className={`${P}-features`} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
            <g className={`${P}-shift`} transform={p.shift}>
              <g className={`${P}-brow-l`} transform={p.browL}><path d="M-10 1 Q0 -3 10 1" strokeWidth="3.6" {...stroke} /></g>
              <g className={`${P}-brow-r`} transform={p.browR}><path d="M-10 1 Q0 -3 10 1" strokeWidth="3.6" {...stroke} /></g>
              <g className={`${P}-dot-l`} transform={p.dotL} opacity={p.dot}><circle r="4.8" fill="currentColor" /></g>
              <g className={`${P}-dot-r`} transform={p.dotR} opacity={p.dot}><circle r="4.8" fill="currentColor" /></g>
              <path className={`${P}-arc-l`} d="M35 62.5 Q42 54 49 62.5" strokeWidth="3.6" opacity={p.arc} {...stroke} />
              <path className={`${P}-arc-r`} d="M71 62.5 Q78 54 85 62.5" strokeWidth="3.6" opacity={p.arc} {...stroke} />
              <g className={`${P}-mouth`} transform={p.mouth}><path d="M-13 -3 Q0 9 13 -3" strokeWidth="3.6" vectorEffect="non-scaling-stroke" {...stroke} /></g>
            </g>
          </svg>
        </div>
      </div>
      <div className={`${P}-num`} aria-hidden="true">
        <span className={`${P}-strip`} style={{ transform: n.x }}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={`${P}-col`} style={{ opacity: n.o[i] }}>
              <span className={`${P}-reel`} style={{ transform: n.y[i] }}>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, j) => <span key={j} className={`${P}-digit`}>{d}</span>)}
              </span>
            </span>
          ))}
        </span>
      </div>
      <div className={`${P}-moods`}>
        {MOODS.map((m, i) => (
          <button key={m.c} type="button" className={`${P}-mood`} aria-pressed={i === moodIndex(init)}>{moods[i] ?? m.label}</button>
        ))}
      </div>
    </div>
  );
}
