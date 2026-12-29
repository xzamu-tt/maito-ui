// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { forwardRef, useCallback, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from "react";
import "./PlumpSheet.css";
import "../../tokens.css";

const s = {
  root: "maito-plump-sheet",
  sheet: "maito-plump-sheet-sheet",
  grip: "maito-plump-sheet-grip",
  handle: "maito-plump-sheet-handle",
  aurora: "maito-plump-sheet-aurora",
  head: "maito-plump-sheet-head",
  body: "maito-plump-sheet-body",
  thumb: "maito-plump-sheet-thumb",
  chevron: "maito-plump-sheet-chevron",
};

export type PlumpSheetSnap = "closed" | "peek" | "half" | "full";

export type PlumpSheetProps = {
  /** Controlled resting point. Leave it out to let the sheet manage itself. */
  snap?: PlumpSheetSnap;
  defaultSnap?: PlumpSheetSnap;
  onSnapChange?: (snap: PlumpSheetSnap) => void;
  children?: ReactNode;
  /** Height of the peek point, in px. */
  peekHeight?: number;
  className?: string;
  style?: CSSProperties;
};

const OPEN: PlumpSheetSnap[] = ["peek", "half", "full"];
const SPOKEN: Record<PlumpSheetSnap, string> = { closed: "Closed", peek: "Peek", half: "Half height", full: "Full height" };
const STIFFNESS = 260;
const DAMPING = 2 * 0.8 * Math.sqrt(STIFFNESS);
const RUBBER = 0.35;
const FLICK = 500;
const WIND_MS = 110;
const WIND_PX = 6;
const SQUASH_IN = 90;
const SQUASH_OUT = 420;
const TAP_SLOP = 6;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const backOut = (t: number) => {
  const c = 1.56;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};

type Motion =
  | { kind: "idle" }
  | { kind: "drag"; pointer: number; startY: number; fromY: number; lastT: number; lastY: number; tap: boolean }
  | { kind: "spring"; target: number; peak: number }
  | { kind: "wind"; from: number; target: number; start: number }
  | { kind: "squash"; start: number };

