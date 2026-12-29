// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./OnionTrail.css";
import "../../tokens.css";

const SLOTS = 5;
const SHRINK = 0.8;
const CARD_W = 150;
const CARD_H = 100;
const GAP = 16;
/* width of the whole trail at scale 1: five shrinking cards and four gaps */
const TRAIL_W = CARD_W * (1 + 0.8 + 0.64 + 0.512 + 0.4096) + GAP * (SLOTS - 1);
const FADE = [1, 0.9, 0.7, 0.5, 0.34];

type Slot = { x: number; y: number; sc: number; o: number };
const tf = (s: Slot) => `translate(${s.x.toFixed(2)}px,${s.y.toFixed(2)}px) scale(${s.sc.toFixed(4)})`;

export interface OnionTrailProps {
  /** Increment to save a new version. */
  edit?: number;
  /** Increment to restore the previous version. */
  undo?: number;
}

export function OnionTrail({ edit = 0, undo = 0 }: OnionTrailProps) {
  const [last, setLast] = useState(14);
  const [W, setW] = useState(480);
  const [live, setLive] = useState(false);
  const [focus, setFocus] = useState(0);
  const [enter, setEnter] = useState<null | { n: number; from: string }>(null);
  const [landed, setLanded] = useState<null | { n: number; wind: boolean }>(null);
  const [said, setSaid] = useState("");
  const [aim, setAim] = useState<number | null>(null);
  const down = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const optRefs = useRef(new Map<number, HTMLDivElement>());
  const focusN = useRef<number | null>(null);

  const s = Math.min(1, Math.max(0.3, (W - 16) / TRAIL_W));
  const w0 = CARD_W * s, h0 = CARD_H * s;
  const slotOf = (i: number): Slot => {
    let right = (W + TRAIL_W * s) / 2, sc = 1;
    for (let j = 0; j < i; j++) { right -= w0 * sc + GAP * s; sc *= SHRINK; }
    /* the card scales around its centre, so shift it to keep its right edge on the trail */
    return { x: right - w0 * sc - (w0 - w0 * sc) / 2, y: 32, sc, o: FADE[i] ?? 0 };
  };
  const count = Math.min(SLOTS, last);
  const rendered = Array.from({ length: Math.min(SLOTS + 1, last) }, (_, i) => last - i);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    /* transitions switch on after the first measured layout, so nothing slides in on load */
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setLive(true)));
    return () => { ro.disconnect(); cancelAnimationFrame(id); };
  }, []);

  /* entering version: paint at its start transform, then let it transition to its slot */
  useEffect(() => {
    if (!enter) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setEnter(null)));
    return () => cancelAnimationFrame(id);
  }, [enter]);

  useEffect(() => {
    const n = focusN.current;
    if (n != null) { focusN.current = null; optRefs.current.get(n)?.focus({ preventScroll: true }); }
  });

  const commit = (from: string, wind: boolean, message: string, focusIt: boolean) => {
    const n = last + 1;
    setLast(n);
    setEnter({ n, from });
    setLanded({ n, wind });
    setFocus(0);
    setSaid(message);
    if (focusIt) focusN.current = n;
  };
  const save = () => {
    const sl = slotOf(0);
    commit(tf({ ...sl, y: sl.y - 30, sc: 0.92 }), false, `Saved version ${last + 1}.`, false);
  };
  const restore = (n: number, focusIt = false) => {
    const i = last - n;
    if (i <= 0 || i >= SLOTS) return;
    commit(tf(slotOf(i)), true, `Restored version ${n}.`, focusIt);
  };

  const seen = useRef({ edit, undo });
  useEffect(() => {
    const p = seen.current;
    if (edit !== p.edit) save();
    else if (undo !== p.undo) restore(last - 1);
    seen.current = { edit, undo };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edit, undo]);

  /* the small cards are not targets of their own: the finger picks the closest one */
  const nearest = (clientX: number) => {
    const x = clientX - (stageRef.current?.getBoundingClientRect().left ?? 0);
    let best = 0, d = Infinity;
    for (let i = 0; i < count; i++) {
      const gap = Math.abs(x - (slotOf(i).x + w0 / 2));
      if (gap < d) { d = gap; best = i; }
    }
    return best;
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || e.button !== 0) return;
    down.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setAim(nearest(e.clientX));
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (down.current === e.pointerId) setAim(nearest(e.clientX));
  };
  const onCancel = () => { down.current = null; setAim(null); };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    if (down.current !== e.pointerId) return;
    onCancel();
    /* letting go well above or below the trail cancels */
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientY < r.top - 40 || e.clientY > r.bottom + 40) return;
    restore(last - nearest(e.clientX), true);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const max = count - 1;
    let f = focus;
    if (e.key === "ArrowLeft") f = Math.min(max, f + 1);
    else if (e.key === "ArrowRight") f = Math.max(0, f - 1);
    else if (e.key === "Home") f = max;
    else if (e.key === "End") f = 0;
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); restore(last - focus, true); return; }
    else return;
    e.preventDefault();
    setFocus(f);
    optRefs.current.get(last - f)?.focus({ preventScroll: true });
  };

  const p = "maito-onion-trail-";

  return (
    <div className={`${p}root${live ? ` ${p}live` : ""}`}>
      <div
        ref={stageRef}
        className={`${p}stage`}
        role="listbox"
        aria-orientation="horizontal"
        aria-label="Version history"
        style={{ height: h0 + 56 }}
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
      >
        {aim != null && (
          <span className={`${p}aim`} style={{ left: Math.min(W - 24, Math.max(24, slotOf(aim).x + w0 / 2)) }} aria-hidden="true">
            v{last - aim}
          </span>
        )}
        {rendered.map((n, i) => {
          const gone = i >= SLOTS;
          const sl = slotOf(Math.min(i, SLOTS - 1));
          const entering = enter?.n === n;
          const wind = i === 0 && landed?.n === n && landed.wind;
          const transform = entering ? enter.from : gone ? tf({ ...sl, x: sl.x - w0 * 0.5, sc: sl.sc * SHRINK }) : tf(sl);
          const aimed = aim === i && !gone;
          const opacity = aimed ? 1 : entering ? (wind ? slotOf(1).o : 0) : gone ? 0 : sl.o;
          return (
            <div
              key={n}
              ref={(el) => { if (el) optRefs.current.set(n, el); else optRefs.current.delete(n); }}
              role="option"
              aria-selected={i === 0}
              aria-label={i === 0 ? `Version ${n}, current` : `Version ${n}`}
              tabIndex={gone ? -1 : i === focus ? 0 : -1}
              className={`${p}ver${i === 0 ? ` ${p}current` : ""}${gone ? ` ${p}gone` : ""}${entering ? ` ${p}still` : ""}${aimed ? ` ${p}aimed` : ""}`}
              style={{
                width: w0,
                height: h0,
                fontSize: 26 * s,
                transform,
                opacity,
                zIndex: SLOTS - i,
                /* the restored card waits out its wind-up; the ghosts shift one after another */
                transitionDelay: `${i === 0 ? (wind ? 100 : 0) : i * 35}ms`,
              }}
              /* pointers are handled by the stage; this is for assistive tech */
              onClick={(e) => { if (e.detail === 0) restore(n, true); }}
              onFocus={() => { if (!gone) setFocus(i); }}
            >
              <span className={`${p}card${wind ? ` ${p}wind` : ""}`}>
                {i === 0 && landed?.n === n && <span className={`${p}wash`} aria-hidden="true" />}
                <span className={`${p}label`}>
                  <span className={`${p}v`}>v</span>
                  {n}
                </span>
                <span className={`${p}mark`} aria-hidden="true" />
              </span>
            </div>
          );
        })}
      </div>
      <p className={`${p}sr`} aria-live="polite">{said}</p>
    </div>
  );
}
