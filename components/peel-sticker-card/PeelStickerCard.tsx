// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import "./PeelStickerCard.css";
import "../../tokens.css";

const P = "maito-peel-sticker-card";

export type PeelStickerCardProps = {
  /** Text printed on the sticker. */
  label?: string;
  /** How far the resting corner curls up, in pixels. */
  curl?: number;
  className?: string;
};

/* sticker side and clipper side, in px (the CSS uses the same numbers) */
const W = 208;
const L = 640;
const STIFF = 120;
const DAMP = 18;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/* resting corner point: offset past the rounded corner so a small curl still shows */
const restPoint = (curl: number, hover: boolean) => {
  const k = Math.min(40, Math.max(0, curl)) + (hover ? 6 : 0);
  return { x: W - k - 9, y: W - k * 0.9 - 9 };
};

/* The fold: the corner (W, W) is carried to (px, py). The crease is the bisector of the two points.
   Two rotated clip boxes keep the half past the crease; the second one holds the sticker mirrored. */
function fold(px: number, py: number, restD: number) {
  const dx = Math.min(px, W) - W, dy = Math.min(py, W) - W;
  const d = Math.hypot(dx, dy);
  const flat = d < 0.6;
  const nx = flat ? -Math.SQRT1_2 : dx / d, ny = flat ? -Math.SQRT1_2 : dy / d;
  const mx = flat ? W : W + dx / 2, my = flat ? W : W + dy / 2;
  const th = Math.atan2(ny, nx);
  const mn = mx * nx + my * ny;
  const un = `translate(0px,${L / 2}px) rotate(${(-th).toFixed(4)}rad) translate(${(-mx).toFixed(2)}px,${(-my).toFixed(2)}px)`;
  const mirror = `matrix(${(1 - 2 * nx * nx).toFixed(5)},${(-2 * nx * ny).toFixed(5)},${(-2 * nx * ny).toFixed(5)},${(1 - 2 * ny * ny).toFixed(5)},${(2 * mn * nx).toFixed(2)},${(2 * mn * ny).toFixed(2)})`;
  const t = clamp01((d - W * 1.1) / W);
  return {
    clip: `translate(${mx.toFixed(2)}px,${my.toFixed(2)}px) rotate(${th.toFixed(4)}rad) translate(0px,${-L / 2}px)`,
    front: un,
    back: `${un} ${mirror}`,
    /* the whole sticker is past the crease: nothing is left on the slot */
    gone: -mx * nx - my * ny < 0 && (W - mx) * nx - my * ny < 0 && -mx * nx + (W - my) * ny < 0,
    flap: flat ? "0" : (1 - t * t * (3 - 2 * t)).toFixed(3),
    aurora: clamp01((d - restD - 10) / 40).toFixed(3),
    /* the soft shadow under the sticker leaves with it */
    shadow: (1 - clamp01((d - restD) / (W * 1.3))).toFixed(3),
  };
}

