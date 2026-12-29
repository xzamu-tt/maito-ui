// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";
import "./PeachSplitter.css";
import "../../tokens.css";

export type PeachSplitterProps = {
  /** The hidden value between the halves. */
  secret?: string;
  /** Text on the pill. */
  label?: string;
  /** Seconds the pill stays open after a tap or Enter. */
  openTime?: number;
  className?: string;
};

const P = "maito-peach-splitter-";

type Els = { root: HTMLDivElement; pill: HTMLDivElement; secret: HTMLDivElement; halfL: HTMLSpanElement; halfR: HTMLSpanElement; shadeL: HTMLSpanElement; shadeR: HTMLSpanElement; faceL: HTMLSpanElement; faceR: HTMLSpanElement; live: HTMLParagraphElement };
type Opts = { secret: string; openTime: number };

/* One spring drives both halves toward the open amount set by hold or keys; the loop stops at rest. */
function engine(e: Els, opt: Opts) {
  const { root, pill, secret, halfL, halfR, shadeL, shadeR, faceL, faceR, live } = e;
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const s = { held: false, timed: false, stretch: 0, x: 0, v: 0 };
  let raf = 0, last = 0, timer = 0, travel = 60, wasOpen = false;

  /* the gap fits the secret, inside the room the root leaves */
  function measure() {
    const need = secret.offsetWidth / 2 + 14;
    const room = (root.clientWidth - pill.offsetWidth) / 2 / 1.3;
    travel = Math.max(24, Math.min(need, room));
  }
  const target = () => (s.held ? 1 + s.stretch : s.timed ? 1 : 0);

  function paint() {
    const open = Math.max(0, s.x);
    const d = open * travel;
    const squash = 1 + Math.min(0, s.x) * 0.3; /* below zero the halves press into the seam */
    const tilt = Math.max(-6, Math.min(6, s.v * 0.8)); /* lean with speed, flat at rest */
    halfL.style.transform = shadeL.style.transform = `translate(${-d}px, 0) rotate(${-tilt}deg) scaleX(${squash})`;
    halfR.style.transform = shadeR.style.transform = `translate(${d}px, 0) rotate(${tilt}deg) scaleX(${squash})`;
    faceL.style.opacity = faceR.style.opacity = String(Math.min(1, Math.max(0, (open - 0.05) / 0.3)));
    const isOpen = open > 0.55;
    if (isOpen !== wasOpen) {
      wasOpen = isOpen;
      pill.dataset.open = String(isOpen);
      pill.setAttribute("aria-pressed", String(isOpen));
      live.textContent = isOpen ? "Revealed " + opt.secret : "";
    }
  }

  function tick(now: number) {
    const t = target();
    const dt = Math.min(0.032, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    const closing = t < s.x;
    const k = closing ? 260 : 150, c = closing ? 16 : 17;
    s.v += (k * (t - s.x) - c * s.v) * dt;
    s.x += s.v * dt;
    if (Math.abs(t - s.x) < 0.001 && Math.abs(s.v) < 0.01) {
      s.x = t;
      s.v = 0;
      raf = 0;
      last = 0;
    } else raf = requestAnimationFrame(tick);
    paint();
  }
  function go() {
    if (reduce()) {
      cancelAnimationFrame(raf);
      raf = 0;
      s.x = target() > 0 ? 1 : 0;
      s.v = 0;
      paint();
    } else if (!raf) raf = requestAnimationFrame(tick);
  }
  /* anticipation: a closed pill first presses inward, then splits */
  function open() {
    measure();
    if (s.x < 0.05 && Math.abs(s.v) < 0.5) s.v = -2.2;
    go();
  }

  /* a finger covers the gap, so a tap latches it open; a mouse or a long touch holds it */
  let startX = 0, startY = 0, pid: number | null = null, touch = false, tap = false, wait = 0;
  const hold = () => {
    tap = false;
    s.held = true;
    s.stretch = 0;
    open();
  };
  const latch = (on: boolean) => {
    clearTimeout(timer);
    s.timed = on;
    if (!on) return go();
    timer = window.setTimeout(() => { s.timed = false; go(); }, opt.openTime * 1000);
    open();
  };
  const down = (ev: PointerEvent) => {
    if (pid !== null) return;
    pid = ev.pointerId;
    startX = ev.clientX;
    startY = ev.clientY;
    touch = ev.pointerType === "touch";
    pill.setPointerCapture(pid);
    /* a short wait keeps the value hidden when the finger is only scrolling past */
    if (touch) { tap = true; wait = window.setTimeout(hold, 260); }
    else hold();
  };
  const move = (ev: PointerEvent) => {
    if (ev.pointerId !== pid) return;
    if (tap && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 10) {
      tap = false;
      clearTimeout(wait);
    }
    if (!s.held) return;
    const a = Math.abs(ev.clientX - startX) / travel;
    s.stretch = (0.25 * a) / (a + 1); /* pulling sideways stretches the gap, with resistance */
    go();
  };
  const release = (ev: PointerEvent) => {
    if (ev.pointerId !== pid) return;
    pid = null;
    clearTimeout(wait);
    const tapped = tap && ev.type === "pointerup";
    tap = false;
    s.held = false;
    s.stretch = 0;
    if (tapped) latch(!s.timed);
    else go();
  };
  const menu = (ev: Event) => { if (touch) ev.preventDefault(); };
  const keyDown = (ev: KeyboardEvent) => {
    if (ev.key === " ") {
      ev.preventDefault();
      if (!ev.repeat) { s.held = true; open(); }
    } else if (ev.key === "Enter") {
      ev.preventDefault();
      latch(true);
    } else if (ev.key === "Escape") {
      clearTimeout(timer);
      s.timed = false;
      s.held = false;
      go();
    }
  };
  const keyUp = (ev: KeyboardEvent) => { if (ev.key === " ") { s.held = false; go(); } };
  const blur = () => { if (pid === null) { s.held = false; go(); } };

  pill.addEventListener("pointerdown", down);
  pill.addEventListener("pointermove", move);
  pill.addEventListener("pointerup", release);
  pill.addEventListener("pointercancel", release);
  pill.addEventListener("keydown", keyDown);
  pill.addEventListener("keyup", keyUp);
  pill.addEventListener("blur", blur);
  pill.addEventListener("contextmenu", menu);
  paint();

  return () => {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    clearTimeout(wait);
    pill.removeEventListener("pointerdown", down);
    pill.removeEventListener("pointermove", move);
    pill.removeEventListener("pointerup", release);
    pill.removeEventListener("pointercancel", release);
    pill.removeEventListener("keydown", keyDown);
    pill.removeEventListener("keyup", keyUp);
    pill.removeEventListener("blur", blur);
    pill.removeEventListener("contextmenu", menu);
  };
}

export function PeachSplitter({ secret = "4F9A-K27Q", label = "API key", openTime = 8, className = "" }: PeachSplitterProps) {
  const hintId = useId();
  const refs = {
    root: useRef<HTMLDivElement>(null),
    pill: useRef<HTMLDivElement>(null),
    secret: useRef<HTMLDivElement>(null),
    halfL: useRef<HTMLSpanElement>(null),
    halfR: useRef<HTMLSpanElement>(null),
    shadeL: useRef<HTMLSpanElement>(null),
    shadeR: useRef<HTMLSpanElement>(null),
    faceL: useRef<HTMLSpanElement>(null),
    faceR: useRef<HTMLSpanElement>(null),
    live: useRef<HTMLParagraphElement>(null),
  };
  const opt = useRef<Opts>({ secret, openTime });
  opt.current.secret = secret;
  opt.current.openTime = openTime;

  useEffect(() => {
    const els = Object.fromEntries(Object.entries(refs).map(([k, r]) => [k, r.current]));
    if (Object.values(els).some((x) => !x)) return;
    return engine(els as unknown as Els, opt.current);
  }, []);

  const mid = (secret.length - 1) / 2;

  return (
    <div ref={refs.root} className={`maito-peach-splitter ${className}`}>
      <div
        ref={refs.pill}
        className={P + "pill"}
        role="button"
        tabIndex={0}
        aria-pressed="false"
        aria-label={label}
        aria-describedby={hintId}
        data-open="false"
      >
        <span className={P + "sizer"} aria-hidden="true">{label}</span>
        <span ref={refs.shadeL} className={`${P}shade ${P}shade-l`} aria-hidden="true" />
        <span ref={refs.shadeR} className={`${P}shade ${P}shade-r`} aria-hidden="true" />
        <div ref={refs.secret} className={P + "secret"} aria-hidden="true">
          {[...secret].map((ch, i) => (
            <span key={i} className={P + "char"} style={{ "--ps-d": Math.round(Math.abs(i - mid) * 30) + "ms" } as CSSProperties}>
              {ch === " " ? " " : ch}
            </span>
          ))}
        </div>
        <span ref={refs.halfL} className={`${P}half ${P}half-l`} aria-hidden="true">
          <span className={P + "text"}>{label}</span>
          <span ref={refs.faceL} className={P + "face"} />
        </span>
        <span ref={refs.halfR} className={`${P}half ${P}half-r`} aria-hidden="true">
          <span className={P + "text"}>{label}</span>
          <span ref={refs.faceR} className={P + "face"} />
        </span>
      </div>
      <p id={hintId} className={P + "sr"}>Tap to open and tap to close, or hold to peek. Enter keeps it open.</p>
      <p ref={refs.live} className={P + "sr"} aria-live="polite" />
    </div>
  );
}
