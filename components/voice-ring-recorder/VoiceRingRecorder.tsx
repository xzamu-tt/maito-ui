// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import "./VoiceRingRecorder.css";
import "../../tokens.css";

const p = "maito-voice-ring-recorder";
const c = (n: string) => `${p}-${n}`;

export interface VoiceRingRecorderProps {
  /** "tap" starts and stops with clicks; "hold" records while the button is held down. Changing it discards a recording in progress. */
  mode?: "tap" | "hold";
  /** Recording limit in seconds, 15 to 120. It applies to the next recording. */
  limit?: number;
  /** Called when a recording finishes, with its length in seconds. */
  onSend?: (seconds: number) => void;
}

type Status = "idle" | "recording" | "done";

const N = 56; // slots around the full ring
const SIZE = 200;
const R = 80;
const AMP = 10;
const TAU = Math.PI * 2;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/* fixed per-slot direction and size: the line goes in and out, never a regular gear */
const SHAPE = Array.from({ length: N }, (_, i) => {
  const r = Math.sin(i * 12.9898) * 43758.5453;
  return (i % 2 ? 1 : -1) * (0.5 + 0.5 * (r - Math.floor(r)));
});

/* simulated voice level, 0.1 to 1 */
const voice = (t: number) =>
  clamp(0.42 + 0.3 * Math.sin(t * 2.3) * Math.sin(t * 0.9 + 1) + 0.28 * Math.sin(t * 11.7) * Math.sin(t * 4.1 + 0.5), 0.1, 1);

interface Api { start(): void; finish(): void; cancel(): void }

