// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import "./BacktrackBoard.css";
import "../../tokens.css";

const s = {
  root: "maito-backtrack-board",
  track: "maito-backtrack-board-track",
  stop: "maito-backtrack-board-stop",
  dot: "maito-backtrack-board-dot",
  pawn: "maito-backtrack-board-pawn",
  body: "maito-backtrack-board-body",
  knob: "maito-backtrack-board-knob",
  ring: "maito-backtrack-board-ring",
  sr: "maito-backtrack-board-sr",
};

export type BacktrackStep = {
  /** Stable id. */
  id: string;
  /** What the step did, in a few words. Read by screen readers. */
  label: string;
};

export type BacktrackBoardProps = {
  /** History, oldest first. */
  steps?: BacktrackStep[];
  /** Steps applied: 0 is the start, steps.length is the newest step. */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Listen for Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z and Ctrl/Cmd+Y on the window. */
  shortcuts?: boolean;
  className?: string;
  style?: CSSProperties;
};

export const DEMO_STEPS: BacktrackStep[] = [
  { id: "d1", label: "Cropped to 4:5" },
  { id: "d2", label: "Warmed the tones" },
  { id: "d3", label: "Painted the sky" },
  { id: "d4", label: "Saved" },
  { id: "d5", label: "Added the title" },
  { id: "d6", label: "Moved the title" },
  { id: "d7", label: "Deleted 3 layers" },
  { id: "d8", label: "Added a badge" },
  { id: "d9", label: "Cut the logo" },
];

const ANT_MS = 90;
const LAND_MS = 320;
const BACK = 0.08;
const SPRING_K = 320;
const SPRING_C = 24;
const hopMs = (hops: number) => (hops <= 1 ? 300 : Math.max(70, Math.min(120, 560 / hops)));
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const band = (over: number) => 0.5 * (1 - 1 / (1 + over));

