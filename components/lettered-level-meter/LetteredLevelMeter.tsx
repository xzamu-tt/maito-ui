// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./LetteredLevelMeter.css";
import "../../tokens.css";

const s = {
  root: "maito-lettered-level-meter",
  rec: "maito-lettered-level-meter-rec",
  btn: "maito-lettered-level-meter-btn",
  word: "maito-lettered-level-meter-word",
  group: "maito-lettered-level-meter-group",
  letter: "maito-lettered-level-meter-letter",
  ghost: "maito-lettered-level-meter-ghost",
  well: "maito-lettered-level-meter-well",
  fill: "maito-lettered-level-meter-fill",
  sr: "maito-lettered-level-meter-sr",
};

/* Inter caps sit between 13.7% and 86.4% of a line-height:1 box */
const CAP_TOP = 0.137, CAP_H = 0.727;
const HOLD = 0.4; /* seconds a press must last to count as push-to-talk */
const ARM = 200; /* ms a finger rests before it records, so a scroll can pass over */
const STAGGER = 0.04, DIP = 0.11; /* settle: per-letter delay, then a short counter-move */
const K = 170, C = 14; /* settle spring: stiffness, damping (overshoots once) */

export type LetteredTake = { seconds: number; peaks: number[] };

export type LetteredLevelMeterProps = {
  word?: string;
  limit?: number;
  gain?: number;
  microphone?: boolean;
  onStop?: (take: LetteredTake) => void;
};

type Phase = "idle" | "rec" | "done";
type Syl = { t0: number; t1: number; amp: number; center: number; wide: number };
type Els = { well: HTMLSpanElement | null; fill: HTMLSpanElement | null };
type Mic = { ctx: AudioContext; an: AnalyserNode; buf: Uint8Array<ArrayBuffer>; stream: MediaStream };

const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const capY = (lvl: number) => (CAP_TOP + CAP_H * (1 - clamp(lvl))) * 100;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* a take of fake speech: phrases of syllables, some shouted, some hissed */
function script(seed: number, len: number): Syl[] {
  const r = rng(seed * 7919 + 17);
  const out: Syl[] = [];
  let t = 0.2;
  while (t < len) {
    const count = 3 + Math.floor(r() * 5);
    for (let k = 0; k < count && t < len; k++) {
      const d = 0.12 + r() * 0.18;
      const loud = r() < 0.1;
      const hiss = !loud && r() < 0.16;
      out.push({ t0: t, t1: t + d, amp: loud ? 0.98 + r() * 0.14 : 0.42 + r() * 0.4, center: hiss ? 0.78 + r() * 0.2 : 0.15 + r() * 0.5, wide: hiss ? 0.14 : 0.18 + r() * 0.14 });
      t += d + 0.03 + r() * 0.06;
    }
    t += 0.35 + r() * 0.6;
  }
  return out;
}

function simulate(syl: Syl[], t: number, n: number, gain: number, out: Float32Array) {
  let cur: Syl | undefined;
  for (const x of syl) { if (x.t0 > t) break; if (t < x.t1 + 0.05) cur = x; }
  const f = Math.floor(t * 30);
  for (let i = 0; i < n; i++) {
    const p = n > 1 ? i / (n - 1) : 0.5;
    const jit = Math.abs(Math.sin(f * 12.9898 + i * 78.233) * 43758.5453) % 1;
    let v = 0.025 + jit * 0.03;
    if (cur) {
      const x = clamp((t - cur.t0) / (cur.t1 - cur.t0));
      const env = Math.pow(Math.sin(Math.PI * x), 0.6) + (t > cur.t1 ? -0.4 : 0);
      const shape = 0.26 + 0.74 * Math.exp(-((p - cur.center) ** 2) / (2 * cur.wide * cur.wide));
      v = Math.max(v, cur.amp * clamp(env, 0, 1) * shape * (0.9 + jit * 0.16));
    }
    out[i] = v * gain;
  }
}

function listen(mic: Mic, n: number, gain: number, out: Float32Array) {
  mic.an.getByteFrequencyData(mic.buf);
  const bin = mic.ctx.sampleRate / 2 / mic.buf.length;
  for (let i = 0; i < n; i++) {
    const lo = Math.floor((80 * Math.pow(100, i / n)) / bin), hi = Math.max(lo + 1, Math.floor((80 * Math.pow(100, (i + 1) / n)) / bin));
    let sum = 0;
    for (let b = lo; b < hi && b < mic.buf.length; b++) sum += mic.buf[b];
    out[i] = Math.pow(sum / (hi - lo) / 255, 1.3) * 1.7 * gain;
  }
}

