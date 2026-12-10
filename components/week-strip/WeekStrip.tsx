// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent as RKeyboardEvent, PointerEvent as RPointerEvent } from "react";
import "./WeekStrip.css";
import "../../tokens.css";

export interface WeekStripProps {
  /** Selected day, 1 (Monday) to 7 (Sunday). Changing it glides the pill to that day. */
  day?: number;
  /** Called when a click, a key or a drag selects a different day. */
  onDayChange?: (day: number) => void;
  /** Full day names, Monday first; read by screen readers. */
  dayNames?: string[];
  /** One-letter day labels shown in the strip, Monday first. */
  dayLetters?: string[];
  className?: string;
}

const P = "maito-week-strip-";
export const DEFAULT_DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const DEFAULT_DAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"];
const STIFF = 320, DAMP = 28;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const toIndex = (day: number) => clamp(Math.round(day) || 1, 1, 7) - 1;
/* 1:1 inside the week, soft resistance past Monday and Sunday */
const band = (raw: number) => (raw < 0 ? -(0.5 * -raw) / (1 - raw) : raw > 6 ? 6 + (0.5 * (raw - 6)) / (raw - 5) : raw);

export function WeekStrip({ day = 3, onDayChange, dayNames: NAMES = DEFAULT_DAY_NAMES, dayLetters: LETTER = DEFAULT_DAY_LETTERS, className }: WeekStripProps) {
  const [first] = useState(() => toIndex(day)); // styles painted by the server; never rewritten by React
  const [open, setOpen] = useState(first);
  const [week, setWeek] = useState<{ nums: number[]; today: number } | null>(null);
  const [said, setSaid] = useState("");

  const rail = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const stretch = useRef<HTMLSpanElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const sim = useRef({ f: first, v: 0, target: first, raf: 0, last: 0 });
  const drag = useRef<{ id: number; x: number; f0: number; cw: number; on: boolean; t: number; px: number } | null>(null);
  const openRef = useRef(open);
  const onChange = useRef(onDayChange);
  onChange.current = onDayChange;

  /* one float drives everything: where the pill is, 0 (Monday) to 6 (Sunday) */
  const paint = () => {
    const { f, v } = sim.current;
    if (pill.current) pill.current.style.transform = `translate3d(${f * 100}%,0,0)`;
    if (stretch.current) stretch.current.style.transform = `scaleX(${1 + Math.min(0.2, Math.abs(v) * 0.018)})`;
    tabs.current.forEach((tab, i) => {
      if (!tab) return;
      const p = Math.max(0, 1 - Math.abs(i - f));
      const nums = tab.lastElementChild?.lastElementChild as HTMLElement | null;
      if (!nums) return;
      nums.style.transform = `scale(${1 + 0.12 * p})`;
      (nums.firstElementChild as HTMLElement).style.opacity = String(1 - p);
      (nums.lastElementChild as HTMLElement).style.opacity = String(p);
    });
  };

  const step = (ts: number) => {
    const s = sim.current;
    const dt = Math.min(0.034, (ts - s.last) / 1000 || 0.016);
    s.last = ts;
    const n = Math.ceil(dt / 0.004);
    for (let k = 0; k < n; k++) {
      const h = dt / n;
      s.v += (-STIFF * (s.f - s.target) - DAMP * s.v) * h;
      s.f += s.v * h;
    }
    if (Math.abs(s.f - s.target) < 0.0008 && Math.abs(s.v) < 0.01) { s.f = s.target; s.v = 0; s.raf = 0; paint(); return; }
    paint();
    s.raf = requestAnimationFrame(step);
  };

  const glide = (i: number, windUp: boolean) => {
    const s = sim.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(s.raf);
      s.raf = 0; s.f = s.target = i; s.v = 0; paint();
      return;
    }
    /* anticipation: from rest, the pill leans back a hair before it leaves */
    if (windUp && !s.raf && i !== s.target) s.v = -Math.sign(i - s.f) * 2.4;
    s.target = i;
    if (!s.raf) { s.last = performance.now(); s.raf = requestAnimationFrame(step); }
  };

  const select = (i: number, windUp: boolean) => {
    i = clamp(i, 0, 6);
    glide(i, windUp);
    if (i === openRef.current) return;
    openRef.current = i;
    setOpen(i);
    setSaid(`${NAMES[i]}${week ? " " + week.nums[i] : ""}`);
    onChange.current?.(i + 1);
  };

  /* dates of the week that contains today, read on the client only */
  useEffect(() => {
    const now = new Date();
    const today = (now.getDay() + 6) % 7;
    setWeek({ today, nums: NAMES.map((_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - today + i).getDate()) });
    const s = sim.current;
    return () => cancelAnimationFrame(s.raf);
  }, []);

  /* the day prop moves the pill without reporting a change */
  useEffect(() => {
    const i = toIndex(day);
    if (i === openRef.current) return;
    openRef.current = i;
    setOpen(i);
    glide(i, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day]);

  /* ---------- Drag: grab the pill and carry it ---------- */
  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    const el = rail.current;
    if (!el || e.button !== 0) return;
    const box = el.getBoundingClientRect();
    const cw = box.width / 7;
    const s = sim.current;
    if (Math.floor((e.clientX - box.left) / cw) !== Math.round(s.f)) return; // only the pill can be carried
    drag.current = { id: e.pointerId, x: e.clientX, f0: s.f, cw, on: false, t: e.timeStamp, px: e.clientX };
    el.classList.add(P + "press");
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current, s = sim.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.on) {
      if (Math.abs(e.clientX - d.x) < 4) return;
      d.on = true; d.x = e.clientX; d.f0 = s.f;
      cancelAnimationFrame(s.raf); s.raf = 0;
      rail.current?.setPointerCapture(e.pointerId);
    }
    const dt = (e.timeStamp - d.t) / 1000;
    if (dt > 0) s.v = clamp(0.6 * s.v + (0.4 * (e.clientX - d.px)) / d.cw / dt, -40, 40);
    d.t = e.timeStamp; d.px = e.clientX;
    s.f = band(d.f0 + (e.clientX - d.x) / d.cw);
    paint();
  };
  const onUp = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current, s = sim.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    rail.current?.classList.remove(P + "press");
    if (!d.on) return;
    if (e.timeStamp - d.t > 80) s.v = 0; // held still before letting go
    const dest = e.type === "pointercancel" ? openRef.current : clamp(Math.round(s.f + s.v * 0.12), 0, 6);
    select(dest, false); // the spring keeps the release velocity
  };

  const onKey = (e: RKeyboardEvent<HTMLDivElement>) => {
    const cur = openRef.current;
    const to = ({ ArrowRight: cur + 1, ArrowDown: cur + 1, ArrowLeft: cur - 1, ArrowUp: cur - 1, Home: week ? week.today : 0, End: 6 } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    select(to, true);
    tabs.current[clamp(to, 0, 6)]?.focus();
  };

  return (
    <div className={P + "root" + (className ? " " + className : "")}>
      <div
        ref={rail}
        className={P + "rail"}
        role="radiogroup"
        aria-label="Day of the week"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
      >
        <span ref={pill} className={P + "pill"} style={{ transform: `translate3d(${first * 100}%,0,0)` }} aria-hidden="true">
          <span ref={stretch} className={P + "stretch"}>
            <span className={P + "skin"} />
          </span>
        </span>
        {NAMES.map((name, i) => {
          const p = i === first ? 1 : 0;
          const num = week ? week.nums[i] : "";
          return (
            <button
              key={name}
              ref={(el) => { tabs.current[i] = el; }}
              type="button"
              role="radio"
              aria-checked={i === open}
              aria-label={week ? `${name} ${num}` : name}
              tabIndex={i === open ? 0 : -1}
              className={P + "day" + (week && week.today === i ? " " + P + "today" : "")}
              onClick={() => select(i, true)}
            >
              <span className={P + "face"}>
                <span className={P + "letter"}>{LETTER[i]}</span>
                <span className={P + "nums"} style={{ transform: `scale(${1 + 0.12 * p})` }}>
                  <span className={P + "num"} style={{ opacity: 1 - p }}>{num}</span>
                  <span className={P + "num " + P + "num-on"} style={{ opacity: p }}>{num}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className={P + "sr"} aria-live="polite">{said}</div>
    </div>
  );
}