export const PlumpSheet = forwardRef<HTMLDivElement, PlumpSheetProps>(function PlumpSheet(
  { snap, defaultSnap = "half", onSnapChange, children, peekHeight = 96, className, style },
  ref,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLButtonElement>(null);
  const gripRef = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const bodyId = useId();
  useImperativeHandle(ref, () => rootRef.current!);

  const [resting, setResting] = useState<PlumpSheetSnap>(snap ?? defaultSnap);
  const store = useRef({
    h: 0,
    y: 0,
    v: 0,
    snap: snap ?? defaultSnap,
    motion: { kind: "idle" } as Motion,
    frame: 0,
    last: 0,
    reduce: false,
  });

  const visibleOf = useCallback(
    (name: PlumpSheetSnap, h: number) =>
      name === "closed" ? 0 : name === "peek" ? Math.min(peekHeight, h * 0.92) : name === "half" ? h * 0.5 : h * 0.92,
    [peekHeight],
  );
  const yOf = useCallback((name: PlumpSheetSnap) => store.current.h - visibleOf(name, store.current.h), [visibleOf]);

  // Ends the scroll area where the block ends, so everything can be reached at any resting height.
  const fit = useCallback(() => {
    const st = store.current;
    const body = bodyRef.current;
    if (body) body.style.marginBottom = `${Math.max(0, yOf(st.snap === "closed" ? "full" : st.snap) - st.h * 0.08)}px`;
  }, [yOf]);

  const paint = useCallback((sx = 1, sy = 1) => {
    const st = store.current;
    const sheet = sheetRef.current;
    if (!sheet) return;
    sheet.style.transform = `translateY(${st.y}px) scale(${sx}, ${sy})`;
    sheet.style.transformOrigin = `50% ${st.h - st.y}px`;
    sheet.style.visibility = st.motion.kind === "idle" && st.snap === "closed" ? "hidden" : "visible";
  }, []);

  const tick = useCallback(
    (now: number) => {
      const st = store.current;
      const dt = Math.min(0.032, (now - (st.last || now)) / 1000);
      st.last = now;
      const m = st.motion;
      let sx = 1;
      let sy = 1;
      if (m.kind === "spring") {
        let left = dt;
        while (left > 0) {
          const step = Math.min(left, 1 / 240);
          st.v += (-STIFFNESS * (st.y - m.target) - DAMPING * st.v) * step;
          st.y += st.v * step;
          left -= step;
        }
        m.peak = Math.max(m.peak, Math.abs(st.v));
        const stretch = 0.03 * clamp(Math.abs(st.v) / 2500, 0, 1);
        sy = 1 + stretch;
        sx = 1 - stretch / 2;
        if (Math.abs(st.y - m.target) < 0.5 && Math.abs(st.v) < 20) {
          st.y = m.target;
          st.v = 0;
          st.motion = m.peak > 400 ? { kind: "squash", start: now } : { kind: "idle" };
        }
      } else if (m.kind === "wind") {
        // Anticipation: a short counter-move and a slight crouch before the spring takes over.
        const t = clamp((now - m.start) / WIND_MS, 0, 1);
        const dir = Math.sign(m.target - m.from);
        st.y = m.from - dir * WIND_PX * easeOut(t);
        st.v = 0;
        const crouch = Math.sin(Math.PI * t);
        sx = 1 + 0.008 * crouch;
        sy = 1 - 0.012 * crouch;
        if (t === 1) st.motion = { kind: "spring", target: m.target, peak: 0 };
      } else if (m.kind === "squash") {
        const t = now - m.start;
        const f = t < SQUASH_IN ? easeOut(t / SQUASH_IN) : 1 - backOut(clamp((t - SQUASH_IN) / SQUASH_OUT, 0, 1));
        sx = 1 + 0.04 * f;
        sy = 1 - 0.06 * f;
        if (t >= SQUASH_IN + SQUASH_OUT) st.motion = { kind: "idle" };
      }
      paint(sx, sy);
      st.frame = st.motion.kind === "idle" || st.motion.kind === "drag" ? 0 : requestAnimationFrame(tick);
    },
    [paint],
  );

  const run = useCallback(() => {
    const st = store.current;
    if (st.frame) return;
    st.last = 0;
    st.frame = requestAnimationFrame(tick);
  }, [tick]);

  const settleTo = useCallback(
    (name: PlumpSheetSnap, announce = true) => {
      const st = store.current;
      const wasClosed = st.snap === "closed";
      st.snap = name;
      fit();
      if ((name === "closed" || name === "peek") && document.activeElement === thumbRef.current) {
        gripRef.current?.focus({ preventScroll: true });
      }
      const target = yOf(name);
      const fromRest = st.motion.kind === "idle" && Math.abs(target - st.y) > 1;
      if (st.reduce) {
        st.y = target;
        st.v = 0;
        st.motion = { kind: "idle" };
        paint();
      } else {
        st.motion = fromRest
          ? { kind: "wind", from: st.y, target, start: performance.now() }
          : { kind: "spring", target, peak: Math.abs(st.v) };
      }
      if (wasClosed && name !== "closed") {
        const active = document.activeElement as HTMLElement | null;
        if (active && !sheetRef.current?.contains(active)) returnTo.current = active;
        sheetRef.current!.style.visibility = "visible";
        requestAnimationFrame(() => gripRef.current?.focus({ preventScroll: true }));
      }
      if (name === "closed" && sheetRef.current?.contains(document.activeElement)) {
        returnTo.current?.focus({ preventScroll: true });
      }
      setResting(name);
      if (announce) onSnapChange?.(name);
      if (!st.reduce) run();
    },
    [yOf, fit, run, paint, onSnapChange],
  );

  useLayoutEffect(() => {
    const root = rootRef.current!;
    const st = store.current;
    st.reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const measure = () => {
      const h = root.clientHeight;
      if (h === st.h) return;
      st.h = h;
      if (st.motion.kind === "idle") st.y = yOf(st.snap);
      else if (st.motion.kind === "spring" || st.motion.kind === "wind") st.motion.target = yOf(st.snap);
      fit();
      paint();
    };
    st.h = -1;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(st.frame);
      st.frame = 0;
    };
  }, [yOf, fit, paint]);

  useEffect(() => {
    if (snap && snap !== store.current.snap) settleTo(snap, false);
  }, [snap, settleTo]);

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const st = store.current;
    // A tap that catches the sheet mid-flight only stops it; it does not also step.
    const tap = st.motion.kind === "idle" || st.motion.kind === "squash";
    cancelAnimationFrame(st.frame);
    st.frame = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    st.motion = { kind: "drag", pointer: e.pointerId, startY: e.clientY, fromY: st.y, lastT: performance.now(), lastY: st.y, tap };
    e.currentTarget.setAttribute("data-held", "");
    paint();
  };

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const st = store.current;
    const m = st.motion;
    if (m.kind !== "drag" || m.pointer !== e.pointerId) return;
    if (Math.abs(e.clientY - m.startY) < TAP_SLOP && m.tap) return;
    m.tap = false;
    const top = yOf("full");
    const bottom = yOf("peek");
    const raw = m.fromY + e.clientY - m.startY;
    const y = raw < top ? top - (top - raw) * RUBBER : raw > bottom ? bottom + (raw - bottom) * RUBBER : raw;
    const now = performance.now();
    const dt = Math.max(1, now - m.lastT) / 1000;
    const inst = (y - m.lastY) / dt;
    st.v = st.v * 0.3 + inst * 0.7;
    st.y = y;
    m.lastT = now;
    m.lastY = y;
    const stretch = st.reduce ? 0 : 0.03 * clamp(Math.abs(st.v) / 2500, 0, 1);
    paint(1 - stretch / 2, 1 + stretch);
  };

  const onPointerUp = (e: PointerEvent<HTMLElement>) => {
    const st = store.current;
    const m = st.motion;
    if (m.kind !== "drag" || m.pointer !== e.pointerId) return;
    e.currentTarget.removeAttribute("data-held");
    if (m.tap && e.type === "pointerup") {
      st.motion = { kind: "idle" };
      if (e.currentTarget === thumbRef.current) step(-1);
      else raise();
      return;
    }
    const idle = performance.now() - m.lastT;
    st.v *= Math.exp(-idle / 80);
    const ys = OPEN.map((n) => ({ n, y: yOf(n) }));
    let pick: PlumpSheetSnap;
    if (st.v > 1200 && st.y > yOf("peek") - 8) pick = "closed";
    else if (Math.abs(st.v) > FLICK) {
      const ahead = st.v < 0 ? ys.filter((p) => p.y < st.y - 1).pop() : ys.find((p) => p.y > st.y + 1);
      pick = ahead?.n ?? (st.v < 0 ? "full" : "peek");
    } else {
      const projected = st.y + st.v * 0.18;
      pick = ys.reduce((a, b) => (Math.abs(b.y - projected) < Math.abs(a.y - projected) ? b : a)).n;
    }
    settleTo(pick);
  };

  const step = (dir: 1 | -1) => {
    const i = OPEN.indexOf(store.current.snap);
    const next = OPEN[clamp(i + dir, 0, OPEN.length - 1)];
    if (next !== store.current.snap) settleTo(next);
  };

  // One tap on the top strip goes up a point, and back to half from the top.
  const raise = () => (store.current.snap === "full" ? settleTo("half") : step(1));

  const onGripKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, () => void> = {
      ArrowUp: () => step(1),
      ArrowRight: () => step(1),
      ArrowDown: () => step(-1),
      ArrowLeft: () => step(-1),
      Home: () => settleTo("peek"),
      End: () => settleTo("full"),
      Enter: raise,
      " ": raise,
    };
    if (!map[e.key]) return;
    e.preventDefault();
    map[e.key]();
  };

  const onSheetKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    const i = OPEN.indexOf(store.current.snap);
    settleTo(i <= 0 ? "closed" : OPEN[i - 1]);
  };

  const index = Math.max(0, OPEN.indexOf(resting));
  return (
    <div ref={rootRef} className={[s.root, className].filter(Boolean).join(" ")} style={style} onKeyDown={onSheetKey}>
      <div ref={sheetRef} className={s.sheet} role="dialog" aria-label="Sheet">
        <div className={s.head} onClick={(e) => e.target === e.currentTarget && raise()}>
          <div
            ref={gripRef}
            className={s.grip}
            role="slider"
            tabIndex={0}
            aria-label="Sheet height"
            aria-orientation="vertical"
            aria-controls={bodyId}
            aria-valuemin={1}
            aria-valuemax={OPEN.length}
            aria-valuenow={index + 1}
            aria-valuetext={SPOKEN[resting]}
            onKeyDown={onGripKey}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <span className={s.handle}>
              <span className={s.aurora} />
            </span>
          </div>
        </div>
        <div ref={bodyRef} className={s.body} id={bodyId}>{children}</div>
      </div>
      {(resting === "half" || resting === "full") && (
        <button
          ref={thumbRef}
          type="button"
          className={s.thumb}
          aria-label="Lower sheet"
          onClick={(e) => e.detail === 0 && step(-1)}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <svg className={s.chevron} viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 6 7-6" /></svg>
        </button>
      )}
    </div>
  );
});

export default PlumpSheet;