export function BacktrackBoard({
  steps = DEMO_STEPS,
  index,
  defaultIndex = 7,
  onIndexChange,
  shortcuts = true,
  className,
  style,
}: BacktrackBoardProps) {
  const n = steps.length;
  const [own, setOwn] = useState(defaultIndex);
  const [said, setSaid] = useState("");
  const [preview, setPreview] = useState<number | null>(null);
  const at = Math.max(0, Math.min(index ?? own, n));
  const [trail, setTrail] = useState({ at, from: at });
  if (trail.at !== at) setTrail({ at, from: trail.at });
  const from = trail.at !== at ? trail.at : trail.from;
  const shown = preview ?? at;
  const per = hopMs(Math.abs(at - from));

  const pawnRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const slotRef = useRef(at);
  const rafRef = useRef(0);
  const skipHop = useRef(false);
  const press = useRef<{ id: number; x: number } | null>(null);
  const drag = useRef<{ id: number; x: number; from: number; pitch: number; slot: number; v: number; t: number } | null>(null);
  const latest = useRef({ at, n, steps, onIndexChange });
  latest.current = { at, n, steps, onIndexChange };

  const set = (slot: number, lift: number, sy: number) => {
    slotRef.current = slot;
    if (pawnRef.current) pawnRef.current.style.transform = `translate(${slot * 100}%, ${lift}px)`;
    if (bodyRef.current) bodyRef.current.style.transform = `scale(${1 + (1 - sy) * 0.6}, ${sy})`;
  };

  const pulse = () => {
    if (reduced()) return;
    ringRef.current?.animate(
      [{ transform: "scale(.7)", opacity: 0.6 }, { transform: "scale(1.9)", opacity: 0 }],
      { duration: 520, easing: "cubic-bezier(.22,1,.36,1)" },
    );
  };

  /** Crouch back, jump stop by stop, land with a squash that rings out. Starts from wherever the pawn is. */
  const hopTo = (to: number) => {
    cancelAnimationFrame(rafRef.current);
    const start = slotRef.current;
    const d = to - start;
    if (reduced() || Math.abs(d) < 0.001) { set(to, 0, 1); return; }
    const dir = Math.sign(d);
    const hops = Math.max(1, Math.round(Math.abs(d)));
    const fly = hops * hopMs(hops);
    const arc = hops === 1 ? 14 : 8;
    const off = start - dir * BACK;
    let landed = false;
    const t0 = performance.now();
    set(start, 0, 1);
    const frame = (now: number) => {
      const e = now - t0;
      if (e < ANT_MS) {
        const p = Math.sin((e / ANT_MS) * Math.PI * 0.5);
        set(start - dir * BACK * p, 0, 1 - 0.16 * p);
      } else if (e < ANT_MS + fly) {
        const t = ((e - ANT_MS) / fly) * hops;
        const h = Math.min(hops - 1, Math.floor(t));
        const u = t - h;
        const crouch = h === 0 ? 0.16 * Math.max(0, 1 - u * 4) : 0;
        set(off + ((to - off) / hops) * (h + u), -arc * Math.sin(Math.PI * u), 1 + 0.1 * Math.sin(Math.PI * u) - crouch);
      } else {
        if (!landed) { landed = true; pulse(); }
        const p = Math.min(1, (e - ANT_MS - fly) / LAND_MS);
        if (p >= 1) { set(to, 0, 1); return; }
        set(to, 0, 1 - 0.16 * Math.exp(-4 * p) * Math.sin(3 * Math.PI * p));
      }
      rafRef.current = requestAnimationFrame(frame);
    };
    rafRef.current = requestAnimationFrame(frame);
  };

  /** Settle on a stop keeping the release velocity (stops per second). */
  const springTo = (to: number, v0: number) => {
    cancelAnimationFrame(rafRef.current);
    if (reduced()) { set(to, 0, 1); return; }
    let x = slotRef.current, v = v0, last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(32, now - last) / 1000;
      last = now;
      v += (-SPRING_K * (x - to) - SPRING_C * v) * dt;
      x += v * dt;
      if (Math.abs(x - to) < 0.003 && Math.abs(v) < 0.05) { set(to, 0, 1); pulse(); return; }
      set(x, 0, 1);
      rafRef.current = requestAnimationFrame(frame);
    };
    rafRef.current = requestAnimationFrame(frame);
  };

  const travel = (to: number) => {
    const { at: now, n: count, steps: list, onIndexChange: emit } = latest.current;
    const k = Math.max(0, Math.min(count, to));
    if (k === now) return false;
    setOwn(k);
    setSaid(`${k < now ? "Undone" : "Redone"} to ${k === 0 ? "the start" : `step ${k}: ${list[k - 1].label}`}`);
    latest.current.at = k;
    emit?.(k);
    return true;
  };

  useLayoutEffect(() => {
    if (skipHop.current) { skipHop.current = false; return; }
    hopTo(at);
  }, [at]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  useEffect(() => {
    if (!shortcuts) return;
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.defaultPrevented) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const key = e.key.toLowerCase();
      if (key === "z") { e.preventDefault(); travel(latest.current.at + (e.shiftKey ? 1 : -1)); }
      else if (key === "y") { e.preventDefault(); travel(latest.current.at + 1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcuts]);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const to =
      e.key === "ArrowRight" || e.key === "ArrowUp" ? at + 1
      : e.key === "ArrowLeft" || e.key === "ArrowDown" ? at - 1
      : e.key === "PageUp" ? at + 3
      : e.key === "PageDown" ? at - 3
      : e.key === "Home" ? 0
      : e.key === "End" ? n
      : null;
    if (to === null) return;
    e.preventDefault();
    travel(to);
  };

  /* the whole pill is the handle: slide anywhere to scrub, tap a stop to jump */
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    press.current = { id: e.pointerId, x: e.clientX };
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    let d = drag.current;
    if (!d) {
      const g = press.current;
      if (!g || g.id !== e.pointerId || Math.abs(e.clientX - g.x) < 6 || !pawnRef.current) return;
      cancelAnimationFrame(rafRef.current);
      e.currentTarget.setPointerCapture(e.pointerId);
      const pitch = pawnRef.current.getBoundingClientRect().width || 1;
      d = drag.current = { id: e.pointerId, x: e.clientX, from: slotRef.current, pitch, slot: slotRef.current, v: 0, t: e.timeStamp };
      pawnRef.current.dataset.drag = "";
      set(slotRef.current, 0, 1);
      return;
    }
    if (d.id !== e.pointerId) return;
    const raw = d.from + (e.clientX - d.x) / d.pitch;
    const slot = raw < 0 ? -band(-raw) : raw > n ? n + band(raw - n) : raw;
    const dt = e.timeStamp - d.t;
    if (dt > 0) d.v = 0.6 * (((slot - d.slot) / dt) * 1000) + 0.4 * d.v;
    d.slot = slot;
    d.t = e.timeStamp;
    set(slot, 0, 1);
    setPreview(Math.max(0, Math.min(n, Math.round(slot))));
  };
  const onUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const g = press.current;
    press.current = null;
    if (!d) {
      if (e.type !== "pointerup" || !g || !pawnRef.current) return;
      const pawn = pawnRef.current.parentElement!.getBoundingClientRect();
      const pitch = pawnRef.current.getBoundingClientRect().width || 1;
      travel(Math.max(0, Math.min(n, Math.floor((e.clientX - pawn.left - 6) / pitch))));
      return;
    }
    if (d.id !== e.pointerId) return;
    drag.current = null;
    if (pawnRef.current) delete pawnRef.current.dataset.drag;
    const v = e.timeStamp - d.t > 80 ? 0 : Math.max(-30, Math.min(30, d.v));
    const to = Math.max(0, Math.min(n, Math.round(d.slot + v * 0.12)));
    setPreview(null);
    springTo(to, v);
    if (to !== latest.current.at) { skipHop.current = true; travel(to); }
  };

  const stops: number[] = [];
  for (let k = 0; k <= n; k++) stops.push(k);
  const text = at === 0 ? "Start" : `Step ${at}: ${steps[at - 1].label}`;

  return (
    <div
      className={[s.root, className].filter(Boolean).join(" ")}
      style={{ ...style, "--bkb-count": n + 1 } as CSSProperties}
    >
      <div
        className={s.track}
        role="slider"
        tabIndex={0}
        aria-label="Change history"
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={n}
        aria-valuenow={at}
        aria-valuetext={text}
        onKeyDown={onKeyDown}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {stops.map((k) => (
          <div
            key={k === 0 ? "start" : steps[k - 1].id}
            className={s.stop}
            aria-hidden="true"
            data-done={k <= shown ? "" : undefined}
          >
            <span
              className={s.dot}
              style={{ transitionDelay: preview === null ? `${Math.round(ANT_MS + Math.abs(k - from) * per)}ms` : "0ms" }}
            />
          </div>
        ))}
        <div ref={pawnRef} className={s.pawn} aria-hidden="true" style={{ transform: `translate(${at * 100}%, 0px)` }}>
          <span ref={ringRef} className={s.ring} />
          <div
            ref={bodyRef}
            className={s.body}
          >
            <span className={s.knob} />
          </div>
        </div>
      </div>
      <span className={s.sr} aria-live="polite">{said}</span>
    </div>
  );
}

export default BacktrackBoard;
