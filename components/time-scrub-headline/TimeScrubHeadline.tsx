// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./TimeScrubHeadline.css";
import "../../tokens.css";

const P = "maito-time-scrub-headline-";
const c = (...names: (string | false | undefined)[]) => names.filter(Boolean).map(n => P + n).join(" ");

export type TimeScrubScale = "years" | "quarters";

export interface PeriodChange {
  /** Zero-based index of the chosen period. */
  index: number;
  label: string;
  scale: TimeScrubScale;
  /** False while the user is still dragging, true once the choice settles. */
  committed: boolean;
}

export interface TimeScrubHeadlineProps {
  /** Time scale of the twelve periods. */
  scale?: TimeScrubScale;
  /** Selected period, 1 to 12 (12 is the latest). Dragging inside the piece changes it too. */
  period?: number;
  /** Called while the period changes; `committed` is true once the choice settles. */
  onPeriodChange?: (detail: PeriodChange) => void;
  className?: string;
}

const N = 12;
/* px per period; matches --tsh-step in the stylesheet */
const STEP = 22;
const MAX = (N - 1) * STEP;
/* stand-in for the current date until mount, so server and first client render match */
const PLACEHOLDER_YEAR = 2026;
const PLACEHOLDER_QTR = 3;

function buildLabels(scale: TimeScrubScale, year: number, qtr: number): string[] {
  return Array.from({ length: N }, (_, i) => {
    if (scale === "years") return String(year - (N - 1 - i));
    const t = year * 4 + qtr - (N - 1 - i);
    return `Q${(t % 4) + 1} ${Math.floor(t / 4)}`;
  });
}

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/* past a limit the pointer pulls with growing resistance */
const rubber = (x: number) => {
  const over = x < 0 ? x : x > MAX ? x - MAX : 0;
  return clamp(x, 0, MAX) + over / (1 + Math.abs(over) / 48) * 0.5;
};

