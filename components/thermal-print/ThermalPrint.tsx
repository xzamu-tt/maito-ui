// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import "./ThermalPrint.css";
import "../../tokens.css";

export interface ThermalPrintProps {
  /** Show the ridges of a fingertip inside the print. */
  ridges?: boolean;
  /** Increment to clear your print. */
  reset?: number;
  /** Words for the four heat levels, from none to the hottest. */
  words?: string[];
}

type Level = 0 | 1 | 2 | 3;
type Mode = "heat" | "erase";
interface Hold { mode: Mode; start: number; level: Level; from: number; pointer: number | null }

const c = "maito-thermal-print";
export const DEFAULT_WORDS = ["None", "Warm", "Hot", "Red-hot"];
const SCALE = [0.7, 0.8, 0.9, 1];
const RIDGES = [8, 15, 22, 29, 36, 43];
const HEAT_S = 2;
const COOL_S = 0.9;
/** A press on a printed pad shorter than this, in ms, is a tap: it steps the level. */
const TAP_MS = 250;

const levelFor = (t: number): Level => (t < 0.6 ? 1 : t < 1.4 ? 2 : 3);

export function ThermalPrint({ ridges = true, reset = 0, words = DEFAULT_WORDS }: ThermalPrintProps) {
  const wordsRef = useRef(words);
  wordsRef.current = words;
  const printRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);
  const holdRef = useRef<Hold | null>(null);
  const rafRef = useRef(0);
  const reducedRef = useRef(false);

  const [level, setLevelState] = useState<Level>(0);
  const [stamp, setStamp] = useState(0);
  const [mode, setMode] = useState<Mode | null>(null);
  const [holdLevel, setHoldLevel] = useState<Level>(1);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const on = () => (reducedRef.current = mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  // At rest the print springs (CSS transition) from wherever the hold left it.
  useEffect(() => {
    if (mode) return;
    if (printRef.current) printRef.current.style.transform = `scale(${SCALE[level]})`;
    if (glowRef.current) glowRef.current.style.opacity = "";
  }, [mode, level]);

  const firstReset = useRef(true);
  useEffect(() => {
    if (firstReset.current) {
      firstReset.current = false;
      return;
    }
    cancelAnimationFrame(rafRef.current);
    holdRef.current = null;
    setMode(null);
    setLevelState(0);
    setMsg("Cleared");
  }, [reset]);

  const tick = (now: number) => {
    const h = holdRef.current;
    const el = printRef.current;
    if (!h || !el) return;
    const t = (now - h.start) / 1000;
    if (h.mode === "heat") {
      const lv = levelFor(t);
      // Anticipation: a short dip before the print starts to grow.
      const dip = t < 0.16 ? Math.sin((Math.PI * t) / 0.16) * 0.05 : 0;
      const s = reducedRef.current ? SCALE[lv] : h.from - dip + (1 - h.from) * Math.min(1, t / HEAT_S);
      el.style.transform = `scale(${s})`;
      if (lv !== h.level) {
        h.level = lv;
        setHoldLevel(lv);
      }
      if (t < HEAT_S) rafRef.current = requestAnimationFrame(tick);
      return;
    }
    const k = Math.min(1, t / COOL_S);
    el.style.transform = `scale(${h.from - (h.from - SCALE[0]) * k})`;
    if (glowRef.current) glowRef.current.style.opacity = String(1 - k);
    if (k < 1) {
      rafRef.current = requestAnimationFrame(tick);
      return;
    }
    holdRef.current = null;
    setMode(null);
    setLevelState(0);
    setMsg("Print removed");
  };

  const start = (pointer: number | null) => {
    if (holdRef.current) return;
    const m: Mode = level > 0 ? "erase" : "heat";
    holdRef.current = { mode: m, pointer, start: performance.now(), level: 1, from: SCALE[level] };
    setMode(m);
    setHoldLevel(1);
    rafRef.current = requestAnimationFrame(tick);
  };

  const release = () => {
    const h = holdRef.current;
    if (!h) return;
    cancelAnimationFrame(rafRef.current);
    holdRef.current = null;
    setMode(null);
    if (h.mode !== "heat") {
      if (h.pointer === null || performance.now() - h.start >= TAP_MS) return;
      const next = ((level + 1) % 4) as Level;
      setLevelState(next);
      if (next > 0) setStamp((n) => n + 1);
      setMsg(next > 0 ? `Your print: ${wordsRef.current[next]}` : "Print removed");
      return;
    }
    setLevelState(h.level);
    setStamp((n) => n + 1);
    setMsg(`Your print: ${wordsRef.current[h.level]}`);
  };

  const cancel = () => {
    if (!holdRef.current) return;
    cancelAnimationFrame(rafRef.current);
    holdRef.current = null;
    setMode(null);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start(e.pointerId);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === " ") {
      e.preventDefault();
      if (!e.repeat) start(null);
      return;
    }
    if (e.key === "Escape") {
      cancel();
      return;
    }
    const next =
      e.key === "ArrowRight" || e.key === "ArrowUp" ? Math.min(3, level + 1)
      : e.key === "ArrowLeft" || e.key === "ArrowDown" ? Math.max(0, level - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? 3
      : null;
    if (next === null) return;
    e.preventDefault();
    if (next === level || holdRef.current) return;
    setLevelState(next as Level);
    if (next > 0) setStamp((n) => n + 1);
    setMsg(next > 0 ? `Your print: ${wordsRef.current[next]}` : "Print removed");
  };

  const onKeyUp = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === " " && holdRef.current?.pointer === null) release();
  };

  const heating = mode === "heat";
  const lit: Level = heating ? holdLevel : level;
  const word = heating ? words[holdLevel] : mode === "erase" ? "Cool" : words[level];
  const lines = RIDGES.map((r, i) => (
    <ellipse key={r} cx={i % 2 ? 1 : -1} cy={-i * 0.8} rx={r} ry={r * 1.2} pathLength={100} strokeDasharray={`${70 + i * 4} ${8 + i} ${12 - i} 6`} strokeDashoffset={i * 17} />
  ));

  return (
    <div className={c}>
      <div
        className={`${c}-pad`}
        role="slider"
        tabIndex={0}
        aria-label="Heat reaction"
        aria-valuemin={0}
        aria-valuemax={3}
        aria-valuenow={level}
        aria-valuetext={words[level]}
        data-pressing={mode ? "" : undefined}
        data-heating={heating ? "" : undefined}
        onPointerDown={onPointerDown}
        onPointerUp={release}
        onPointerCancel={cancel}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onBlur={cancel}
      >
        <div className={`${c}-stage`} aria-hidden="true">
          {stamp > 0 && level > 0 && <span key={stamp} className={`${c}-pulse`} />}
          <div ref={printRef} className={`${c}-print`}>
            <span ref={glowRef} className={`${c}-glow`}>
              <span className={`${c}-layer ${c}-haze`} data-on={lit >= 1 ? "" : undefined} />
              <span className={`${c}-layer ${c}-orchid`} data-on={lit >= 2 ? "" : undefined} />
              <span className={`${c}-layer ${c}-indigo`} data-on={lit >= 3 ? "" : undefined} />
            </span>
            {ridges && (
              <>
                <svg className={`${c}-ridges`} viewBox="-50 -60 100 120">{lines}</svg>
                <svg className={`${c}-ridges ${c}-ridges-lit`} viewBox="-50 -60 100 120" data-on={lit >= 2 ? "" : undefined}>{lines}</svg>
              </>
            )}
            <svg className={`${c}-ring`} viewBox="-60 -70 120 140">
              <g transform="rotate(-90)">
                {[0, 1, 2].map((i) => (
                  <ellipse key={i} className={`${c}-seg`} rx={62} ry={52} pathLength={3} strokeDasharray="0.9 2.1" strokeDashoffset={-i - 0.05} data-on={heating && holdLevel > i ? "" : undefined} />
                ))}
              </g>
            </svg>
          </div>
        </div>
        <span key={word} className={`${c}-word`} data-on={lit > 0 ? "" : undefined} aria-hidden="true">
          {word}
        </span>
        <span className={`${c}-sr`} aria-live="polite">{msg}</span>
      </div>
    </div>
  );
}
