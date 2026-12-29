// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import "./TrackSwitchVisibility.css";
import "../../tokens.css";

const p = "maito-track-switch-visibility";

export type TrackLevel = {
  label: string;
  reach?: number;
  link?: boolean;
};

export type TrackSwitchVisibilityProps = {
  levels?: TrackLevel[];
  level?: number;
  defaultLevel?: number;
  onLevelChange?: (level: number) => void;
};

export const DEFAULT_LEVELS: TrackLevel[] = [
  { label: "Only me", reach: 1 },
  { label: "My team", reach: 6 },
  { label: "Company", reach: 48 },
  { label: "Public link", link: true },
];

const STIFF = 260;
const DAMP = 22;

function reduced() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function TrackSwitchVisibility({
  levels = DEFAULT_LEVELS,
  level,
  defaultLevel = 1,
  onLevelChange,
}: TrackSwitchVisibilityProps) {
  const list = levels.length ? levels : DEFAULT_LEVELS;
  const last = Math.max(1, list.length - 1);
  const clamp = (l: number) => Math.min(list.length - 1, Math.max(0, l));
  const [own, setOwn] = useState(defaultLevel);
  const current = clamp(level ?? own);
  const [pressed, setPressed] = useState(false);

  const setLevel = (l: number) => {
    const next = clamp(l);
    if (next === current) return;
    if (level === undefined) setOwn(next);
    onLevelChange?.(next);
  };

  const railRef = useRef<HTMLDivElement>(null);
  const runnerRef = useRef<HTMLDivElement>(null);
  const start = useRef(current);
  const sim = useRef({ x: current, v: 0, to: current, anti: current, hold: 0, t: 0, raf: 0 });
  const drag = useRef({ on: false, off: 0, x: 0, t: 0 });

  const paint = (x: number) => {
    if (runnerRef.current) runnerRef.current.style.transform = `translateX(${((x / last) * 100).toFixed(3)}%)`;
  };

  const springTo = (to: number, anticipate: boolean) => {
    const s = sim.current;
    cancelAnimationFrame(s.raf);
    s.to = to;
    if (reduced()) {
      s.x = to;
      s.v = 0;
      paint(to);
      return;
    }
    const now = performance.now();
    const dir = Math.sign(to - s.x);
    s.anti = s.x - dir * 0.09;
    s.hold = anticipate && dir ? now + 90 : 0;
    s.t = now;
    const frame = (time: number) => {
      const dt = Math.min(0.032, Math.max(0, (time - s.t) / 1000));
      s.t = time;
      const goal = time < s.hold ? s.anti : s.to;
      s.v += (-STIFF * (s.x - goal) - DAMP * s.v) * dt;
      s.x += s.v * dt;
      if (time >= s.hold && Math.abs(s.x - s.to) < 0.002 && Math.abs(s.v) < 0.02) {
        s.x = s.to;
        s.v = 0;
        s.raf = 0;
        paint(s.x);
        return;
      }
      paint(s.x);
      s.raf = requestAnimationFrame(frame);
    };
    s.raf = requestAnimationFrame(frame);
  };

  const prev = useRef(current);
  const from = prev.current;
  const delayFor = (i: number) => {
    if (current > from && i > from && i <= current) return (i - from - 1) * 40;
    if (current < from && i > current && i <= from) return (from - i) * 40;
    return 0;
  };

  useEffect(() => {
    if (prev.current === current) return;
    prev.current = current;
    if (!drag.current.on) springTo(current, true);
  }, [current]);

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  const item = list[current];
  const open = list.slice(0, current + 1).some((x) => x.link);
  const reach = item.reach ?? 0;
  const [shown, setShown] = useState(reach);
  const roll = useRef({ v: reach, raf: 0 });
  useEffect(() => {
    const r = roll.current;
    cancelAnimationFrame(r.raf);
    if (open || r.v === reach) return;
    if (reduced()) {
      r.v = reach;
      setShown(reach);
      return;
    }
    const a = r.v;
    const t0 = performance.now();
    const frame = (time: number) => {
      const k = Math.min(1, (time - t0) / 520);
      r.v = a + (reach - a) * (1 - Math.pow(1 - k, 3));
      setShown(Math.round(r.v));
      if (k < 1) r.raf = requestAnimationFrame(frame);
      else {
        r.v = reach;
        r.raf = 0;
      }
    };
    r.raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(r.raf);
  }, [reach, open]);

  const valueText = open ? `${item.label}, anyone` : `${item.label}, ${reach} ${reach === 1 ? "person" : "people"}`;
  const first = useRef(true);
  const [announce, setAnnounce] = useState("");
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setAnnounce(valueText);
  }, [valueText]);

  const toUnits = (e: PointerEvent) => {
    const rect = railRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - rect.left) / (rect.width || 1)) * last, grab: (24 / (rect.width || 1)) * last };
  };

  const tap = useRef<number | null>(null);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const { x, grab } = toUnits(e);
    const s = sim.current;
    if (Math.abs(x - s.x) > grab) {
      tap.current = Math.round(x);
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    cancelAnimationFrame(s.raf);
    s.raf = 0;
    s.v = 0;
    drag.current = { on: true, off: s.x - x, x: s.x, t: performance.now() };
    setPressed(true);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.on) return;
    let x = toUnits(e).x + d.off;
    if (x < 0) x *= 0.3;
    else if (x > last) x = last + (x - last) * 0.3;
    const s = sim.current;
    const now = performance.now();
    const dt = Math.max(0.004, (now - d.t) / 1000);
    s.v = s.v * 0.4 + ((x - d.x) / dt) * 0.6;
    d.x = x;
    d.t = now;
    s.x = x;
    paint(x);
    setLevel(Math.round(x));
  };

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    if (tap.current !== null) {
      if (e.type === "pointerup") setLevel(tap.current);
      tap.current = null;
      return;
    }
    const d = drag.current;
    if (!d.on) return;
    d.on = false;
    setPressed(false);
    const s = sim.current;
    if (performance.now() - d.t > 80) s.v = 0;
    const next = clamp(Math.round(s.x + s.v * 0.1));
    setLevel(next);
    springTo(level === undefined ? next : current, false);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, number> = {
      ArrowRight: current + 1,
      ArrowUp: current + 1,
      ArrowLeft: current - 1,
      ArrowDown: current - 1,
      Home: 0,
      End: list.length - 1,
    };
    if (map[e.key] === undefined) return;
    e.preventDefault();
    setLevel(map[e.key]);
  };

  return (
    <div className={p}>
      <div className={`${p}-read`} aria-hidden="true">
        <span className={`${p}-label`}>{item.label}</span>
        <span className={`${p}-count`}>{open ? "Anyone" : `${shown} ${shown === 1 ? "person" : "people"}`}</span>
      </div>
      <div
        className={`${p}-track`}
        role="slider"
        tabIndex={0}
        aria-label="Who can see"
        aria-valuemin={0}
        aria-valuemax={list.length - 1}
        aria-valuenow={current}
        aria-valuetext={valueText}
        data-press={pressed || undefined}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
      >
        <div ref={railRef} className={`${p}-rail`}>
          {list.slice(1).map((lv, i) => (
            <span
              key={`${lv.label}-${i}`}
              className={`${p}-piece`}
              data-on={i + 1 <= current || undefined}
              style={{ left: `${(i / last) * 100}%`, width: `${100 / last}%`, "--tsv-d": `${delayFor(i + 1)}ms` } as CSSProperties}
            />
          ))}
          {list.map((lv, i) => (
            <span
              key={`${lv.label}-${i}`}
              className={`${p}-station`}
              data-on={i <= current || undefined}
              style={{ left: `${(i / last) * 100}%` }}
            />
          ))}
          <div className={`${p}-lane`}>
            <div ref={runnerRef} className={`${p}-runner`} style={{ transform: `translateX(${(start.current / last) * 100}%)` }}>
              <span className={`${p}-thumb`} />
            </div>
          </div>
        </div>
      </div>
      <div className={`${p}-sr`} aria-live="polite">{announce}</div>
    </div>
  );
}

export default TrackSwitchVisibility;
