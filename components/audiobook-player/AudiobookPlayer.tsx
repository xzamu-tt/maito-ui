// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./AudiobookPlayer.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const s = {
  root: "maito-audiobook-player-root",
  sr: "maito-audiobook-player-sr",
  row: "maito-audiobook-player-row",
  chapter: "maito-audiobook-player-chapter",
  title: "maito-audiobook-player-title",
  time: "maito-audiobook-player-time",
  mark: "maito-audiobook-player-mark",
};

export type Chapter = {
  title: string;
  /** Length in seconds. */
  duration: number;
};

export type AudiobookPlayerProps = {
  chapters?: Chapter[];
  /** Selected chapter, from 0. */
  chapter?: number;
  ariaLabel?: string;
  className?: string;
};

export const CHAPTERS: Chapter[] = [
  { title: "Seed", duration: 612 },
  { title: "First Winter", duration: 1148 },
  { title: "The Trade", duration: 905 },
  { title: "Roots", duration: 1327 },
  { title: "Late Harvest", duration: 774 },
];

const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const mmss = (t: number) => {
  t = Math.round(t);
  return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
};

/* spring of the strip: a little under-damped, so it passes the target and settles */
const STIFF = 190, DAMP = 21;

export function AudiobookPlayer({
  chapters = CHAPTERS,
  chapter = 1,
  ariaLabel = "Chapters",
  className,
}: AudiobookPlayerProps) {
  const count = chapters.length;
  const [cap, setCap] = useState(() => clamp(chapter, 0, count - 1));
  const [notice, setNotice] = useState("");
  const [held, setHeld] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLOListElement>(null);
  const capRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const capNow = useRef(cap);
  capNow.current = cap;
  /* x = live offset of the row, v = px per second */
  const m = useRef({ x: 0, v: 0, target: 0, raf: 0, placed: false });
  const drag = useRef({ id: -1, on: false, startX: 0, baseX: 0, lastX: 0, lastT: 0, moved: false });

  const offsetOf = useCallback((i: number) => {
    const b = capRefs.current[i], root = rootRef.current;
    if (!b || !root) return 0;
    return -(b.offsetLeft + b.offsetWidth / 2 - root.clientWidth / 2);
  }, []);
  const paint = () => { if (rowRef.current) rowRef.current.style.transform = `translate3d(${m.current.x}px,0,0)`; };

  /* runs from the current position and speed, stops when it rests */
  const springTo = useCallback((i: number) => {
    const st = m.current;
    st.target = offsetOf(i);
    if (!st.placed || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(st.raf); st.raf = 0;
      st.x = st.target; st.v = 0; st.placed = true; paint();
      return;
    }
    if (st.raf) return;
    let last = 0;
    const tick = (now: number) => {
      const dt = Math.min(last ? (now - last) / 1000 : 1 / 60, 1 / 30);
      last = now;
      st.v += (STIFF * (st.target - st.x) - DAMP * st.v) * dt;
      st.x += st.v * dt;
      if (Math.abs(st.v) < 4 && Math.abs(st.target - st.x) < 0.3) {
        st.x = st.target; st.v = 0; st.raf = 0; paint();
        return;
      }
      paint();
      st.raf = requestAnimationFrame(tick);
    };
    st.raf = requestAnimationFrame(tick);
  }, [offsetOf]);

  const nearest = useCallback((x: number) => {
    let best = 0, d = Infinity;
    for (let i = 0; i < count; i++) {
      const di = Math.abs(offsetOf(i) - x);
      if (di < d) { d = di; best = i; }
    }
    return best;
  }, [count, offsetOf]);

  const select = useCallback((i: number) => {
    const next = clamp(i, 0, count - 1);
    if (next !== capNow.current) setNotice(`Chapter ${next + 1}: ${chapters[next].title}`);
    setCap(next);
    springTo(next);
  }, [count, chapters, springTo]);

  /* the prop drives the state */
  useEffect(() => { setCap(clamp(chapter, 0, count - 1)); }, [chapter, count]);

  useLayoutEffect(() => { if (!drag.current.on) springTo(cap); }, [cap, chapters, springTo]);
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const place = () => { if (!drag.current.on) { m.current.placed = false; springTo(capNow.current); } };
    const ro = new ResizeObserver(place);
    ro.observe(root);
    document.fonts?.ready.then(place);
    return () => { ro.disconnect(); cancelAnimationFrame(m.current.raf); m.current.raf = 0; };
  }, [springTo]);

  /* drag: 1:1 with the pointer, rubber band past the ends, speed kept on release */
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    drag.current = { id: e.pointerId, on: false, startX: e.clientX, baseX: m.current.x, lastX: e.clientX, lastT: e.timeStamp, moved: false };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current, st = m.current;
    if (d.id !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    if (!d.on) {
      if (Math.abs(dx) < 5) return;
      d.on = true; d.moved = true;
      d.startX = e.clientX; d.baseX = st.x;
      cancelAnimationFrame(st.raf); st.raf = 0;
      e.currentTarget.setPointerCapture(e.pointerId);
      setHeld(true);
      return;
    }
    const max = offsetOf(0), min = offsetOf(count - 1);
    let x = d.baseX + dx;
    if (x > max) x = max + (x - max) * 0.35;
    else if (x < min) x = min + (x - min) * 0.35;
    const dt = Math.max((e.timeStamp - d.lastT) / 1000, 0.001);
    st.v = 0.6 * ((e.clientX - d.lastX) / dt) + 0.4 * st.v;
    d.lastX = e.clientX; d.lastT = e.timeStamp;
    st.x = x; paint();
    const n = nearest(x);
    if (n !== capNow.current) setCap(n);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current, st = m.current;
    if (d.id !== e.pointerId) return;
    d.id = -1;
    if (!d.on) return;
    d.on = false;
    setHeld(false);
    if (e.timeStamp - d.lastT > 80) st.v = 0;
    st.v = clamp(st.v, -3000, 3000);
    select(nearest(st.x + st.v * 0.18));
  };
  const onClickCapture = (e: { preventDefault(): void; stopPropagation(): void }) => {
    if (!drag.current.moved) return;
    drag.current.moved = false;
    e.preventDefault(); e.stopPropagation();
  };

  const onRowKey = (e: KeyboardEvent<HTMLOListElement>) => {
    const to = ({ ArrowRight: cap + 1, ArrowLeft: cap - 1, Home: 0, End: count - 1 } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const i = clamp(to, 0, count - 1);
    capRefs.current[i]?.focus({ preventScroll: true });
    select(i);
  };

  return (
    <div
      ref={rootRef}
      className={[s.root, className].filter(Boolean).join(" ")}
      data-held={held}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onClickCapture={onClickCapture}
      onScroll={e => { e.currentTarget.scrollLeft = 0; }}
    >
      <ol ref={rowRef} className={s.row} aria-label={ariaLabel} onKeyDown={onRowKey}>
        {chapters.map((c, i) => (
          <li key={c.title + i}>
            <button
              ref={el => { capRefs.current[i] = el; }}
              type="button"
              className={s.chapter}
              aria-current={i === cap}
              tabIndex={i === cap ? 0 : -1}
              onClick={() => select(i)}
            >
              <span className={s.title}>{c.title}</span>
              <span className={s.time}>{mmss(c.duration)}</span>
              <span className={s.mark} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
      <p className={s.sr} aria-live="polite">{notice}</p>
    </div>
  );
}

export default AudiobookPlayer;
