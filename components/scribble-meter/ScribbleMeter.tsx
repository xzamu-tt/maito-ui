// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import "./ScribbleMeter.css";
import "../../tokens.css";

export type ScribbleShape = "drop" | "sun" | "cloud";

export interface ScribbleMeterProps {
  /** Starting value, 0 to 10. */
  value?: number;
  /** Outline the visitor colors in. */
  shape?: ScribbleShape;
  /** Called with the new value after every change. */
  onChange?: (value: number) => void;
}

const P = "maito-scribble-meter";
const MAX = 10;
const STEP = 90; // screen px of rubbing per point
const MIN_GAP = 60; // ms between two points while rubbing
const PRESS = 0.97;
const NUMS = Array.from({ length: MAX + 1 }, (_, i) => i);

type ShapeDef = { d: string; bands: number[]; rays?: string };

const SHAPES: Record<ScribbleShape, ShapeDef> = {
  drop: {
    d: "M100 14C118 50 158 84 158 120C158 153 132 176 100 176C68 176 42 153 42 120C42 84 82 50 100 14Z",
    bands: [92, 156, 70],
  },
  sun: {
    d: "M100 64C130 64 154 88 154 118C154 148 130 172 100 172C70 172 46 148 46 118C46 88 70 64 100 64Z",
    bands: [92, 152, 74],
    rays: [200, 230, 260, 290, 320, 350, 170, 10]
      .map((a, i) => {
        const t = (a * Math.PI) / 180;
        const r0 = 63;
        const r1 = i % 2 ? 76 : 82;
        const f = (n: number) => Math.round(n * 10) / 10;
        return `M${f(100 + Math.cos(t) * r0)} ${f(118 + Math.sin(t) * r0)}L${f(100 + Math.cos(t) * r1 + 1)} ${f(118 + Math.sin(t) * r1)}`;
      })
      .join(""),
  },
  cloud: {
    d: "M58 176C30 177 22 142 46 132C40 100 78 88 93 106C100 74 148 72 152 106C180 100 190 142 166 152C170 168 158 178 140 176Z",
    bands: [116, 164, 96],
  },
};

