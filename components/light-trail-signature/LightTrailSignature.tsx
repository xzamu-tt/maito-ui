// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { forwardRef, useCallback, useEffect, useId, useImperativeHandle, useRef, useState, type ChangeEvent, type KeyboardEvent, type PointerEvent } from "react";
import "./LightTrailSignature.css";
import "../../tokens.css";

const p = "maito-light-trail-signature";

/* A token as a colour the canvas accepts: color-mix() is computed by the browser first. */
function tokenColor(host: Element, name: string): string {
  const probe = document.createElement("i");
  probe.style.cssText = "position:absolute;width:0;height:0;visibility:hidden";
  probe.style.color = `var(${name})`;
  host.appendChild(probe);
  const c = getComputedStyle(probe).color;
  probe.remove();
  return c;
}

export type LightTrailSignatureProps = {
  size?: "default" | "compact";
  label?: string;
  onChange?: (strokes: number) => void;
};

export type LightTrailSignatureHandle = {
  undo: () => void;
  clear: () => void;
};

type Voxel = { x: number; y: number; w: number; h: number; born: number };
type Stroke = { voxels: Voxel[]; undoAt: number; typed: boolean };
type Pen = { x: number; y: number; t: number; carry: number };

const RISE_MS = 120;
const TIP_MS = 220;
const SETTLE_MS = 900;
const UNDO_MS = 520;
const UNDO_SPREAD_MS = 220;
const WINDUP = 0.2;
const HOLD_MS = 400;
const REPEAT_MS = 180;
const SPRING = "cubic-bezier(.34,1.56,.64,1)";
const SIGN_FONT = '"Snell Roundhand","Segoe Script","Brush Script MT",cursive';

const smooth = (t: number) => t * t * (3 - 2 * t);
const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function emit(stroke: Stroke, pen: Pen, x: number, y: number, t: number) {
  const dx = x - pen.x, dy = y - pen.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.5) return;
  const speed = dist / Math.max(1, t - pen.t);
  const s = Math.min(1, Math.max(0, (speed - 0.15) / 1.1));
  const gap = 2 + s * 4;
  const w = 3 - s * 2, h = 3 + s;
  let d = gap - pen.carry;
  while (d <= dist) {
    const k = d / dist;
    stroke.voxels.push({ x: Math.round(pen.x + dx * k - w / 2), y: Math.round(pen.y + dy * k - h / 2), w, h, born: pen.t + (t - pen.t) * k });
    d += gap;
  }
  pen.carry = dist - (d - gap);
  pen.x = x;
  pen.y = y;
  pen.t = t;
}

function rasterName(text: string, W: number, H: number, now: number, prevWidth: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(W));
  c.height = Math.max(1, Math.round(H));
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.font = `400 ${Math.round(H * 0.42)}px ${SIGN_FONT}`;
  const x0 = 28;
  g.fillText(text, x0, H * 0.66, W - 56);
  const data = g.getImageData(0, 0, c.width, c.height).data;
  const voxels: Voxel[] = [];
  for (let x = 0; x < c.width; x += 3) {
    for (let y = 0; y < c.height; y += 3) {
      if (data[(y * c.width + x) * 4 + 3] < 110) continue;
      const fresh = x - x0 > prevWidth;
      voxels.push({ x, y, w: 3, h: 3, born: fresh ? now + (x - x0 - prevWidth) * 2 : now - SETTLE_MS - RISE_MS });
    }
  }
  return { voxels, width: Math.min(W - 56, g.measureText(text).width) };
}

