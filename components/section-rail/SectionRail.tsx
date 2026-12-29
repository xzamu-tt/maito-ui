// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./SectionRail.css";
import "../../tokens.css";

export type SectionRailMode = "read" | "watch";

export interface SectionRailProps {
  /** Which set of sections to show. */
  mode?: SectionRailMode;
  /** Minutes already done. The thumb springs to this point whenever it changes. */
  position?: number;
  /** The sections behind each mode, as [name, minutes] pairs. */
  sets?: Record<SectionRailMode, SectionRailSection[]>;
  className?: string;
}

/** One section: its name and its length in minutes. */
export type SectionRailSection = [string, number];

/* sample data: each section weighs its length in minutes */
export const DEFAULT_SETS: Record<SectionRailMode, SectionRailSection[]> = {
  read: [["Introduction", 1], ["Concepts", 3], ["First steps", 4], ["Pricing", 2], ["Integrations", 5], ["FAQ", 2]],
  watch: [["Hook", 1], ["Context", 2], ["Demo", 6], ["Practice", 4], ["Results", 2], ["Wrap-up", 1]],
};

const STIFF = 170; /* spring pull toward the goal */
const DAMP = 20; /* a little under critical: one small overshoot */
const BAND = 0.06; /* rubber-band reach past each end, as a share of the rail */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export function SectionRail({ mode = "read", position = 7, sets = DEFAULT_SETS, className }: SectionRailProps) {
  const model = useMemo(() => {
    let acc = 0;
    const sections = (sets[mode] ?? DEFAULT_SETS[mode] ?? DEFAULT_SETS.read).map(([name, w]) => {
      const sec = { name, w, start: acc };
      acc += w;
      return sec;
    });
    return { sections, total: acc };
  }, [mode, sets]);
  const total = model.total;

  const [t, setT] = useState(() => clamp(position, 0, total));
  const [drag, setDrag] = useState(false);
  const [live, setLive] = useState("");

  const railRef = useRef<HTMLDivElement>(null);
  const tRef = useRef(t);
  const goalRef = useRef(t);
  const velRef = useRef(0);
  const raf = useRef(0);
  const last = useRef(0);
  const sample = useRef({ t: 0, at: 0 });
  const prevIdx = useRef(-1);
  const before = useRef(t);

  const setTime = useCallback((v: number) => { tRef.current = v; setT(v); }, []);

  /* one spring carries the thumb: it keeps its speed when the goal changes */
  const tick = useCallback((now: number) => {
    const dt = Math.min(0.032, (now - last.current) / 1000);
    last.current = now;
    const goal = goalRef.current;
    let v = velRef.current, x = tRef.current;
    v += (STIFF * (goal - x) - DAMP * v) * dt;
    x += v * dt;
    if (Math.abs(goal - x) < 0.004 && Math.abs(v) < 0.04) { x = goal; v = 0; }
    velRef.current = v;
    setTime(x);
    raf.current = x === goal ? 0 : requestAnimationFrame(tick);
  }, [setTime]);

  const stop = () => { cancelAnimationFrame(raf.current); raf.current = 0; };

  const seek = useCallback((to: number) => {
    const goal = clamp(to, 0, total);
    goalRef.current = goal;
    if (reduced()) { cancelAnimationFrame(raf.current); raf.current = 0; velRef.current = 0; setTime(goal); return; }
    if (!raf.current) { last.current = performance.now(); raf.current = requestAnimationFrame(tick); }
  }, [total, setTime, tick]);

  useEffect(() => { seek(position); }, [position, seek]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const shown = clamp(t, 0, total);
  let i = 0;
  while (i < model.sections.length - 1 && shown >= model.sections[i + 1].start) i++;
  const sec = model.sections[i];
  const left = Math.max(0, Math.ceil(total - shown - 1e-6));

  /* announce the section when it changes, but not on every step of a drag */
  useEffect(() => {
    if (prevIdx.current !== -1 && prevIdx.current !== i && !drag) setLive(sec.name);
    prevIdx.current = i;
  }, [i, drag, sec.name]);

  /* pointer to minutes, 1:1 inside the rail and rubber-banded past its ends */
  const timeAt = (clientX: number) => {
    const rect = railRef.current!.getBoundingClientRect();
    const raw = (clientX - rect.left) / rect.width;
    const over = raw < 0 ? raw : raw > 1 ? raw - 1 : 0;
    const band = Math.sign(over) * BAND * (1 - 1 / (Math.abs(over) / BAND + 1));
    return (clamp(raw, 0, 1) + band) * total;
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    railRef.current?.focus({ preventScroll: true });
    railRef.current?.setPointerCapture(e.pointerId);
    before.current = goalRef.current;
    stop();
    const v = timeAt(e.clientX);
    sample.current = { t: v, at: e.timeStamp };
    velRef.current = 0;
    goalRef.current = v;
    setDrag(true);
    setTime(v);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag) return;
    const v = timeAt(e.clientX);
    const dt = (e.timeStamp - sample.current.at) / 1000;
    if (dt > 0.004) {
      velRef.current = velRef.current * 0.4 + ((v - sample.current.t) / dt) * 0.6;
      sample.current = { t: v, at: e.timeStamp };
    }
    goalRef.current = v;
    setTime(v);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag) return;
    setDrag(false);
    if (e.timeStamp - sample.current.at > 90) velRef.current = 0; /* held still before letting go */
    velRef.current = clamp(velRef.current, -total * 4, total * 4);
    seek(tRef.current + velRef.current * 0.14); /* coast a little, then settle */
  };

  /* the finger turned out to be scrolling the page: go back to where it was */
  const onCancel = () => {
    if (!drag) return;
    setDrag(false);
    velRef.current = 0;
    seek(before.current);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const goal = goalRef.current, S = model.sections;
    let cur = 0;
    while (cur < S.length - 1 && goal >= S[cur + 1].start) cur++;
    const to = ({
      ArrowRight: Math.round(goal) + 1, ArrowUp: Math.round(goal) + 1,
      ArrowLeft: Math.round(goal) - 1, ArrowDown: Math.round(goal) - 1,
      PageUp: cur < S.length - 1 ? S[cur + 1].start : total,
      PageDown: goal > S[cur].start ? S[cur].start : S[Math.max(cur - 1, 0)].start,
      Home: 0, End: total,
    } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    seek(to);
  };

  return (
    <div className={cx("maito-section-rail", className)}>
      <div
        ref={railRef}
        className={cx("maito-section-rail-rail", drag && "maito-section-rail-drag")}
        role="slider"
        tabIndex={0}
        aria-label="Position"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={Math.round(shown)}
        aria-valuetext={`${sec.name}, ${left} min left`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
        onKeyDown={onKey}
      >
        <span className="maito-section-rail-segs" aria-hidden="true">
          {model.sections.map((sc, k) => {
            const v = k < i ? 1 : k === i ? (shown - sc.start) / sc.w : 0;
            return (
              <span key={sc.name} className={cx("maito-section-rail-seg", k === i && "maito-section-rail-cur")} style={{ flexGrow: sc.w }}>
                <span className="maito-section-rail-bar">
                  <span className="maito-section-rail-fill" style={{ transform: `scaleX(${v})` }} />
                  <span className="maito-section-rail-glow" style={{ transform: `scaleX(${v})` }} />
                </span>
              </span>
            );
          })}
        </span>
        <span className="maito-section-rail-carry" style={{ transform: `translateX(${(t / total) * 100}%)` }} aria-hidden="true">
          <span className="maito-section-rail-thumb" />
        </span>
      </div>
      <div className="maito-section-rail-label" aria-hidden="true">
        <span key={sec.name} className="maito-section-rail-name">{sec.name}</span>
      </div>
      <div className="maito-section-rail-sr" aria-live="polite">{live}</div>
    </div>
  );
}

export default SectionRail;
