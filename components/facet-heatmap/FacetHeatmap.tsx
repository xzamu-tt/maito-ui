// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./FacetHeatmap.css";
import "../../tokens.css";

const P = "maito-facet-heatmap-";
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_END = [31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334, 365];
/* the simulated data ends on Monday, Dec 7: day 341 of a 365-day year */
const LAST_DOY = 341;
const REST = { x: -6, y: 3 };

type Day = { label: string; value: number | null };

const level = (v: number) => (v === 0 ? 0 : v < 5 ? 1 : v < 10 ? 2 : v < 16 ? 3 : 4);
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function label(back: number, weekday: number) {
  let doy = LAST_DOY - back;
  if (doy <= 0) doy += 365;
  const m = MONTH_END.findIndex((end) => doy <= end);
  return `${WEEKDAYS[weekday]}, ${MONTHS[m]} ${doy - (m ? MONTH_END[m - 1] : 0)}`;
}

/* one value per day, Monday first, from a fixed seed */
function generate(weeks: number): Day[] {
  let s = 20261207;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const last = (weeks - 1) * 7;
  const days: Day[] = [];
  for (let i = 0; i < weeks * 7; i++) {
    if (i > last) { days.push({ label: "", value: null }); continue; }
    const weekend = i % 7 >= 5;
    const r = rnd();
    let value = weekend ? (r < 0.6 ? 0 : Math.round(r * 6)) : r < 0.1 ? 0 : Math.round(2 + r * 14);
    if (!weekend && rnd() < 0.08) value = 16 + Math.round(rnd() * 8);
    days.push({ label: label(last - i, i % 7), value });
  }
  return days;
}

export type FacetHeatmapProps = {
  /** Number of weeks, one column each. */
  weeks?: number;
  /** Tilt the wall toward the pointer. */
  tilt?: boolean;
  className?: string;
};