export function LetteredLevelMeter({ word = "VOICE NOTE", limit = 60, gain = 1, microphone = false, onStop }: LetteredLevelMeterProps) {
  const uid = useId();
  const chars = Array.from(word.toUpperCase().slice(0, 10));
  const groups = chars.join("").split(/\s+/).filter(Boolean).map(g => Array.from(g));
  const bands = groups.reduce((n, g) => n + g.length, 0);

  const [phase, setPhase] = useState<Phase>("idle");
  const [say, setSay] = useState("");

  const box = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLSpanElement>(null);
  const els = useRef<Els[]>([]);
  const live = useRef({ raf: 0, rec: false, t0: 0, last: 0, take: 0, warned: -9, syl: [] as Syl[], lvl: new Float32Array(10), vel: new Float32Array(10), raw: new Float32Array(10), max: new Float32Array(10), from: new Float32Array(10), to: new Float32Array(10) });
  const press = useRef({ at: 0, started: false, skip: false });
  const mic = useRef<Mic | null>(null);
  const opts = useRef({ limit, gain, bands, onStop, microphone });
  opts.current = { limit, gain, bands, onStop, microphone };

  /* fit the word to the button width: one line when it fits big enough, otherwise one word per line */
  useLayoutEffect(() => {
    const b = box.current, w = row.current;
    if (!b || !w) return;
    const fit = () => {
      w.style.flexWrap = "nowrap";
      const cur = parseFloat(getComputedStyle(w).fontSize) || 16;
      const avail = Math.max(40, b.clientWidth - 58);
      const total = w.getBoundingClientRect().width;
      if (!total) return;
      const line = (cur * avail) / total;
      const widest = Math.max(...Array.from(w.children, g => g.getBoundingClientRect().width));
      const stacked = (cur * avail) / widest;
      const wrap = w.children.length > 1 && line < 64 && stacked > line * 1.3;
      w.style.flexWrap = wrap ? "wrap" : "nowrap";
      w.style.fontSize = `${Math.min(112, wrap ? stacked : line).toFixed(2)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(b);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [word]);

  const slot = (i: number) => (els.current[i] ??= { well: null, fill: null });

  const paint = (i: number, lvl: number) => {
    const e = els.current[i];
    if (!e?.well || !e.fill) return;
    const y = capY(lvl);
    e.well.style.transform = `translateY(${y.toFixed(2)}%)`;
    e.fill.style.transform = `translateY(${(-y).toFixed(2)}%)`;
  };

  const stopMic = () => {
    const m = mic.current;
    mic.current = null;
    if (!m) return;
    m.stream.getTracks().forEach(t => t.stop());
    m.ctx.close().catch(() => {});
  };

  /* settle: each letter waits its turn, dips against the move, then springs to rest from where it is */
  const settle = (now: number) => {
    const L = live.current, n = opts.current.bands;
    const t = (now - L.t0) / 1000;
    const dt = Math.min(0.032, (now - L.last) / 1000);
    L.last = now;
    let moving = t < n * STAGGER + DIP;
    for (let i = 0; i < n; i++) {
      const ts = t - i * STAGGER;
      const dir = L.to[i] >= L.from[i] ? 1 : -1;
      const target = ts < 0 ? L.from[i] : ts < DIP ? L.from[i] - dir * 0.1 : L.to[i];
      L.vel[i] += ((target - L.lvl[i]) * K - L.vel[i] * C) * dt;
      L.lvl[i] += L.vel[i] * dt;
      if (Math.abs(L.vel[i]) > 0.004 || Math.abs(target - L.lvl[i]) > 0.002) moving = true;
      paint(i, L.lvl[i]);
    }
    if (moving) { L.raf = requestAnimationFrame(settle); return; }
    for (let i = 0; i < n; i++) { L.lvl[i] = L.to[i]; L.vel[i] = 0; paint(i, L.to[i]); }
    L.raf = 0;
  };

  const finish = (keep: boolean) => {
    const L = live.current, o = opts.current;
    cancelAnimationFrame(L.raf);
    L.raf = 0;
    const was = L.rec;
    L.rec = false;
    stopMic();
    const now = performance.now();
    const sec = Math.min(o.limit, (now - L.t0) / 1000);
    for (let i = 0; i < L.lvl.length; i++) { L.from[i] = L.lvl[i]; L.to[i] = keep ? Math.min(L.max[i], 1) : 0; }
    if (!keep) L.max.fill(0);
    L.t0 = L.last = now;
    if (reduced()) for (let i = 0; i < L.lvl.length; i++) { L.lvl[i] = L.to[i]; L.vel[i] = 0; paint(i, L.to[i]); }
    else L.raf = requestAnimationFrame(settle);
    setPhase(keep ? "done" : "idle");
    setSay(keep ? "Saved" : "Discarded");
    if (keep && was) o.onStop?.({ seconds: Math.round(sec * 10) / 10, peaks: Array.from(L.max.slice(0, o.bands), v => Math.round(Math.min(v, 1) * 100) / 100) });
  };

  const frame = (now: number) => {
    const L = live.current, o = opts.current, n = o.bands;
    const t = (now - L.t0) / 1000;
    if (t >= o.limit) return finish(true);
    const rm = reduced();
    if (rm && now - L.last < 100) { L.raf = requestAnimationFrame(frame); return; }
    const dt = Math.min(0.1, (now - L.last) / 1000) || 0.016;
    L.last = now;
    if (mic.current) listen(mic.current, n, o.gain, L.raw);
    else simulate(L.syl, t, n, o.gain, L.raw);
    let hot = false;
    for (let i = 0; i < n; i++) {
      const target = Math.min(L.raw[i], 1);
      const prev = L.lvl[i];
      const tau = target > prev ? 0.08 : 0.24;
      L.lvl[i] = rm ? target : prev + (target - prev) * (1 - Math.exp(-dt / tau));
      L.vel[i] = rm ? 0 : (L.lvl[i] - prev) / dt;
      L.max[i] = Math.max(L.max[i], L.lvl[i]);
      if (L.raw[i] >= 1) hot = true;
      paint(i, L.lvl[i]);
    }
    if (hot && t - L.warned > 4) { L.warned = t; setSay("Too loud"); }
    L.raf = requestAnimationFrame(frame);
  };

  const start = () => {
    const L = live.current, o = opts.current;
    L.take += 1;
    L.rec = true;
    L.syl = script(L.take, o.limit);
    L.t0 = L.last = performance.now();
    L.warned = -9;
    L.max.fill(0);
    setPhase("rec");
    setSay("Listening");
    if (o.microphone && typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
      const ctx = new AudioContext();
      const take = L.take;
      navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
        if (L.take !== take || !L.rec) { stream.getTracks().forEach(t => t.stop()); ctx.close().catch(() => {}); return; }
        const an = ctx.createAnalyser();
        an.fftSize = 1024;
        an.smoothingTimeConstant = 0.5;
        ctx.createMediaStreamSource(stream).connect(an);
        mic.current = { ctx, an, buf: new Uint8Array(an.frequencyBinCount), stream };
      }).catch(() => { ctx.close().catch(() => {}); });
    }
    cancelAnimationFrame(L.raf);
    L.raf = requestAnimationFrame(frame);
  };

  const arm = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => { clearTimeout(arm.current); cancelAnimationFrame(live.current.raf); stopMic(); }, []);

  /* a new word starts clean */
  const firstWord = useRef(true);
  useEffect(() => {
    if (firstWord.current) { firstWord.current = false; return; }
    const L = live.current;
    cancelAnimationFrame(L.raf);
    L.raf = 0;
    L.rec = false;
    stopMic();
    [L.lvl, L.vel, L.max].forEach(a => a.fill(0));
    els.current.forEach((_, i) => paint(i, 0));
    setPhase("idle");
  }, [word]);

  const down = () => {
    const rec = live.current.rec;
    press.current = { at: performance.now(), started: !rec, skip: true };
    if (!rec) start();
  };
  const up = () => {
    const p = press.current;
    if (!p.at) return;
    const held = (performance.now() - p.at) / 1000;
    p.at = 0;
    setTimeout(() => { press.current.skip = false; }, 0);
    if (!live.current.rec) return;
    if (!p.started || held >= HOLD) finish(true);
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Escape" && phase !== "idle") { e.preventDefault(); finish(false); return; }
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    if (!e.repeat) down();
  };
  const onKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    up();
  };
  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (e.pointerType !== "touch") return down();
    /* touch: a tap is left to onClick; only a finger that stays starts a hold */
    clearTimeout(arm.current);
    press.current = { at: performance.now(), started: false, skip: false };
    if (!live.current.rec) arm.current = setTimeout(() => {
      press.current.started = press.current.skip = true;
      start();
    }, ARM);
  };
  const onUp = (e: PointerEvent<HTMLButtonElement>) => {
    clearTimeout(arm.current);
    if (e.pointerType === "touch" && !press.current.started) press.current.at = 0;
    else up();
  };
  const onClick = () => {
    if (press.current.skip) { press.current.skip = false; return; }
    if (live.current.rec) finish(true);
    else start();
  };

  let band = -1;
  return (
    <div ref={box} className={phase === "rec" ? `${s.root} ${s.rec}` : s.root}>
      <button
        type="button"
        className={s.btn}
        aria-label="Record"
        aria-pressed={phase === "rec"}
        aria-describedby={uid}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={onKey}
        onKeyUp={onKeyUp}
        onClick={onClick}
      >
        <span ref={row} className={s.word} aria-hidden="true">
          {groups.map((g, gi) => (
            <span key={gi} className={s.group}>
              {g.map((c, ci) => {
                band += 1;
                const i = band;
                return (
                  <span key={ci} className={s.letter} style={{ "--i": i } as CSSProperties}>
                    <span className={s.ghost}>{c}</span>
                    <span className={s.well} ref={el => { slot(i).well = el; }}>
                      <span className={s.fill} ref={el => { slot(i).fill = el; }}>{c}</span>
                    </span>
                  </span>
                );
              })}
            </span>
          ))}
        </span>
      </button>
      <span id={uid} className={s.sr} aria-live="polite">{say}</span>
    </div>
  );
}
