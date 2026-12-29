// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import "./EtymologyVersions.css";
import "../../tokens.css";

const p = "maito-etymology-versions-";

export const DEFAULT_HISTORIES: Record<"document" | "brand", string[]> = {
  document: ["ideas", "client ideas", "proposal v3", "final proposal"],
  brand: ["luma labs", "illumina", "lumina", "lumen"],
};

type Letter = { id: number; ch: string; delay: number; fresh: boolean };
type View = { idx: number; word: string; letters: Letter[] };

const STIFF = 220, DAMP = 24, STAGGER = 35, BAND = 0.25;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const isReduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/* past a limit the knob keeps following, with a pull that fades out */
const band = (x: number) => (BAND * x) / (x + BAND);

/* letters that survive a change of word */
function lcsPairs(a: string, b: string) {
  const n = a.length, m = b.length, T = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = a[i] === b[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const out: [number, number][] = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { out.push([i, j]); i++; j++; }
    else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++;
  }
  return out;
}

const firstView = (names: string[]): View => {
  const idx = names.length - 1, word = names[idx];
  return { idx, word, letters: [...word].map((ch, id) => ({ id, ch, delay: 0, fresh: false })) };
};

export type EtymologyVersionsProps = {
  /** Which simulated history to show. */
  history?: "document" | "brand";
  /** Raise by one to step to an older version. */
  older?: number;
  /** Raise by one to step to a newer version. */
  newer?: number;
  className?: string;
  /** Names from oldest to newest; replaces the simulated history. */
  versions?: string[];
};