export function PeelStickerCard({ label = "Peel", curl = 11, className = "" }: PeelStickerCardProps) {
  const [peeled, setPeeled] = useState(false);
  const [said, setSaid] = useState("");
  const btn = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLSpanElement>(null);
  const clipA = useRef<HTMLSpanElement>(null);
  const clipB = useRef<HTMLSpanElement>(null);
  const front = useRef<HTMLSpanElement>(null);
  const back = useRef<HTMLSpanElement>(null);
  const aurora = useRef<HTMLSpanElement>(null);
  const shadow = useRef<HTMLSpanElement>(null);

  const rest0 = restPoint(curl, false);
  const sim = useRef({
    x: rest0.x, y: rest0.y, vx: 0, vy: 0, tx: rest0.x, ty: rest0.y,
    raf: 0, last: 0, timer: 0, peeled: false, hover: false, curl, skipClick: false,
    drag: null as null | { sx: number; sy: number; x0: number; y0: number; moved: boolean; t: number; lx: number; ly: number; vx: number; vy: number },
  });

  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const paint = () => {
    const s = sim.current;
    const r = restPoint(s.curl, false);
    const f = fold(s.x, s.y, Math.hypot(W - r.x, W - r.y));
    if (!clipA.current || !clipB.current || !front.current || !back.current || !aurora.current || !shadow.current) return;
    shadow.current.style.opacity = f.shadow;
    clipA.current.style.transform = clipB.current.style.transform = f.clip;
    clipA.current.style.visibility = f.gone ? "hidden" : "visible";
    clipB.current.style.opacity = f.flap;
    front.current.style.transform = f.front;
    back.current.style.transform = f.back;
    aurora.current.style.opacity = f.aurora;
  };

  const step = (now: number) => {
    const s = sim.current;
    s.raf = 0;
    let dt = Math.min(0.032, (now - s.last) / 1000);
    s.last = now;
    while (dt > 0) {
      const h = Math.min(dt, 0.004);
      s.vx += (STIFF * (s.tx - s.x) - DAMP * s.vx) * h;
      s.vy += (STIFF * (s.ty - s.y) - DAMP * s.vy) * h;
      s.x += s.vx * h;
      s.y += s.vy * h;
      dt -= h;
    }
    if (Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) < 0.2 && Math.abs(s.vx) + Math.abs(s.vy) < 3) {
      s.x = s.tx;
      s.y = s.ty;
      s.vx = s.vy = 0;
    } else s.raf = requestAnimationFrame(step);
    paint();
  };

  /* move toward a point from wherever the corner is now, keeping its speed */
  const go = (tx: number, ty: number) => {
    const s = sim.current;
    s.tx = tx;
    s.ty = ty;
    if (reduced()) {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      s.x = tx;
      s.y = ty;
      s.vx = s.vy = 0;
      return paint();
    }
    if (!s.raf) {
      s.last = performance.now();
      s.raf = requestAnimationFrame(step);
    }
  };
  const goRest = () => {
    const r = restPoint(sim.current.curl, sim.current.hover);
    go(r.x, r.y);
  };
  /* carry the corner along its current direction until the whole sticker has left the slot */
  const goOff = () => {
    const s = sim.current;
    const dx = Math.min(s.x, W) - W, dy = Math.min(s.y, W) - W, d = Math.hypot(dx, dy);
    const nx = d > 8 ? dx / d : -Math.SQRT1_2, ny = d > 8 ? dy / d : -Math.SQRT1_2;
    const far = 2 * W * (Math.abs(nx) + Math.abs(ny)) + 24;
    go(W + nx * far, W + ny * far);
  };
  const set = (next: boolean) => {
    const s = sim.current;
    window.clearTimeout(s.timer);
    s.peeled = next;
    setPeeled(next);
    setSaid(next ? "Sticker peeled" : "Sticker stuck");
  };
  const toggle = () => {
    const s = sim.current;
    if (s.peeled) {
      set(false);
      return goRest();
    }
    set(true);
    if (reduced()) return goOff();
    /* anticipation: the corner tucks flat, then the peel sweeps */
    go(W, W);
    s.timer = window.setTimeout(goOff, 110);
  };

  useEffect(() => {
    const s = sim.current;
    s.curl = curl;
    if (!s.peeled && !s.drag?.moved) goRest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curl]);
  useEffect(() => {
    const s = sim.current;
    return () => {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      window.clearTimeout(s.timer);
    };
  }, []);

  const rubber = (x: number, y: number) => {
    body.current?.style.setProperty("--psc-rx", `${x.toFixed(2)}px`);
    body.current?.style.setProperty("--psc-ry", `${y.toFixed(2)}px`);
  };
  const press = (on: boolean) => btn.current && (btn.current.dataset.press = String(on));

  const onDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const s = sim.current;
    s.skipClick = false;
    press(true);
    if (s.peeled || reduced()) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    s.drag = { sx: e.clientX, sy: e.clientY, x0: 0, y0: 0, moved: false, t: e.timeStamp, lx: e.clientX, ly: e.clientY, vx: 0, vy: 0 };
  };
  const onMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const s = sim.current, g = s.drag;
    if (!g) return;
    if (!g.moved) {
      if (Math.hypot(e.clientX - g.sx, e.clientY - g.sy) < 4) return;
      /* grab the corner where it is now, even mid-flight */
      g.moved = true;
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      window.clearTimeout(s.timer);
      g.sx = e.clientX;
      g.sy = e.clientY;
      g.x0 = Math.min(s.x, W);
      g.y0 = Math.min(s.y, W);
      e.currentTarget.dataset.drag = "true";
    }
    const rx = g.x0 + e.clientX - g.sx, ry = g.y0 + e.clientY - g.sy;
    s.x = Math.min(rx, W);
    s.y = Math.min(ry, W);
    /* past the corner the sticker cannot peel: the body gives a little, with resistance */
    const ox = rx - s.x, oy = ry - s.y;
    rubber((ox * 0.22) / (1 + ox / 90), (oy * 0.22) / (1 + oy / 90));
    const dt = e.timeStamp - g.t;
    if (dt > 0) {
      g.vx += (((e.clientX - g.lx) / dt) * 1000 - g.vx) * 0.5;
      g.vy += (((e.clientY - g.ly) / dt) * 1000 - g.vy) * 0.5;
      g.t = e.timeStamp;
      g.lx = e.clientX;
      g.ly = e.clientY;
    }
    paint();
  };
  const onUp = (e: ReactPointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    const s = sim.current, g = s.drag;
    press(false);
    s.drag = null;
    if (!g) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (!g.moved) return;
    s.skipClick = true;
    e.currentTarget.dataset.drag = "false";
    rubber(0, 0);
    /* keep the hand's speed on release */
    const sp = Math.hypot(g.vx, g.vy), cap = sp > 2600 ? 2600 / sp : 1;
    s.vx = g.vx * cap;
    s.vy = g.vy * cap;
    const dx = s.x - W, dy = s.y - W, d = Math.hypot(dx, dy);
    const away = d > 1 ? (g.vx * dx + g.vy * dy) / d : 0;
    if (!cancelled && (d > W * 0.5 || (d > 24 && away > 700))) {
      set(true);
      goOff();
    } else goRest();
  };
  const onHover = (e: ReactPointerEvent<HTMLButtonElement>, on: boolean) => {
    const s = sim.current;
    if (e.pointerType !== "mouse") return;
    s.hover = on;
    if (!on) press(false);
    if (!s.peeled && !s.drag?.moved) goRest();
  };

  const f = fold(rest0.x, rest0.y, Math.hypot(W - rest0.x, W - rest0.y));
  const clipStyle: CSSProperties = { transform: f.clip };

  return (
    <div className={`${P} ${className}`.trim()}>
      <button
        ref={btn}
        type="button"
        className={`${P}-sticker`}
        aria-label="Peel sticker"
        aria-pressed={peeled}
        data-press="false"
        data-drag="false"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={(e) => onUp(e, false)}
        onPointerCancel={(e) => onUp(e, true)}
        onPointerEnter={(e) => onHover(e, true)}
        onPointerLeave={(e) => onHover(e, false)}
        onClick={() => {
          if (sim.current.skipClick) return void (sim.current.skipClick = false);
          toggle();
        }}
      >
        <span className={`${P}-grip`} />
        <span className={`${P}-slot`} />
        <span ref={body} className={`${P}-body`}>
          <span ref={shadow} className={`${P}-shadow`} style={{ opacity: f.shadow }} />
          <span ref={clipA} className={`${P}-clip`} style={clipStyle}>
            <span ref={front} className={`${P}-front`} style={{ transform: f.front }}>
              <span className={`${P}-label`}>{label}</span>
            </span>
          </span>
          <span ref={clipB} className={`${P}-clip`} style={{ ...clipStyle, opacity: f.flap }}>
            <span ref={back} className={`${P}-back`} style={{ transform: f.back }}>
              <span ref={aurora} className={`${P}-aurora`} style={{ opacity: f.aurora }} />
            </span>
          </span>
        </span>
      </button>
      <span className={`${P}-live`} aria-live="polite">{said}</span>
    </div>
  );
}