export function VoiceRingRecorder({ mode = "tap", limit = 30, onSend }: VoiceRingRecorderProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [live, setLive] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const pulseRef = useRef<HTMLSpanElement>(null);
  const api = useRef<Api | null>(null);
  const statusRef = useRef<Status>("idle");
  const limRef = useRef(30);
  const sendRef = useRef(onSend);

  useEffect(() => {
    limRef.current = clamp(Math.round(limit), 15, 120);
    sendRef.current = onSend;
  }, [limit, onSend]);

  useEffect(() => {
    const cv = cvRef.current, root = rootRef.current, pulse = pulseRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !root || !pulse || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = cv.height = SIZE * dpr;
    const css = getComputedStyle(root);
    /* a canvas takes no color-mix() in some engines: paint the token on one pixel and read it back */
    const px = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const col = (n: string, f: string) => {
      const v = css.getPropertyValue(`--vrr-${n}`).trim() || f;
      if (!px) return f;
      px.clearRect(0, 0, 1, 1); px.fillStyle = f; px.fillStyle = v; px.fillRect(0, 0, 1, 1);
      const d = px.getImageData(0, 0, 1, 1).data;
      return `rgba(${d[0]},${d[1]},${d[2]},${(d[3] / 255).toFixed(3)})`;
    };
    const accent = col("accent", "#111111"), haze = col("haze", "#cecece"), orchid = col("orchid", "#111111"), indigo = col("indigo", "#111111");
    let aurora: CanvasGradient | string = orchid;
    if (typeof ctx.createConicGradient === "function") {
      const g = ctx.createConicGradient(-Math.PI / 2, SIZE / 2, SIZE / 2);
      g.addColorStop(0, haze); g.addColorStop(0.3, orchid); g.addColorStop(0.62, indigo); g.addColorStop(0.86, orchid); g.addColorStop(1, haze);
      aurora = g;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let ghost: HTMLCanvasElement | null = null;
    const s = {
      status: "idle" as Status, lim: 30, t0: 0, elapsed: 0, f: 0, peaks: [] as number[], head: 0,
      ts: 1, tStop: 0, sc: 1, sv: 0, lv: 0, ghostA: 0, last: 0, raf: 0,
    };
    const set = (st: Status) => { s.status = st; statusRef.current = st; setStatus(st); };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);
      if (s.ghostA > 0 && ghost) { ctx.globalAlpha = s.ghostA; ctx.drawImage(ghost, 0, 0, SIZE, SIZE); ctx.globalAlpha = 1; }
      if (s.f <= 0) return;
      const e = s.status === "done" ? s.ts : 0;
      /* stretch: pull back 7%, then run to a closed ring */
      const k = e <= 0 ? 1 : e < 0.22 ? 1 - 0.07 * Math.sin((e / 0.22) * Math.PI / 2) : lerp(0.93, 1 / s.f, ease((e - 0.22) / 0.78));
      const X = s.f * N;
      const amp = AMP * lerp(1, 0.75, e);
      const val = (j: number) => (j <= 0 ? 0 : SHAPE[(j - 1) % N] * (j - 1 < s.peaks.length ? s.peaks[j - 1] : s.head));
      const steps = Math.max(8, Math.ceil(X * k * 8));
      let hx = 0, hy = 0;
      ctx.beginPath();
      for (let q = 0; q <= steps; q++) {
        const x = (X * q) / steps, j = Math.floor(x), t = (1 - Math.cos(Math.PI * (x - j))) / 2;
        const v = lerp(val(j), val(j + 1), t) * (1 - e * (1 - clamp(X - x, 0, 1)));
        const ang = -Math.PI / 2 + TAU * (x / N) * k, r = R + v * amp;
        hx = SIZE / 2 + Math.cos(ang) * r; hy = SIZE / 2 + Math.sin(ang) * r;
        if (q) ctx.lineTo(hx, hy); else ctx.moveTo(hx, hy);
      }
      if (e >= 1) ctx.closePath();
      const a = clamp((e - 0.35) / 0.5, 0, 1);
      ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.lineJoin = "round";
      if (a < 1) { ctx.globalAlpha = 1 - a; ctx.strokeStyle = accent; ctx.stroke(); }
      if (a > 0) { ctx.globalAlpha = a; ctx.strokeStyle = aurora; ctx.stroke(); }
      const dot = 1 - clamp(e * 4, 0, 1);
      if (dot > 0) { ctx.globalAlpha = dot; ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(hx, hy, 4.5, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      const dt = clamp((now - s.last) / 1000, 0, 0.05);
      s.last = now;
      const rm = mq.matches;
      let busy = false;
      if (s.status === "recording") {
        s.elapsed = Math.min(s.lim, (now - s.t0) / 1000);
        s.f = s.elapsed / s.lim;
        const lvl = voice(s.elapsed), idx = Math.min(N - 1, Math.floor(s.f * N));
        while (s.peaks.length < idx) { s.peaks.push(s.head); s.head = lvl; }
        s.head = Math.max(s.head, lvl);
        busy = true;
        if (s.elapsed >= s.lim) finish();
      }
      if (s.ts < 1) { s.ts = rm ? 1 : Math.min(1, (now - s.tStop) / 640); busy = true; }
      /* ring scale: underdamped spring, kicked inward when the ring closes */
      s.sv += (-170 * (s.sc - 1) - 13 * s.sv) * dt;
      s.sc += s.sv * dt;
      if (Math.abs(s.sc - 1) > 0.0005 || Math.abs(s.sv) > 0.005) busy = true; else { s.sc = 1; s.sv = 0; }
      const target = s.status === "recording" && !rm ? voice(s.elapsed) : 0;
      s.lv += (target - s.lv) * Math.min(1, dt * 14);
      if (s.lv > 0.003) busy = true; else s.lv = 0;
      if (s.ghostA > 0) { s.ghostA = Math.max(0, s.ghostA - dt / 0.22); busy = true; }
      draw();
      cv.style.transform = s.sc === 1 ? "" : `scale(${s.sc.toFixed(4)})`;
      pulse.style.transform = `scale(${(1 + s.lv * 0.34).toFixed(4)})`;
      pulse.style.opacity = Math.min(1, s.lv * 4).toFixed(3);
      s.raf = busy ? requestAnimationFrame(frame) : 0;
    };
    const kick = () => { if (!s.raf) { s.last = performance.now(); s.raf = requestAnimationFrame(frame); } };

    /* the drawn ring fades out instead of vanishing */
    const fade = () => {
      if (s.f <= 0 || mq.matches) return;
      ghost = ghost ?? document.createElement("canvas");
      ghost.width = cv.width; ghost.height = cv.height;
      ghost.getContext("2d")?.drawImage(cv, 0, 0);
      s.ghostA = 1;
    };
    const start = () => {
      fade();
      Object.assign(s, { lim: limRef.current, t0: performance.now(), elapsed: 0, f: 0, peaks: [], head: 0, ts: 1 });
      set("recording");
      setLive("Recording");
      kick();
    };
    const cancel = () => {
      if (s.status !== "recording") return;
      fade();
      s.f = 0; s.peaks = [];
      set("idle");
      setLive("Recording discarded");
      kick();
    };
    function finish() {
      if (s.status !== "recording") return;
      if (s.elapsed < 0.6) return cancel();
      s.peaks.push(s.head);
      s.tStop = performance.now();
      s.ts = mq.matches ? 1 : 0;
      if (!mq.matches) s.sv -= 1.2;
      set("done");
      setLive(`Recorded ${fmt(s.elapsed)}`);
      sendRef.current?.(Math.round(s.elapsed * 10) / 10);
      kick();
    }
    api.current = { start, finish, cancel };
    return () => { cancelAnimationFrame(s.raf); api.current = null; };
  }, []);

  useEffect(() => () => api.current?.cancel(), [mode]);

  const rec = status === "recording";
  const hold = mode === "hold";
  const onClick = () => { if (!hold) (rec ? api.current?.finish() : api.current?.start()); };
  const onDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!hold || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    api.current?.start();
  };
  const onUp = () => { if (hold) api.current?.finish(); };
  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape") return api.current?.cancel();
    if (!hold || (e.key !== " " && e.key !== "Enter")) return;
    e.preventDefault();
    if (!e.repeat && statusRef.current !== "recording") api.current?.start();
  };
  const onKeyUp = (e: ReactKeyboardEvent) => { if (hold && (e.key === " " || e.key === "Enter")) api.current?.finish(); };

  return (
    <div ref={rootRef} className={c("root")} data-status={status} data-mode={mode}>
      <div className={c("stage")}>
        <span className={c("track")} />
        <canvas ref={cvRef} className={c("wave")} aria-hidden="true" />
        <span ref={pulseRef} className={c("pulse")} />
        <button
          type="button"
          className={c("core")}
          aria-label={rec ? "Stop recording" : status === "done" ? "Record again" : hold ? "Hold to record" : "Start recording"}
          aria-pressed={rec}
          onClick={onClick}
          onPointerDown={onDown}
          onPointerUp={onUp}
          onPointerCancel={() => hold && api.current?.cancel()}
          onBlur={onUp}
          onKeyDown={onKeyDown}
          onKeyUp={onKeyUp}
        >
          <span className={c("aurora")} />
          <svg className={`${c("ic")} ${c("ic-mic")}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0" /><path d="M12 18v3" /></svg>
          <span className={`${c("ic")} ${c("ic-stop")}`} aria-hidden="true" />
          <svg className={`${c("ic")} ${c("ic-check")}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        </button>
      </div>
      <div className={c("sr")} aria-live="polite">{live}</div>
    </div>
  );
}