/* seeded PRNG: the same hatching on server and client */
function rng(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f1 = (n: number) => Math.round(n * 10) / 10;
const clamp = (v: number) => Math.min(MAX, Math.max(0, Math.round(v)));

/* parallel pencil strokes across the whole box; the mask keeps them inside */
function hatch(r: () => number, angle: number, spacing: number, offset: number, reach: number) {
  let d = "";
  for (let s = -150 + offset; s < 150; s += spacing) {
    const a = ((angle + (r() - 0.5) * 5) * Math.PI) / 180;
    const dx = Math.cos(a);
    const dy = -Math.sin(a);
    const cx = 100 + Math.sin(a) * s;
    const cy = 104 + Math.cos(a) * s;
    const t0 = -reach - r() * 60;
    const t1 = reach * (0.4 + r() * 0.6) + r() * 40;
    const bend = (r() - 0.5) * 2.4;
    const mt = (t0 + t1) / 2;
    d += `M${f1(cx + dx * t0)} ${f1(cy + dy * t0)}Q${f1(cx + dx * mt + bend)} ${f1(cy + dy * mt - bend)} ${f1(cx + dx * t1)} ${f1(cy + dy * t1)}`;
  }
  return d;
}

/* a wide pressure band made of short dense strokes, like the T. rex stripes */
function band(r: () => number, y: number) {
  let d = "";
  const tilt = Math.tan((-7 * Math.PI) / 180);
  for (let x = 24; x < 178; x += 2.4 + r() * 0.8) {
    const yc = y + (x - 100) * tilt + (r() - 0.5) * 1.6;
    const h = 5 + r() * 2;
    d += `M${f1(x - h)} ${f1(yc + h)}L${f1(x + h)} ${f1(yc - h)}`;
  }
  return d;
}

type Layer = { d: string; tone: "fill" | "strong"; w: number };

function buildLayers(shape: ScribbleShape): Layer[] {
  const def = SHAPES[shape];
  const r = rng(shape.length * 7907 + 13);
  const layers: Layer[] = [];
  for (let i = 0; i < 4; i++) layers.push({ d: hatch(r, 45 + (r() - 0.5) * 14, 8, i * 2, 150), tone: "fill", w: 1.5 });
  for (let i = 0; i < 4; i++) layers.push({ d: hatch(r, 45 + (r() - 0.5) * 16, 9.5, i * 2.4 + 1, 70), tone: "strong", w: 1.1 });
  layers.push({ d: band(r, def.bands[0]) + band(r, def.bands[1]), tone: "strong", w: 1.7 });
  layers.push({ d: band(r, def.bands[2]) + hatch(r, -45, 6.5, 0, 110), tone: "strong", w: 1.2 });
  return layers;
}

export function ScribbleMeter({ value = 4, shape = "drop", onChange }: ScribbleMeterProps) {
  const [v, setV] = useState(() => clamp(value));
  const [erasing, setErasing] = useState(false);
  const [said, setSaid] = useState("");
  const uid = useId().replace(/:/g, "");
  const vRef = useRef(v);
  const bodyRef = useRef<SVGGElement | null>(null);
  const layerRefs = useRef<(SVGPathElement | null)[]>([]);
  const rub = useRef({ id: -1, x: 0, y: 0, acc: 0, over: 0, moved: 0, last: 0, tap: 0 });
  const spring = useRef({ x: 1, v: 0, target: 1, raf: 0, t: 0, still: false });
  const eraseTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const def = SHAPES[shape];
  const layers = useMemo(() => buildLayers(shape), [shape]);

  /* squash and stretch around the base of the shape */
  const paint = (x: number) => {
    const g = bodyRef.current;
    if (g) g.setAttribute("transform", `translate(100 176) scale(${(1 + (1 - x) * 0.6).toFixed(4)} ${x.toFixed(4)}) translate(-100 -176)`);
  };

  /* one spring for press, landing and release: a new push continues from where it is */
  const run = () => {
    const s = spring.current;
    if (s.still) {
      s.x = 1;
      s.v = 0;
      paint(1);
      return;
    }
    if (s.raf) return;
    s.t = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - s.t) / 1000);
      s.t = now;
      s.v += (-300 * (s.x - s.target) - 17 * s.v) * dt;
      s.x += s.v * dt;
      if (Math.abs(s.x - s.target) < 0.0005 && Math.abs(s.v) < 0.005) {
        s.x = s.target;
        s.v = 0;
        s.raf = 0;
        paint(s.x);
        return;
      }
      paint(s.x);
      s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  };
  const push = (target: number, kick = 0) => {
    const s = spring.current;
    s.target = target;
    s.v += kick;
    run();
  };

  /* the next layer shows through while you rub, 1:1 with the distance */
  const setPending = (f: number) => {
    layerRefs.current.forEach((el, i) => {
      if (el) el.style.opacity = i === vRef.current && f > 0 ? (f * 0.6).toFixed(3) : "";
    });
  };

  useEffect(() => {
    const s = spring.current;
    s.still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      clearTimeout(eraseTimer.current);
    };
  }, []);

  useEffect(() => {
    const n = clamp(value);
    vRef.current = n;
    rub.current.acc = 0;
    setPending(0);
    setV(n);
  }, [value]);

  const commit = (n: number) => {
    const next = clamp(n);
    const prev = vRef.current;
    if (next === prev) return false;
    vRef.current = next;
    setPending(0);
    setV(next);
    const s = spring.current;
    push(s.target, next === MAX ? 1.7 : next > prev ? 0.9 : -0.7);
    onChange?.(next);
    return true;
  };

  const erase = () => {
    rub.current.acc = 0;
    if (vRef.current === 0) return;
    setErasing(true);
    clearTimeout(eraseTimer.current);
    eraseTimer.current = setTimeout(() => setErasing(false), 520);
    commit(0);
    setSaid("0 of 10");
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    Object.assign(rub.current, { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, over: 0 });
    push(PRESS);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = rub.current;
    if (s.id !== e.pointerId) return;
    const dist = Math.hypot(e.clientX - s.x, e.clientY - s.y);
    s.x = e.clientX;
    s.y = e.clientY;
    s.moved += dist;
    if (vRef.current >= MAX) {
      /* full: extra rubbing only stretches the shape, with resistance */
      s.over += dist;
      push(1 + 0.05 * (1 - 1 / (1 + s.over / 240)));
      return;
    }
    s.acc += dist;
    const now = performance.now();
    if (s.acc >= STEP && now - s.last >= MIN_GAP) {
      s.acc -= STEP;
      s.last = now;
      commit(vRef.current + 1);
    }
    setPending(Math.min(1, s.acc / STEP));
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const s = rub.current;
    if (s.id !== e.pointerId) return;
    s.id = -1;
    s.over = 0;
    push(1);
    /* the page took the swipe: forget the half-drawn stroke */
    if (e.type === "pointercancel") {
      s.acc = 0;
      setPending(0);
    }
    if (s.moved < 6 && e.type === "pointerup") {
      const now = performance.now();
      /* double click erases with a mouse; quick finger taps keep adding */
      if (e.pointerType === "mouse" && now - s.tap < 320) {
        s.tap = 0;
        erase();
        return;
      }
      s.tap = now;
      commit(vRef.current + 1);
    }
    setSaid(`${vRef.current} of 10`);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = e.key;
    let n: number | null = null;
    if (k === "ArrowUp" || k === "ArrowRight" || k === " " || k === "Enter") n = vRef.current + 1;
    else if (k === "ArrowDown" || k === "ArrowLeft") n = vRef.current - 1;
    else if (k === "PageUp") n = vRef.current + 2;
    else if (k === "PageDown") n = vRef.current - 2;
    else if (k === "Home") n = 0;
    else if (k === "End") n = MAX;
    else if (k === "Backspace" || k === "Delete") {
      e.preventDefault();
      erase();
      return;
    }
    if (n === null) return;
    e.preventDefault();
    rub.current.acc = 0;
    if (commit(n)) setSaid(`${vRef.current} of 10`);
  };

  const mask = `${P}-m${uid}`;
  const aurora = `${P}-a${uid}`;

  return (
    <div className={P} data-erasing={erasing || undefined}>
      <div
        className={`${P}-pad`}
        role="slider"
        tabIndex={0}
        aria-label="Intensity"
        aria-valuemin={0}
        aria-valuemax={MAX}
        aria-valuenow={v}
        aria-valuetext={`${v} of 10`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
      >
        <svg className={`${P}-svg`} viewBox="0 0 200 190" aria-hidden="true">
          <defs>
            <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="190">
              <path d={def.d} fill="#fff" stroke="#000" strokeWidth="6.5" />
            </mask>
            <linearGradient id={aurora} x1="0" y1="0" x2="1" y2="1">
              <stop className={`${P}-stop-a`} offset="0" />
              <stop className={`${P}-stop-b`} offset="0.3" />
              <stop className={`${P}-stop-c`} offset="0.65" />
              <stop className={`${P}-stop-d`} offset="1" />
            </linearGradient>
          </defs>
          <g ref={bodyRef}>
            <path className={`${P}-paper`} d={def.d} />
            <g mask={`url(#${mask})`}>
              {layers.map((l, i) => (
                <path
                  key={i}
                  ref={(el) => {
                    layerRefs.current[i] = el;
                  }}
                  className={`${P}-layer`}
                  data-tone={i >= 8 ? "deep" : l.tone}
                  data-on={i < v || undefined}
                  style={{ ["--sm-d" as string]: `${(MAX - 1 - i) * 30}ms` }}
                  d={l.d}
                  strokeWidth={l.w}
                />
              ))}
            </g>
            <path className={`${P}-outline`} d={def.d + (def.rays ?? "")} />
            <path className={`${P}-aurora`} data-on={v === MAX || undefined} d={def.d + (def.rays ?? "")} stroke={`url(#${aurora})`} />
          </g>
        </svg>
      </div>
      <div className={`${P}-bar`}>
        <button
          type="button"
          className={`${P}-btn`}
          aria-label="Remove one"
          disabled={v === 0}
          onClick={() => {
            rub.current.acc = 0;
            if (commit(vRef.current - 1)) setSaid(`${vRef.current} of 10`);
          }}
        >
          −
        </button>
        <p className={`${P}-num`} aria-hidden="true">
          <span className={`${P}-window`}>
            <span className={`${P}-strip`} style={{ transform: `translateY(${-v * 1.25}em)` }}>
              {NUMS.map((n) => (
                <span key={n} className={`${P}-digit`}>
                  {n}
                </span>
              ))}
            </span>
          </span>
          <span className={`${P}-max`}>/10</span>
        </p>
        <button type="button" className={`${P}-btn`} aria-label="Erase all" disabled={v === 0} onClick={erase}>
          Clear
        </button>
      </div>
      <span className={`${P}-sr`} aria-live="polite">
        {said}
      </span>
    </div>
  );
}