/* Rolling characters: each changed character slides out and the new one slides in. */
function Roll({ label, dir, roll }: { label: string; dir: number; roll: boolean }) {
  const host = useRef<HTMLSpanElement>(null);
  const slots = useRef<{ el: HTMLElement; cur: HTMLElement; ch: string }[]>([]);
  useLayoutEffect(() => {
    const el = host.current;
    if (!el) return;
    const mk = (ch: string) => {
      const s = document.createElement("span");
      s.className = c("ch");
      s.textContent = ch;
      return s;
    };
    const chars = [...label];
    if (chars.length !== slots.current.length) {
      el.replaceChildren();
      slots.current = chars.map(ch => {
        const slot = document.createElement("span");
        slot.className = c("slot", ch === " " && "sp");
        const cur = mk(ch);
        slot.appendChild(cur);
        el.appendChild(slot);
        return { el: slot, cur, ch };
      });
      return;
    }
    const animate = roll && !reduced();
    let order = 0;
    for (let i = chars.length - 1; i >= 0; i--) {
      const ch = chars[i];
      const s = slots.current[i];
      if (s.ch === ch) continue;
      s.el.querySelectorAll("." + P + "out").forEach(n => n.remove());
      const old = s.cur;
      const fresh = mk(ch);
      s.el.appendChild(fresh);
      s.cur = fresh;
      s.ch = ch;
      if (!animate) { old.remove(); continue; }
      old.classList.add(P + "out");
      const delay = order++ * 30;
      fresh.animate(
        [{ transform: `translateY(${dir * 62}%)`, opacity: 0 }, { transform: "none", opacity: 1 }],
        { duration: 420, delay, easing: "cubic-bezier(.34,1.56,.64,1)", fill: "both" },
      );
      old.animate(
        [{ transform: "none", opacity: 1 }, { transform: `translateY(${-dir * 62}%)`, opacity: 0 }],
        { duration: 160, delay, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" },
      ).onfinish = () => old.remove();
    }
  }, [label, dir, roll]);
  return <span ref={host} className={c("digits")} aria-hidden="true" />;
}

export function TimeScrubHeadline({
  scale = "years", period = 9, onPeriodChange, className,
}: TimeScrubHeadlineProps) {
  const [mode, setMode] = useState<TimeScrubScale>(scale);
  const [index, setIndex] = useState(() => clamp(Math.round(period) - 1, 0, N - 1));
  const [dragging, setDragging] = useState(false);
  const [live, setLive] = useState("");
  const [now, setNow] = useState<{ y: number; q: number } | null>(null);
  useLayoutEffect(() => { const d = new Date(); setNow({ y: d.getFullYear(), q: Math.floor(d.getMonth() / 3) }); }, []);

  const labels = buildLabels(mode, now?.y ?? PLACEHOLDER_YEAR, now?.q ?? PLACEHOLDER_QTR);
  const label = labels[index];

  const prev = useRef(index);
  const dir = index >= prev.current ? 1 : -1;
  const moved = index !== prev.current;
  useEffect(() => { prev.current = index; });

  const latest = useRef({ index, mode, labels, onPeriodChange });
  latest.current = { index, mode, labels, onPeriodChange };

  const commitTimer = useRef(0);
  const emit = useCallback((committed: boolean) => {
    const { index: i, mode: m, labels: l, onPeriodChange: cb } = latest.current;
    cb?.({ index: i, label: l[i], scale: m, committed });
    if (committed) setLive(l[i]);
  }, []);
  const commit = useCallback((delay = 0) => {
    clearTimeout(commitTimer.current);
    commitTimer.current = window.setTimeout(() => emit(true), delay);
  }, [emit]);
  useEffect(() => () => clearTimeout(commitTimer.current), []);
  useEffect(() => { emit(false); }, [index, mode, emit]);

  /* the thumb is a spring: position and velocity survive every interruption */
  const railRef = useRef<HTMLSpanElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const pullRef = useRef<HTMLSpanElement>(null);
  const sim = useRef({ x: index * STEP, v: 0, target: index * STEP, raf: 0, last: 0 });
  const startX = useRef(index * STEP).current;
  const paint = useCallback(() => {
    const { x, v } = sim.current;
    const stretch = 1 + Math.min(0.6, Math.abs(v) / 1400);
    if (thumbRef.current) thumbRef.current.style.transform = `translateX(${x.toFixed(2)}px) scaleX(${stretch.toFixed(3)})`;
    if (pullRef.current) pullRef.current.style.transform = `translateX(${(x - clamp(x, 0, MAX)).toFixed(2)}px)`;
  }, []);
  const springTo = useCallback((target: number) => {
    const s = sim.current;
    s.target = target;
    if (reduced()) { cancelAnimationFrame(s.raf); s.raf = 0; s.x = target; s.v = 0; paint(); return; }
    if (s.raf) return;
    s.last = 0;
    const tick = (t: number) => {
      const dt = s.last ? Math.min(0.032, (t - s.last) / 1000) : 0.016;
      s.last = t;
      s.v += (-260 * (s.x - s.target) - 21 * s.v) * dt;
      s.x += s.v * dt;
      if (Math.abs(s.x - s.target) < 0.1 && Math.abs(s.v) < 4) { s.x = s.target; s.v = 0; s.raf = 0; paint(); return; }
      paint();
      s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  }, [paint]);
  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  const drag = useRef<{ px: number; py: number; from: number; start: number; t: number } | null>(null);
  useEffect(() => { if (!drag.current) springTo(index * STEP); }, [index, springTo]);

  /* controls from props; the first run is skipped because state starts from them */
  const first = useRef(true);
  useEffect(() => {
    if (first.current) return;
    setIndex(clamp(Math.round(period) - 1, 0, N - 1));
  }, [period]);
  useEffect(() => {
    if (first.current) return;
    setMode(scale);
  }, [scale]);
  useEffect(() => { first.current = false; }, []);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const s = sim.current;
    cancelAnimationFrame(s.raf);
    s.raf = 0;
    s.v = 0;
    drag.current = { px: e.clientX, py: e.clientY, from: s.x, start: index, t: e.timeStamp };
    setDragging(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const s = sim.current;
    const x = rubber(d.from + e.clientX - d.px);
    const dt = Math.max(1, e.timeStamp - d.t) / 1000;
    s.v = s.v * 0.5 + ((x - s.x) / dt) * 0.5;
    s.x = x;
    d.t = e.timeStamp;
    const v = s.v;
    s.v = 0;
    paint();
    s.v = v;
    setIndex(clamp(Math.round(x / STEP), 0, N - 1));
  };
  const endDrag = (e?: PointerEvent<HTMLDivElement>, cancelTo?: number) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    setDragging(false);
    const s = sim.current;
    if (e && e.timeStamp - d.t > 80) s.v = 0;
    s.v = clamp(s.v, -2400, 2400);
    const to = cancelTo ?? clamp(Math.round((s.x + s.v * 0.12) / STEP), 0, N - 1);
    setIndex(to);
    springTo(to * STEP);
    commit();
  };
  /* a tap on the rail jumps to the nearest tick; a tap above it steps one period toward that side */
  const tapTarget = (e: PointerEvent<HTMLDivElement>, from: number) => {
    const rail = railRef.current!.getBoundingClientRect();
    if (e.clientY >= rail.top - 16) return clamp(Math.round((e.clientX - rail.left - 2) / STEP), 0, N - 1);
    return clamp(from + (e.clientX < rail.left + rail.width / 2 ? -1 : 1), 0, N - 1);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const tap = Math.hypot(e.clientX - d.px, e.clientY - d.py) < 8;
    endDrag(e, tap ? tapTarget(e, d.start) : undefined);
  };
  /* the page took the gesture to scroll: put the period back */
  const onCancel = () => { if (drag.current) endDrag(undefined, drag.current.start); };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = e.key;
    let to: number | null = null;
    if (k === "ArrowRight" || k === "ArrowUp") to = index + 1;
    else if (k === "ArrowLeft" || k === "ArrowDown") to = index - 1;
    else if (k === "PageUp") to = index + 5;
    else if (k === "PageDown") to = index - 5;
    else if (k === "Home") to = 0;
    else if (k === "End") to = N - 1;
    else if (k === "Escape" && drag.current) { e.preventDefault(); endDrag(undefined, drag.current.start); return; }
    if (to === null) return;
    e.preventDefault();
    const next = clamp(to, 0, N - 1);
    if (next === index && !drag.current) {
      /* at a limit the thumb bumps the wall and comes back */
      sim.current.v += to < 0 ? -260 : 260;
      springTo(index * STEP);
      return;
    }
    setIndex(next);
    commit(350);
  };

  return (
    <div
      className={c("root", dragging && "dragging") + (className ? " " + className : "")}
      role="slider" tabIndex={0} aria-label="Period" aria-orientation="horizontal"
      aria-valuemin={0} aria-valuemax={N - 1} aria-valuenow={index} aria-valuetext={label}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onCancel} onKeyDown={onKey}
    >
      <span className={c("num")}>
        <span ref={pullRef} className={c("pull")}>
          <Roll label={label} dir={dir} roll={moved} />
        </span>
      </span>
      <span ref={railRef} className={c("rail")} aria-hidden="true">
        {labels.map((_, i) => <span key={i} className={c("tick")} />)}
        <span ref={thumbRef} className={c("thumb")} style={{ transform: `translateX(${startX}px)` }}>
          <span className={c("pill")} />
        </span>
      </span>
      <span className={c("sr")} aria-live="polite">{live}</span>
    </div>
  );
}

export default TimeScrubHeadline;
