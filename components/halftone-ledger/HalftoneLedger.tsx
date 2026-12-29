// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import "./HalftoneLedger.css";
import "../../tokens.css";

export interface HalftoneLedgerProps {
  /** Label printed on the bar. */
  title?: string;
  /** Number of steps. */
  steps?: number;
  /** Steps done. */
  done?: number;
  /** Increase this number to complete the next step. */
  advance?: number;
  /** Called with the new count. */
  onChange?: (done: number) => void;
  className?: string;
}

const S = 6, D = S / Math.SQRT2;
const WAVE = 380, STIFF = 260, DAMP = 21;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/* dot radius for a coverage between 0 and 1 */
function radius(p: number) {
  p = clamp(p, 0, 1.08);
  if (p < .02) return .6;
  if (p < .785) return Math.max(.6, S * Math.sqrt(p / Math.PI));
  return 3 + (p - .785) / .215 * 1.4;
}

export function HalftoneLedger({
  title = "Setup",
  steps = 5,
  done = 2,
  advance = 0,
  onChange,
  className,
}: HalftoneLedgerProps) {
  const n = Math.max(1, Math.round(steps));
  const [val, setVal] = useState(() => clamp(Math.round(done), 0, n));
  const [sealed, setSealed] = useState(false);
  const [pressed, setPressed] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const eng = useRef({
    w: 0, h: 0, cols: 0,
    p: new Float32Array(0), v: new Float32Array(0), tgt: new Float32Array(0),
    to: 0, dir: 1, t0: 0, rel: 0, last: 0, raf: 0,
    val, n, reduce: false, sealed: false, accent: "", ink: "",
  });
  eng.current.n = n;

  const draw = (now: number) => {
    const e = eng.current, cv = cvRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx || !e.w) return;
    const { w, h } = e;
    ctx.setTransform(cv.width / w, 0, 0, cv.width / w, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = e.accent;
    ctx.beginPath();
    for (let a = 0; a < e.cols; a++) {
      const x = a * D, p = e.p[a];
      if (p >= .999) { ctx.rect(x - D / 2, 0, D + .5, h); continue; }
      const R = radius(p);
      for (let b = 0; b * D <= h + D; b++) {
        if ((a + b) & 1) continue;
        const y = b * D;
        ctx.moveTo(x + R, y); ctx.arc(x, y, R, 0, Math.PI * 2);
      }
    }
    ctx.fill();
    /* the roller */
    if (e.rel < e.cols && now >= e.t0) {
      ctx.fillStyle = e.ink;
      ctx.fillRect((now - e.t0) / WAVE * w - 1, 0, 2, h);
    }
  };

  const frame = (now: number) => {
    const e = eng.current;
    e.raf = 0;
    const dt = Math.min(.032, Math.max(0, (now - e.last) / 1000));
    e.last = now;
    /* columns the roller has passed take the new target, after a small counter-move */
    if (now >= e.t0 && e.rel < e.cols) {
      const upTo = Math.min(e.cols, Math.floor((now - e.t0) / WAVE * e.cols) + 1);
      for (let a = e.rel; a < upTo; a++) {
        e.v[a] -= e.dir * (.5 + 2 * Math.abs(e.to - e.p[a]));
        e.tgt[a] = e.to;
      }
      e.rel = upTo;
      if (e.rel >= e.cols && e.to >= 1 && !e.sealed) {
        e.sealed = true;
        setSealed(true);
        cvRef.current?.animate(
          [{ transform: "translate(0,0)" }, { transform: "translate(2px,1px)", offset: .35 }, { transform: "translate(0,0)" }],
          { duration: 180, easing: "cubic-bezier(.22,1,.36,1)" },
        );
      }
    }
    let moving = e.rel < e.cols;
    for (let a = 0; a < e.cols; a++) {
      const d = e.tgt[a] - e.p[a];
      if (Math.abs(d) < .001 && Math.abs(e.v[a]) < .01) { e.p[a] = e.tgt[a]; e.v[a] = 0; continue; }
      e.v[a] += (d * STIFF - e.v[a] * DAMP) * dt;
      e.p[a] += e.v[a] * dt;
      moving = true;
    }
    draw(now);
    if (moving) e.raf = requestAnimationFrame(frame);
  };
  const kick = () => { const e = eng.current; if (!e.raf) { e.last = performance.now(); e.raf = requestAnimationFrame(frame); } };

  /* send the roller across toward a new coverage */
  const sweep = (to: number, delay: number) => {
    const e = eng.current;
    if (to < 1 && e.sealed) { e.sealed = false; setSealed(false); }
    e.dir = to >= e.to ? 1 : -1;
    e.to = to;
    if (e.reduce) {
      e.p.fill(to); e.tgt.fill(to); e.v.fill(0); e.rel = e.cols;
      if (to >= 1 && !e.sealed) { e.sealed = true; setSealed(true); }
      draw(0);
      return;
    }
    e.t0 = performance.now() + delay;
    e.rel = 0;
    kick();
  };

  const size = () => {
    const e = eng.current, el = rootRef.current, cv = cvRef.current;
    if (!el || !cv || el.clientWidth === e.w) return false;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    e.w = el.clientWidth; e.h = el.clientHeight;
    cv.width = Math.round(e.w * dpr); cv.height = Math.round(e.h * dpr);
    e.cols = Math.ceil(e.w / D) + 2;
    e.p = new Float32Array(e.cols).fill(e.to);
    e.tgt = new Float32Array(e.cols).fill(e.to);
    e.v = new Float32Array(e.cols);
    e.rel = e.cols;
    return true;
  };

  useEffect(() => {
    const e = eng.current, el = rootRef.current;
    if (!el) return;
    e.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cs = getComputedStyle(el);
    e.accent = cs.getPropertyValue("--hl-accent").trim();
    e.ink = cs.getPropertyValue("--hl-ink").trim();
    size();
    draw(0);
    sweep(e.val / e.n, 200);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => { if (size()) draw(performance.now()); });
      ro.observe(el);
    }
    return () => { ro?.disconnect(); cancelAnimationFrame(e.raf); e.raf = 0; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (k: number, notify: boolean) => {
    const e = eng.current;
    k = clamp(Math.round(k), 0, e.n);
    const to = k / e.n;
    if (k !== e.val) { e.val = k; setVal(k); if (notify) onChange?.(k); }
    if (to !== e.to) sweep(to, 0);
  };

  /* follow the props after the first render */
  const first = useRef(true);
  useEffect(() => { if (!first.current) go(done, false); }, [done, n]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const e = eng.current;
    go(e.val >= e.n ? 0 : e.val + 1, true);
  }, [advance]); // eslint-disable-line react-hooks/exhaustive-deps

  const drag = useRef(false);
  const fromX = (ev: ReactPointerEvent<HTMLDivElement>) => {
    const r = ev.currentTarget.getBoundingClientRect();
    return clamp((ev.clientX - r.left) / (r.width || 1), 0, 1) * eng.current.n;
  };
  /* a finger waits: it commits on a tap or once it moves sideways, so a scroll changes nothing */
  const wait = useRef<{ x: number; y: number } | null>(null);
  const [flip, setFlip] = useState(false);
  const touchGo = (ev: ReactPointerEvent<HTMLDivElement>) => {
    const k = fromX(ev);
    setFlip(k > eng.current.n * .6); /* the count swaps sides so the finger never covers it */
    go(k, true);
  };
  const release = () => { drag.current = false; wait.current = null; setPressed(false); setFlip(false); };
  const up = (ev: ReactPointerEvent<HTMLDivElement>) => { if (wait.current) go(fromX(ev), true); release(); };
  const onKey = (ev: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, number> = {
      ArrowRight: val + 1, ArrowUp: val + 1, ArrowLeft: val - 1, ArrowDown: val - 1,
      Home: 0, End: n, Enter: val >= n ? 0 : n, " ": val >= n ? 0 : n,
    };
    if (ev.key in map) { ev.preventDefault(); go(map[ev.key], true); }
  };

  const shown = Math.min(val, n);
  const face = (
    <span className="maito-halftone-ledger-face">
      <span className="maito-halftone-ledger-label">{title}</span>
      <span className="maito-halftone-ledger-value">
        <span className="maito-halftone-ledger-num">
          <span className="maito-halftone-ledger-strip" style={{ transform: `translateY(${-shown * 100 / (n + 1)}%)` }}>
            {Array.from({ length: n + 1 }, (_, k) => <span key={k} className="maito-halftone-ledger-digit">{k}</span>)}
          </span>
        </span>
        /{n}
      </span>
    </span>
  );

  return (
    <div
      ref={rootRef}
      className={["maito-halftone-ledger-root", sealed ? "maito-halftone-ledger-sealed" : "", pressed ? "maito-halftone-ledger-pressed" : "", flip ? "maito-halftone-ledger-flip" : "", className ?? ""].filter(Boolean).join(" ")}
      role="slider"
      tabIndex={0}
      aria-label={title}
      aria-valuemin={0}
      aria-valuemax={n}
      aria-valuenow={shown}
      aria-valuetext={shown >= n ? "done" : `${shown} of ${n}`}
      onPointerDown={ev => {
        setPressed(true);
        if (ev.pointerType === "touch") { wait.current = { x: ev.clientX, y: ev.clientY }; return; }
        drag.current = true; ev.currentTarget.setPointerCapture(ev.pointerId); go(fromX(ev), true);
      }}
      onPointerMove={ev => {
        const w = wait.current;
        if (w) {
          const dx = Math.abs(ev.clientX - w.x);
          if (dx < 8 || dx < Math.abs(ev.clientY - w.y)) return;
          wait.current = null; drag.current = true; ev.currentTarget.setPointerCapture(ev.pointerId);
        }
        if (!drag.current) return;
        if (ev.pointerType === "touch") touchGo(ev); else go(fromX(ev), true);
      }}
      onPointerUp={up}
      onPointerCancel={release}
      onKeyDown={onKey}
    >
      <canvas ref={cvRef} className="maito-halftone-ledger-canvas" aria-hidden="true" />
      <span className="maito-halftone-ledger-print" aria-hidden="true">{face}</span>
      <span className="maito-halftone-ledger-aurora" aria-hidden="true">{face}</span>
    </div>
  );
}