export function FacetHeatmap({ weeks = 12, tilt = true, className }: FacetHeatmapProps) {
  const w = Math.max(1, Math.min(52, Math.round(weeks)));
  const days = useMemo(() => generate(w), [w]);
  const total = useMemo(() => days.reduce((a, d) => a + (d.value ?? 0), 0), [days]);
  const lastIdx = (w - 1) * 7;

  const [active, setActive] = useState(-1);
  const [focusIdx, setFocusIdx] = useState(lastIdx);
  const [enter, setEnter] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const cells = useRef<(HTMLDivElement | null)[]>([]);
  const tipOpen = useRef(false);
  const lastDay = useRef<Day | null>(null);
  const finger = useRef<{ x: number; y: number; scrub: boolean } | null>(null);
  const touched = useRef(false);
  const tiltState = useRef({ target: { ...REST }, cur: { ...REST }, raf: 0 });

  /* new range: the tiles flip in again */
  const first = useRef(true);
  useEffect(() => {
    setActive(-1);
    setFocusIdx(lastIdx);
    if (first.current) { first.current = false; return; }
    setEnter((n) => n + 1);
  }, [lastIdx]);

  useEffect(() => () => cancelAnimationFrame(tiltState.current.raf), []);

  /* eases the wall toward its target and stops once it is there */
  const runTilt = () => {
    const st = tiltState.current;
    const frame = () => {
      st.cur.x += (st.target.x - st.cur.x) * 0.08;
      st.cur.y += (st.target.y - st.cur.y) * 0.08;
      if (wallRef.current) wallRef.current.style.transform = `rotateX(${st.cur.y.toFixed(2)}deg) rotateY(${st.cur.x.toFixed(2)}deg)`;
      st.raf = Math.abs(st.target.x - st.cur.x) + Math.abs(st.target.y - st.cur.y) > 0.01 ? requestAnimationFrame(frame) : 0;
    };
    if (!st.raf) st.raf = requestAnimationFrame(frame);
  };

  useEffect(() => {
    if (!tilt) { tiltState.current.target = { ...REST }; runTilt(); }
  }, [tilt]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSceneMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!tilt || e.pointerType !== "mouse" || reduced()) return;
    const r = e.currentTarget.getBoundingClientRect();
    tiltState.current.target = {
      x: REST.x + ((e.clientX - r.left) / r.width - 0.5) * 12,
      y: REST.y - ((e.clientY - r.top) / r.height - 0.5) * 10,
    };
    runTilt();
  };
  const onSceneLeave = () => {
    tiltState.current.target = { ...REST };
    if (!reduced()) runTilt();
  };

  /* the tooltip glides between tiles, but appears in place */
  useIso(() => {
    const tip = tipRef.current, root = rootRef.current, c = cells.current[active];
    if (!tip || !root || !c || active < 0) { tipOpen.current = false; return; }
    const box = root.getBoundingClientRect(), r = c.getBoundingClientRect();
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    const x = Math.max(0, Math.min(box.width - tw, r.left - box.left + r.width / 2 - tw / 2));
    /* under a finger the pill sits above the whole wall, where the hand does not hide it */
    const y = touched.current && wallRef.current
      ? wallRef.current.getBoundingClientRect().top - box.top - th - 8
      : r.top - box.top - th - 12 < 0 ? r.bottom - box.top + 12 : r.top - box.top - th - 12;
    if (!tipOpen.current) tip.style.transition = "none";
    tip.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    if (!tipOpen.current) { void tip.offsetWidth; tip.style.transition = ""; }
    tipOpen.current = true;
  }, [active]);

  /* a finger picks the nearest tile: tap one, or slide sideways across the wall */
  const pick = (x: number, y: number) => {
    let best = -1, near = Infinity;
    cells.current.forEach((c, i) => {
      if (!c || !days[i] || days[i].value === null) return;
      const r = c.getBoundingClientRect(), d = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2);
      if (d < near) { near = d; best = i; }
    });
    if (best >= 0) { setActive(best); setFocusIdx(best); }
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    touched.current = e.pointerType !== "mouse";
    if (touched.current) finger.current = { x: e.clientX, y: e.clientY, scrub: false };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const f = finger.current;
    if (!f) return;
    const dx = Math.abs(e.clientX - f.x);
    if (dx > 6 && dx > Math.abs(e.clientY - f.y)) f.scrub = true;
    if (f.scrub) pick(e.clientX, e.clientY);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!finger.current) return;
    finger.current = null;
    pick(e.clientX, e.clientY);
  };

  useEffect(() => {
    if (active < 0) return;
    const outside = (e: Event) => { if (!rootRef.current?.contains(e.target as Node)) setActive(-1); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [active]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") { setActive(-1); return; }
    const jump: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 };
    if (!(e.key in jump)) return;
    e.preventDefault();
    const to = focusIdx + jump[e.key];
    if (!days[to] || days[to].value === null) return;
    setFocusIdx(to);
    cells.current[to]?.focus();
  };

  const act = active >= 0 ? days[active] : null;
  if (act) lastDay.current = act;
  const tipDay = act ?? lastDay.current;

  return (
    <div ref={rootRef} className={className ? `${P}root ${className}` : `${P}root`}>
      <div className={`${P}scene`} onPointerMove={onSceneMove} onPointerLeave={onSceneLeave}>
        <div ref={wallRef} className={`${P}wall`} role="grid" aria-label="Activity heatmap"
          style={{ transform: `rotateX(${REST.y}deg) rotateY(${REST.x}deg)` }}
          onKeyDown={onKey}
          onPointerLeave={(e) => { if (e.pointerType === "mouse") setActive(-1); }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={() => { finger.current = null; }}
          onMouseDown={(e) => { if (touched.current) e.preventDefault(); }}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setActive(-1); }}>
          {days.map((d, i) => {
            if (d.value === null) return <div key={`${enter}-${i}`} className={`${P}cell ${P}void`} aria-hidden="true" />;
            return (
              <div key={`${enter}-${i}`} ref={(el) => { cells.current[i] = el; }}
                className={`${P}cell ${P}enter${i === active ? ` ${P}active` : ""}`}
                data-n={level(d.value)} role="gridcell" tabIndex={i === focusIdx ? 0 : -1}
                aria-label={`${d.label}: ${d.value}`}
                style={{ "--i": Math.floor(i / 7) + (i % 7) } as CSSProperties}
                onPointerOver={(e) => { if (e.pointerType === "mouse") { touched.current = false; setActive(i); } }}
                onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) touched.current = false; setActive(i); setFocusIdx(i); }} />
            );
          })}
        </div>
      </div>
      <div ref={tipRef} className={`${P}tip${act ? ` ${P}show` : ""}`} aria-hidden="true">
        <div className={`${P}pill`}>
          <span key={active} className={`${P}val`}>{tipDay?.value}</span>
          <span className={`${P}date`}>{tipDay?.label}</span>
        </div>
      </div>
      <p className={`${P}sr`} aria-live="polite">{`${w} weeks, ${total} total`}</p>
    </div>
  );
}