export function EtymologyVersions({ history = "document", older = 0, newer = 0, className, versions }: EtymologyVersionsProps) {
  const names = versions?.length ? versions : DEFAULT_HISTORIES[history] ?? DEFAULT_HISTORIES.document;
  const namesKey = names.join("\u0000");
  const last = names.length - 1;
  const [view, setView] = useState<View>(() => firstView(names));

  const rootRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const carrierRef = useRef<HTMLSpanElement>(null);
  const viewRef = useRef(view);
  const namesRef = useRef(names);
  const nextId = useRef(view.letters.length);
  const seen = useRef<Map<string, { left: number; ch: string }> | null>(null);
  /* knob position as a fraction of its travel: f, velocity v (per second), resting target */
  const m = useRef({ f: 1, v: 0, target: 1, raf: 0, t: 0 });
  const drag = useRef<{ x0: number; f0: number; travel: number; moved: boolean; lastF: number; lastT: number; onTrack: boolean; left: number } | null>(null);

  const place = () => { if (carrierRef.current) carrierRef.current.style.transform = `translateX(${m.current.f * 100}%)`; };

  /* the word follows the knob: whichever version it is nearest to is the one shown */
  const sync = () => {
    const list = namesRef.current, idx = clamp(Math.round(m.current.f * (list.length - 1)), 0, list.length - 1);
    const word = list[idx], cur = viewRef.current;
    if (word === cur.word && idx === cur.idx) return;
    const keep = new Map(lcsPairs(cur.word, word).map(([i, j]) => [j, i]));
    let added = 0;
    const letters = [...word].map((ch, j): Letter => (keep.has(j) ? cur.letters[keep.get(j)!] : { id: nextId.current++, ch, delay: added++ * STAGGER, fresh: true }));
    viewRef.current = { idx, word, letters };
    setView(viewRef.current);
  };

  const tick = (now: number) => {
    const s = m.current, dt = Math.min(0.032, (now - s.t) / 1000);
    s.t = now;
    s.v += (-STIFF * (s.f - s.target) - DAMP * s.v) * dt;
    s.f += s.v * dt;
    const done = Math.abs(s.f - s.target) < 0.0005 && Math.abs(s.v) < 0.005;
    if (done) { s.f = s.target; s.v = 0; }
    place(); sync();
    if (done) { s.raf = 0; rootRef.current?.removeAttribute("data-moving"); }
    else s.raf = requestAnimationFrame(tick);
  };
  const run = () => {
    const s = m.current;
    if (isReduced()) { s.f = s.target; s.v = 0; place(); sync(); return; }
    rootRef.current?.setAttribute("data-moving", "");
    if (!s.raf) { s.t = performance.now(); s.raf = requestAnimationFrame(tick); }
  };
  const targetIdx = () => Math.round(m.current.target * (namesRef.current.length - 1));
  /* stepping winds up first: a small push the other way before the spring takes over */
  const go = (i: number, windUp: boolean) => {
    const n = namesRef.current.length - 1, to = clamp(i, 0, n), from = targetIdx();
    m.current.target = n ? to / n : 0;
    if (windUp && to !== from) m.current.v -= Math.sign(to - from) * 0.35;
    run();
  };

  useEffect(() => {
    namesRef.current = names;
    m.current.target = 1;
    if (m.current.f === 1) sync(); else run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history, namesKey]);
  useEffect(() => () => cancelAnimationFrame(m.current.raf), []);
  const seenOld = useRef(older), seenNew = useRef(newer);
  useEffect(() => { if (older > seenOld.current) go(targetIdx() - 1, true); seenOld.current = older; }, [older]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (newer > seenNew.current) go(targetIdx() + 1, true); seenNew.current = newer; }, [newer]); // eslint-disable-line react-hooks/exhaustive-deps

  /* shared letters slide from where they are right now; letters that left drop out as ghosts */
  useLayoutEffect(() => {
    const word = wordRef.current, ghosts = ghostRef.current;
    if (!word || !ghosts) return;
    const before = seen.current, after = new Map<string, { left: number; ch: string }>(), reduce = isReduced();
    const movers: HTMLElement[] = [];
    word.querySelectorAll<HTMLElement>(`.${p}letter`).forEach((el) => {
      const id = el.dataset.id!, left = el.offsetLeft, old = before?.get(id);
      after.set(id, { left, ch: el.textContent ?? "" });
      if (!old || reduce) return;
      const dx = old.left + new DOMMatrixReadOnly(getComputedStyle(el).transform).m41 - left;
      if (Math.abs(dx) < 0.5) return;
      el.style.transition = "none";
      el.style.transform = `translateX(${dx}px)`;
      movers.push(el);
    });
    if (before && !reduce) before.forEach((old, id) => {
      if (after.has(id)) return;
      const g = document.createElement("span");
      g.className = `${p}ghost`;
      g.textContent = old.ch;
      g.style.left = `${old.left}px`;
      g.addEventListener("animationend", () => g.remove());
      ghosts.appendChild(g);
    });
    if (movers.length) {
      void word.offsetWidth;
      movers.forEach((el) => { el.style.transition = ""; el.style.transform = ""; });
    }
    seen.current = after;
  }, [view.letters]);

  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const carrier = carrierRef.current;
    if (!carrier || (e.pointerType === "mouse" && e.button !== 0)) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    cancelAnimationFrame(m.current.raf); m.current.raf = 0; m.current.v = 0;
    const box = (carrier.parentElement as HTMLElement).getBoundingClientRect();
    drag.current = {
      x0: e.clientX, f0: m.current.f, travel: Math.max(1, carrier.offsetWidth), moved: false, lastF: m.current.f, lastT: e.timeStamp,
      onTrack: Math.abs(e.clientY - (carrier.getBoundingClientRect().top + carrier.offsetHeight / 2)) <= 24, left: box.left + (box.width - carrier.offsetWidth) / 2,
    };
    e.currentTarget.setAttribute("data-drag", "");
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x0;
    if (!d.moved && Math.abs(dx) < 4) return;
    d.moved = true;
    const raw = d.f0 + dx / d.travel, s = m.current;
    s.f = raw < 0 ? -band(-raw) : raw > 1 ? 1 + band(raw - 1) : raw;
    const dt = Math.max(1, e.timeStamp - d.lastT) / 1000;
    s.v = s.v * 0.4 + ((s.f - d.lastF) / dt) * 0.6;
    d.lastF = s.f; d.lastT = e.timeStamp;
    place(); sync();
  };
  const onUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    e.currentTarget.removeAttribute("data-drag");
    const n = namesRef.current.length - 1, s = m.current;
    /* the page took the finger to scroll: settle where it already was */
    if (e.type === "pointercancel" && !d.moved) { s.v = 0; go(targetIdx(), false); return; }
    if (!d.moved) { s.v = 0; go(d.onTrack ? Math.round(((e.clientX - d.left) / d.travel) * n) : targetIdx(), false); return; }
    if (e.timeStamp - d.lastT > 80) s.v = 0;
    s.v = clamp(s.v, -6, 6);
    go(Math.round(clamp(s.f + s.v * 0.12, 0, 1) * n), false);
  };
  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const i = targetIdx();
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") go(i - 1, true);
    else if (e.key === "ArrowRight" || e.key === "ArrowUp") go(i + 1, true);
    else if (e.key === "Home") go(0, true);
    else if (e.key === "End") go(namesRef.current.length - 1, true);
    else return;
    e.preventDefault();
  };

  return (
    <div
      ref={rootRef}
      className={`${p}root${className ? ` ${className}` : ""}`}
      role="slider"
      tabIndex={0}
      aria-label="Name version"
      aria-orientation="horizontal"
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={view.idx}
      aria-valuetext={`${view.word}, version ${view.idx + 1} of ${last + 1}`}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onKeyDown={onKey}
    >
      <span ref={wordRef} className={`${p}word`} aria-hidden="true">
        {view.letters.map((L) => (
          <span key={L.id} data-id={L.id} className={`${p}letter`}>
            <span className={L.fresh ? `${p}glyph ${p}rise` : `${p}glyph`} style={L.fresh ? { animationDelay: `${L.delay}ms` } : undefined}>
              {L.ch === " " ? " " : L.ch}
            </span>
          </span>
        ))}
        <span ref={ghostRef} className={`${p}ghosts`} />
      </span>
      <span className={`${p}track`} aria-hidden="true">
        <span className={`${p}stops`}>
          {names.map((n) => <span key={n} className={`${p}stop`} />)}
        </span>
        <span ref={carrierRef} className={`${p}carrier`} style={{ transform: "translateX(100%)" }}>
          <span className={`${p}knob`}><span className={`${p}aurora`} /></span>
        </span>
      </span>
      <span className={`${p}sr`} aria-live="polite">{view.word}</span>
    </div>
  );
}
