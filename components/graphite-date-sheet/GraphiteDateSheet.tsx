// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./GraphiteDateSheet.css";
import "../../tokens.css";

const P = "maito-graphite-date-sheet-";
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const INITIALS = ["M", "T", "W", "T", "F", "S", "S"];

/* simulated "today" so server and browser render the same month */
const TODAY = new Date(2026, 11, 8);

const key = (d: Date) => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
/* simulated free slots per day, 0–6 */
function slots(d: Date) {
  let h = Math.imul(key(d), 2654435761) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13;
  return h % 7;
}
const available = (d: Date) => d >= TODAY && slots(d) > 0;
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const fmtLong = (d: Date) => `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
const firstFree = () => { let d = TODAY; while (!available(d)) d = addDays(d, 1); return d; };

/* eight-arm asterisk */
const ARMS = Array.from({ length: 8 }, (_, k) => {
  const a = (k * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a);
  return [c * 3, s * 3, c * 9, s * 9].map((n) => n.toFixed(2));
});

export type GraphiteDateSheetProps = {
  /** Raise by one to show the next month. */
  next?: number;
  /** Raise by one to show the previous month. */
  prev?: number;
  onSelect?: (date: Date) => void;
  className?: string;
};

export function GraphiteDateSheet({
  next = 0,
  prev = 0,
  onSelect,
  className,
}: GraphiteDateSheetProps) {
  const [selected, setSelected] = useState<Date>(firstFree);
  const [view, setView] = useState(() => new Date(selected.getFullYear(), selected.getMonth(), 1));
  const [live, setLive] = useState("");
  const [animMonth, setAnimMonth] = useState(false);
  const markRef = useRef<HTMLDivElement>(null);
  const discRef = useRef<HTMLSpanElement>(null);
  const cells = useRef(new Map<number, HTMLButtonElement>());
  const keepFocus = useRef(false);

  const y = view.getFullYear(), m = view.getMonth();
  const lead = (new Date(y, m, 1).getDay() + 6) % 7;
  const len = new Date(y, m + 1, 0).getDate();

  const shiftMonth = (n: number) => {
    const v = new Date(y, m + n, 1);
    setView(v);
    setAnimMonth(true);
    setLive(`${MONTHS[v.getMonth()]} ${v.getFullYear()}`);
  };

  const seen = useRef({ next, prev });
  useEffect(() => { if (next !== seen.current.next) { seen.current.next = next; shiftMonth(1); } }, [next]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (prev !== seen.current.prev) { seen.current.prev = prev; shiftMonth(-1); } }, [prev]); // eslint-disable-line react-hooks/exhaustive-deps

  const select = (d: Date) => {
    if (!available(d)) return;
    if (d.getMonth() !== m || d.getFullYear() !== y) { setView(new Date(d.getFullYear(), d.getMonth(), 1)); setAnimMonth(true); }
    setSelected(d);
    setLive(`${fmtLong(d)}, ${slots(d)} slots`);
    onSelect?.(d);
  };

  const move = (n: number) => {
    let d = selected;
    for (let i = 0; i < 62; i++) {
      d = addDays(d, n);
      if (d < TODAY) return;
      if (available(d)) return select(d);
      if (Math.abs(n) === 7) n = n > 0 ? 1 : -1;
    }
  };

  /* one tab stop: the selected day, else the first free day of the month */
  const days: (Date | null)[] = Array.from({ length: 42 }, (_, i) => {
    const n = i - lead + 1;
    return n < 1 || n > len ? null : new Date(y, m, n);
  });
  const selIdx = days.findIndex((d) => d && key(d) === key(selected));
  const tabIdx = selIdx >= 0 ? selIdx : days.findIndex((d) => d && available(d));

  useIso(() => {
    if (!keepFocus.current) return;
    keepFocus.current = false;
    const d = days[tabIdx];
    if (d) cells.current.get(key(d))?.focus();
  });

  /* the marker: a spring per axis, plus turn and scale. It winds back for 90 ms,
     then flies to the day, overshoots and rests. A new choice retargets it in flight. */
  const first = useRef({ c: selIdx % 7, r: Math.floor(selIdx / 7) }).current;
  const sp = useRef({
    x: first.c, y: first.r, a: 0, s: 1, vx: 0, vy: 0, va: 0, vs: 0,
    tx: first.c, ty: first.r, ta: 0, wx: first.c, wy: first.r, hold: 0,
    raf: 0, last: 0, idx: selIdx, time: selected.getTime(),
  }).current;

  const paint = () => {
    if (markRef.current) markRef.current.style.transform = `translate(${(sp.x * 100).toFixed(2)}%, ${(sp.y * 100).toFixed(2)}%)`;
    if (discRef.current) discRef.current.style.transform = `rotate(${sp.a.toFixed(2)}deg) scale(${sp.s.toFixed(4)})`;
  };

  const tick = (now: number) => {
    const dt = Math.min(0.032, (now - sp.last) / 1000);
    sp.last = now;
    const wind = now < sp.hold;
    const gx = wind ? sp.wx : sp.tx, gy = wind ? sp.wy : sp.ty, gs = wind ? 0.84 : 1;
    sp.vx += ((gx - sp.x) * 240 - sp.vx * 21) * dt; sp.x += sp.vx * dt;
    sp.vy += ((gy - sp.y) * 240 - sp.vy * 21) * dt; sp.y += sp.vy * dt;
    sp.va += ((sp.ta - sp.a) * 130 - sp.va * 15) * dt; sp.a += sp.va * dt;
    sp.vs += ((gs - sp.s) * 320 - sp.vs * 20) * dt; sp.s += sp.vs * dt;
    const still = !wind
      && Math.abs(sp.tx - sp.x) < 0.002 && Math.abs(sp.ty - sp.y) < 0.002 && Math.abs(sp.ta - sp.a) < 0.2 && Math.abs(1 - sp.s) < 0.002
      && Math.abs(sp.vx) < 0.02 && Math.abs(sp.vy) < 0.02 && Math.abs(sp.va) < 2 && Math.abs(sp.vs) < 0.02;
    if (still) { sp.x = sp.tx; sp.y = sp.ty; sp.a = sp.ta; sp.s = 1; sp.vx = sp.vy = sp.va = sp.vs = 0; sp.raf = 0; }
    else sp.raf = requestAnimationFrame(tick);
    paint();
  };

  useIso(() => {
    const was = sp.idx, before = sp.time;
    sp.idx = selIdx; sp.time = selected.getTime();
    if (selIdx < 0 || selIdx === was) return;
    const c = selIdx % 7, r = Math.floor(selIdx / 7);
    sp.tx = c; sp.ty = r;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(sp.raf); sp.raf = 0;
      sp.x = c; sp.y = r; sp.s = 1; sp.a = sp.ta; sp.vx = sp.vy = sp.va = sp.vs = 0;
      paint();
      return;
    }
    const now = performance.now();
    if (was < 0) {
      /* it was out of view: appear on the day with a pop */
      sp.x = c; sp.y = r; sp.vx = sp.vy = 0; sp.s = 0.6; sp.vs = 0; sp.hold = 0;
    } else {
      const dx = c - sp.x, dy = r - sp.y, d = Math.hypot(dx, dy) || 1;
      sp.wx = sp.x - (dx / d) * 0.16; sp.wy = sp.y - (dy / d) * 0.16;
      sp.hold = now + 90;
    }
    sp.ta += 90 * Math.sign(sp.time - before || 1);
    if (!sp.raf) { sp.last = now; sp.raf = requestAnimationFrame(tick); }
  }, [selIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => cancelAnimationFrame(sp.raf), [sp]);

  /* a sideways swipe on the days turns the month */
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    swiped.current = false;
    swipe.current = e.pointerType === "mouse" ? null : { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const from = swipe.current;
    swipe.current = null;
    if (!from) return;
    const dx = e.clientX - from.x;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(e.clientY - from.y)) return;
    swiped.current = true;
    shiftMonth(dx < 0 ? 1 : -1);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in map) { e.preventDefault(); keepFocus.current = true; move(map[e.key]); }
    else if (e.key === "PageUp") { e.preventDefault(); keepFocus.current = true; shiftMonth(-1); }
    else if (e.key === "PageDown") { e.preventDefault(); keepFocus.current = true; shiftMonth(1); }
  };

  const rise = animMonth ? ` ${P}rise` : "";

  return (
    <div className={className ? `${P}root ${className}` : `${P}root`}>
      <section className={`${P}sheet`} aria-label="Pick a date">
        <div className={`${P}head`}>
          <button type="button" className={`${P}nav`} aria-label="Previous month" onClick={() => shiftMonth(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6" /></svg>
          </button>
          <p className={`${P}month${rise}`} key={`${y}-${m}`} aria-hidden="true">
            {selIdx >= 0 ? `${DAYS[selected.getDay()].slice(0, 3)}, ${MONTHS[m]} ${selected.getDate()}` : `${MONTHS[m]} ${y}`}
          </p>
          <button type="button" className={`${P}nav`} aria-label="Next month" onClick={() => shiftMonth(1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6" /></svg>
          </button>
        </div>
        <div className={`${P}dow`} aria-hidden="true">{INITIALS.map((l, i) => <span key={i}>{l}</span>)}</div>
        <div className={`${P}days`} role="grid" aria-label={`${MONTHS[m]} ${y}`} onKeyDown={onKey}
          onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { swipe.current = null; }}>
          <div className={`${P}mark`} ref={markRef} aria-hidden="true"
            style={{ transform: `translate(${first.c * 100}%, ${first.r * 100}%)`, opacity: selIdx >= 0 ? 1 : 0 }}>
            <span className={`${P}disc`} ref={discRef}>
              <svg viewBox="-12 -12 24 24">
                {ARMS.map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />)}
              </svg>
            </span>
          </div>
          {Array.from({ length: 6 }, (_, r) => (
            <div role="row" key={`${y}-${m}-${r}`}>
              {days.slice(r * 7, r * 7 + 7).map((d, c) => {
                const i = r * 7 + c;
                if (!d) return <span key={i} className={`${P}day`} aria-hidden="true" />;
                const free = available(d), k = key(d);
                return (
                  <button key={i} type="button" role="gridcell" ref={(el) => { if (el) cells.current.set(k, el); else cells.current.delete(k); }}
                    className={k === key(TODAY) ? `${P}day ${P}today` : `${P}day`}
                    tabIndex={i === tabIdx ? 0 : -1} aria-selected={k === key(selected)} aria-disabled={!free}
                    aria-label={`${fmtLong(d)}, ${free ? `${slots(d)} slots` : "no slots"}`}
                    onClick={() => { if (!swiped.current) select(d); swiped.current = false; }}>
                    <span className={`${P}n${rise}`} style={{ animationDelay: `${r * 35}ms` }}>{d.getDate()}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </section>
      <p className={`${P}sr`} aria-live="polite">{live}</p>
    </div>
  );
}