export const LightTrailSignature = forwardRef<LightTrailSignatureHandle, LightTrailSignatureProps>(function LightTrailSignature(
  { size = "default", label = "Signature", onChange },
  ref,
) {
  const [count, setCount] = useState(0);
  const [live, setLive] = useState("");
  /* on touch the pad lets the page scroll until a tap opens it for signing */
  const [armed, setArmed] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLCanvasElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const haloRef = useRef<HTMLSpanElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const penRef = useRef<{ stroke: Stroke; pen: Pen } | null>(null);
  const colorsRef = useRef({ ink: "#111111", indigo: "#111111", orchid: "#111111" });
  const typedWidthRef = useRef(0);
  const frameRef = useRef(0);
  const holdRef = useRef(0);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const liveId = useId();

  const present = () => strokesRef.current.filter((s) => !s.undoAt);

  const countChanged = useCallback(() => {
    const n = present().length;
    setCount(n);
    onChangeRef.current?.(n);
    return n;
  }, []);

  // follow-through: the button swallows the stroke and springs back
  const gulp = useCallback(() => {
    undoRef.current?.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.14)", offset: 0.28 }, { transform: "scale(1)" }],
      { duration: 480, easing: SPRING },
    );
    haloRef.current?.animate(
      [{ opacity: 0, transform: "scale(.8)" }, { opacity: 1, transform: "scale(1)", offset: 0.25 }, { opacity: 0, transform: "scale(1.4)" }],
      { duration: 700, easing: "ease-in-out" },
    );
  }, []);

  const paint = useCallback((now: number) => {
    const ink = inkRef.current, glow = glowRef.current;
    if (!ink || !glow) return false;
    const W = ink.width, H = ink.height, dpr = W / Math.max(1, ink.clientWidth);
    const gi = ink.getContext("2d")!, gg = glow.getContext("2d")!;
    for (const g of [gi, gg]) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, W, H);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const col = colorsRef.current;
    const calm = reduced();
    const btn = undoRef.current;
    const tx = btn ? btn.offsetLeft + btn.offsetWidth / 2 : W / dpr;
    const ty = btn ? btn.offsetTop + btn.offsetHeight / 2 : H / dpr;

    let busy = false;
    const kept: Stroke[] = [];
    for (const stroke of strokesRef.current) {
      const n = stroke.voxels.length;
      const spread = Math.min(UNDO_SPREAD_MS, n * 3);
      const undoT = stroke.undoAt ? now - stroke.undoAt : -1;
      if (stroke.undoAt && (calm || undoT > UNDO_MS + spread)) continue;
      kept.push(stroke);
      if (stroke.undoAt) busy = true;
      for (let i = 0; i < n; i++) {
        const v = stroke.voxels[i];
        const age = now - v.born;
        let alpha = 1, hot = 0, tip = 0;
        if (!calm) {
          if (age < 0) { busy = true; continue; }
          if (age < RISE_MS + SETTLE_MS) {
            busy = true;
            if (age < RISE_MS) alpha = 0.35 + 0.65 * (age / RISE_MS);
            hot = 1 - smooth(age / (RISE_MS + SETTLE_MS));
            tip = Math.max(0, 1 - age / TIP_MS);
          }
        }
        let x = v.x, y = v.y, w = v.w, h = v.h;
        if (stroke.undoAt) {
          // last point leaves first; a small recoil away from the button, then the flight in
          const delay = n > 1 ? ((n - 1 - i) / (n - 1)) * spread : 0;
          const u = Math.min(1, Math.max(0, (undoT - delay) / UNDO_MS));
          const e = u < WINDUP ? -0.035 * Math.sin((Math.PI * u) / WINDUP) : smooth((u - WINDUP) / (1 - WINDUP));
          const f = Math.max(0, e);
          x += (tx - x) * e;
          y += (ty - y) * e;
          w *= 1 - 0.6 * f;
          h *= 1 - 0.6 * f;
          alpha *= 1 - f * f * f * f;
          hot = Math.max(hot, Math.min(1, u / WINDUP));
          tip = Math.max(tip, f);
        }
        if (alpha <= 0) continue;
        gi.globalAlpha = alpha;
        gi.fillStyle = col.ink;
        gi.fillRect(x, y, w, h);
        if (hot > 0) {
          gi.globalAlpha = alpha * hot;
          gi.fillStyle = col.indigo;
          gi.fillRect(x, y, w, h);
          gg.globalAlpha = alpha * hot * 0.7;
          gg.fillStyle = col.orchid;
          gg.fillRect(x - 2, y - 2, w + 4, h + 4);
        }
        if (tip > 0) {
          gi.globalAlpha = alpha * tip;
          gi.fillStyle = col.orchid;
          gi.fillRect(x, y, w, h);
        }
      }
    }
    gi.globalAlpha = 1;
    gg.globalAlpha = 1;
    if (kept.length !== strokesRef.current.length) {
      strokesRef.current = kept;
      if (!calm) gulp();
    }
    return busy;
  }, [gulp]);

  const loop = useCallback((now: number) => {
    const busy = paint(now);
    frameRef.current = busy || penRef.current ? requestAnimationFrame(loop) : 0;
  }, [paint]);

  const wake = useCallback(() => {
    if (!frameRef.current) frameRef.current = requestAnimationFrame(loop);
  }, [loop]);

  const undo = useCallback(() => {
    const list = present();
    const last = list[list.length - 1];
    if (!last) return;
    last.undoAt = performance.now();
    if (last.typed && inputRef.current) {
      inputRef.current.value = "";
      typedWidthRef.current = 0;
    }
    const n = countChanged();
    setLive(n === 0 ? "Signature empty" : `${n} ${n === 1 ? "stroke" : "strokes"} left`);
    wake();
  }, [countChanged, wake]);

  const clear = useCallback(() => {
    strokesRef.current = [];
    if (inputRef.current) inputRef.current.value = "";
    typedWidthRef.current = 0;
    countChanged();
    setLive("Signature empty");
    paint(performance.now());
  }, [countChanged, paint]);

  useImperativeHandle(ref, () => ({ undo, clear }), [undo, clear]);

  useEffect(() => {
    const ink = inkRef.current, glow = glowRef.current, root = rootRef.current;
    if (!ink || !glow || !root) return;
    const read = (name: string, fallback: string) => tokenColor(root, name) || fallback;
    colorsRef.current = { ink: read("--lts-ink", "#111111"), indigo: read("--lts-indigo", "#111111"), orchid: read("--lts-orchid", "#111111") };
    const fit = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = Math.round(ink.clientWidth * dpr), h = Math.round(ink.clientHeight * dpr);
      if (w === ink.width && h === ink.height) return;
      for (const c of [ink, glow]) {
        c.width = w;
        c.height = h;
      }
      paint(performance.now());
    };
    const ro = new ResizeObserver(fit);
    ro.observe(ink);
    fit();
    return () => ro.disconnect();
  }, [paint]);

  useEffect(() => () => {
    cancelAnimationFrame(frameRef.current);
    window.clearTimeout(holdRef.current);
  }, []);

  useEffect(() => {
    if (!armed) return;
    const outside = (e: globalThis.PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setArmed(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [armed]);

  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.button > 0 || (e.pointerType === "touch" && !armed)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const t = performance.now();
    const stroke: Stroke = { voxels: [{ x: Math.round(x - 1.5), y: Math.round(y - 1.5), w: 3, h: 3, born: t }], undoAt: 0, typed: false };
    strokesRef.current.push(stroke);
    penRef.current = { stroke, pen: { x, y, t, carry: 0 } };
    countChanged();
    wake();
  };

  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const cur = penRef.current;
    if (!cur) return;
    const r = e.currentTarget.getBoundingClientRect();
    const native = e.nativeEvent;
    const events = typeof native.getCoalescedEvents === "function" ? native.getCoalescedEvents() : [];
    for (const ev of events.length ? events : [native]) {
      emit(cur.stroke, cur.pen, ev.clientX - r.left, ev.clientY - r.top, Math.max(cur.pen.t + 1, ev.timeStamp || performance.now()));
    }
    wake();
  };

  const onUp = () => {
    penRef.current = null;
  };

  const onType = (e: ChangeEvent<HTMLInputElement>) => {
    const ink = inkRef.current;
    if (!ink) return;
    const text = e.target.value;
    const list = strokesRef.current;
    const old = list.findIndex((s) => s.typed && !s.undoAt);
    if (old >= 0) list.splice(old, 1);
    if (!text.trim()) {
      typedWidthRef.current = 0;
      countChanged();
      paint(performance.now());
      return;
    }
    const { voxels, width } = rasterName(text, ink.clientWidth, ink.clientHeight, performance.now(), typedWidthRef.current);
    typedWidthRef.current = width;
    list.push({ voxels, undoAt: 0, typed: true });
    countChanged();
    wake();
  };

  const onRootKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      undo();
    }
  };

  const startHold = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button > 0) return;
    undo();
    const repeat = () => {
      if (!present().length) return;
      undo();
      holdRef.current = window.setTimeout(repeat, REPEAT_MS);
    };
    holdRef.current = window.setTimeout(repeat, HOLD_MS);
  };
  const endHold = () => window.clearTimeout(holdRef.current);

  const described = count === 0 ? `${label}, empty` : `${label}, ${count} ${count === 1 ? "stroke" : "strokes"}`;

  return (
    <div ref={rootRef} className={p} data-armed={armed || undefined} data-size={size} data-empty={count === 0} onKeyDown={onRootKey}>
      <div role="img" aria-label={described} className={`${p}-art`}>
        <canvas ref={glowRef} className={`${p}-glow`} />
        <canvas
          ref={inkRef}
          className={`${p}-ink`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onClick={(e) => (e.nativeEvent as globalThis.PointerEvent).pointerType === "touch" && setArmed(true)}
        />
      </div>
      <span className={`${p}-label`} aria-hidden="true">{label}</span>
      {!armed && <span className={`${p}-hint`} aria-hidden="true">Tap to sign</span>}
      {armed && (
        <button type="button" className={`${p}-done`} aria-label="Finish signing" onClick={() => setArmed(false)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5 10 17.5 19 7" />
          </svg>
        </button>
      )}
      <input
        ref={inputRef}
        className={`${p}-type`}
        type="text"
        autoComplete="name"
        spellCheck={false}
        aria-label="Type your name to sign"
        aria-describedby={liveId}
        onChange={onType}
      />
      <span ref={haloRef} className={`${p}-halo`} aria-hidden="true" />
      <button
        ref={undoRef}
        type="button"
        className={`${p}-undo`}
        aria-label="Undo stroke"
        aria-disabled={count === 0}
        onPointerDown={startHold}
        onPointerUp={endHold}
        onPointerLeave={endHold}
        onPointerCancel={endHold}
        onClick={(e) => { if (e.detail === 0) undo(); }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 14 4 9l5-5" />
          <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
        </svg>
      </button>
      <span id={liveId} className={`${p}-sr`} aria-live="polite">{live}</span>
    </div>
  );
});

export default LightTrailSignature;
