// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./ListenTile.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const c = (n: string) => "maito-listen-tile-" + n;

export type ListenTileProps = {
  /** Seconds moved by the arrow keys. */
  step?: number;
  className?: string;
};

const DUR = 30;
const BARS = 36;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const fmt = (s: number) => {
  const n = Math.floor(s);
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
};

/* seeded bar heights: the same on the server and in the browser */
const PEAKS = (() => {
  let seed = 11;
  const r = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Array.from({ length: BARS }, (_, i) => {
    const swell = 0.5 + 0.5 * Math.sin(i * 0.42 - 1.1);
    return (0.22 + 0.78 * clamp(swell * 0.65 + r() * 0.45, 0, 1)).toFixed(3);
  });
})();

export function ListenTile({ step = 5, className }: ListenTileProps) {
  const stepSec = Math.max(1, step);
  const [pos, setPos] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [status, setStatus] = useState("");
  const clock = useRef({ t0: 0, p0: 0 });
  const drag = useRef<{ x: number; y: number; touch: boolean; on: boolean } | null>(null);
  const [scrub, setScrub] = useState(false);

  const now = () => Math.min(DUR, clock.current.p0 + (performance.now() - clock.current.t0) / 1000);

  /* simulated playback: time runs on, no audio. The loop stops on pause and at the end. */
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const p = now();
      if (p >= DUR) {
        setPos(0);
        setPlaying(false);
        setStatus("Finished");
        return;
      }
      setPos(prev => (Math.floor(prev * 4) === Math.floor(p * 4) ? prev : p));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const pause = () => {
    if (!playing) return;
    setPos(now());
    setPlaying(false);
    setStatus("Paused");
  };
  const toggle = () => {
    if (playing) return pause();
    const p = pos >= DUR - 0.05 ? 0 : pos;
    setPos(p);
    clock.current = { t0: performance.now(), p0: p };
    setPlaying(true);
    setStatus("Playing");
  };
  const seek = (t: number) => {
    const v = clamp(t, 0, DUR);
    setPos(v);
    if (playing) clock.current = { t0: performance.now(), p0: v };
  };
  const at = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return (clamp(e.clientX - r.left, 0, r.width) / (r.width || 1)) * DUR;
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: pos + stepSec, ArrowUp: pos + stepSec, ArrowLeft: pos - stepSec, ArrowDown: pos - stepSec, Home: 0, End: DUR };
    if (e.key in keys) { e.preventDefault(); seek(keys[e.key]); }
    else if (e.key === " ") { e.preventDefault(); toggle(); }
  };

  const idx = Math.floor((pos / DUR) * BARS);
  const sec = Math.floor(pos);

  return (
    <div
      className={[c("root"), playing && c("on"), className].filter(Boolean).join(" ")}
      onKeyDown={e => { if (e.key === "Escape") pause(); }}
    >
      <button type="button" className={c("play")} aria-pressed={playing} aria-label="Play sound" onClick={toggle}>
        <svg className={c("i-play")} viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2.8v10.4a.8.8 0 0 0 1.2.7l8-5.2a.8.8 0 0 0 0-1.4l-8-5.2A.8.8 0 0 0 5 2.8z" /></svg>
        <svg className={c("i-pause")} viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="2.5" width="3.2" height="11" rx="1" /><rect x="9.3" y="2.5" width="3.2" height="11" rx="1" /></svg>
      </button>
      <div
        className={c("wave")}
        role="slider"
        tabIndex={0}
        aria-label="Position"
        aria-valuemin={0}
        aria-valuemax={DUR}
        aria-valuenow={sec}
        aria-valuetext={`${sec} of ${DUR} seconds`}
        onPointerDown={e => {
          const touch = e.pointerType === "touch";
          drag.current = { x: e.clientX, y: e.clientY, touch, on: !touch };
          if (touch) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          seek(at(e));
        }}
        onPointerMove={e => {
          const d = drag.current;
          if (!d) return;
          if (!d.on) {
            const dx = Math.abs(e.clientX - d.x);
            if (dx < 6 || dx < Math.abs(e.clientY - d.y)) return;
            d.on = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          if (d.touch) setScrub(true);
          seek(at(e));
        }}
        onPointerUp={e => {
          const d = drag.current;
          /* a tap seeks on release, so a swipe that scrolls the page never moves the time */
          if (d && !d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 10) seek(at(e));
          drag.current = null;
          setScrub(false);
        }}
        onPointerCancel={() => { drag.current = null; setScrub(false); }}
        onKeyDown={onKey}
      >
        {PEAKS.map((h, i) => (
          <i key={i} className={i < idx ? c("fill") : undefined} style={{ ["--h" as string]: h, ["--i" as string]: i }} />
        ))}
        {scrub && <span className={c("tip")} aria-hidden="true" style={{ left: `${(pos / DUR) * 100}%` }}>{fmt(pos)}</span>}
      </div>
      <span className={c("time")} aria-hidden="true">
        {fmt(pos > 0 ? pos : DUR).split("").map((ch, i) =>
          ch === ":" ? <span key={i}>:</span> : (
            <span key={i} className={c("digit")}>
              <span className={c("col")} style={{ ["--d" as string]: ch }}>
                {"0123456789".split("").map(n => <span key={n}>{n}</span>)}
              </span>
            </span>
          ),
        )}
      </span>
      <span className={c("sr")} aria-live="polite">{status}</span>
    </div>
  );
}
