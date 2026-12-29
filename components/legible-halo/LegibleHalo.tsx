// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./LegibleHalo.css";
import "../../tokens.css";

export type HaloVariant = "soft" | "standard" | "band";

export type LegibleHaloProps = {
  /** Shape of the halo: tight per line, padded per line, or one full-width band. */
  variant?: HaloVariant;
  /** Contrast ratio the halo tries to reach, from 3 to 7. */
  target?: number;
  /** Text set over the dot field. */
  text?: string;
  /** Turns the halo on or off. */
  halo?: boolean;
  /** Each change moves the dot field to a new spot. */
  shuffle?: number;
  className?: string;
};

type Rect = { x: number; y: number; w: number; h: number };
type Reading = { raw: number; ratio: number; alpha: number };
type RGB = [number, number, number];

/* token name + fallback for each color the canvas paints with */
const TOKENS: [string, RGB][] = [
  ["bg", [255, 255, 255]],
  ["ink", [17, 17, 17]],
  ["indigo", [17, 17, 17]],
  ["accent", [17, 17, 17]],
  ["orchid", [17, 17, 17]],
  ["haze", [205, 205, 205]],
];
const BLOBS = [
  { c: 1, x: .50, y: .50, ax: .20, ay: .16, s: .00017, p: 0.0, r: .34 },
  { c: 2, x: .18, y: .28, ax: .16, ay: .22, s: .00013, p: 1.7, r: .40 },
  { c: 4, x: .86, y: .20, ax: .10, ay: .18, s: .00019, p: 3.1, r: .30 },
  { c: 3, x: .72, y: .88, ax: .20, ay: .10, s: .00015, p: 4.4, r: .38 },
  { c: 5, x: .12, y: .88, ax: .12, ay: .12, s: .00021, p: 5.5, r: .32 },
  { c: 2, x: .92, y: .55, ax: .08, ay: .20, s: .00011, p: 2.4, r: .26 },
];
const VARIANTS: Record<HaloVariant, { cap: number; padX: number; padY: number }> = {
  soft: { cap: .55, padX: 14, padY: 10 },
  standard: { cap: .85, padX: 24, padY: 18 },
  band: { cap: .95, padX: 0, padY: 22 },
};
const START = 6000;
const DRIFT = 2400;
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const lin = (c: number) => { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); };
const lum = (r: number, g: number, b: number) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export function LegibleHalo({
  variant = "standard",
  target = 4.5,
  text = "Flights to Lisbon from $480",
  halo = true,
  shuffle = 0,
  className,
}: LegibleHaloProps) {
  const goal = Math.min(7, Math.max(3, target));
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const size = useRef({ W: 0, H: 0, pitch: 12 });
  const colors = useRef<RGB[]>(TOKENS.map(t => t[1]));
  const clock = useRef(START);
  const rectsRef = useRef<Rect[]>([]);
  const optsRef = useRef({ variant, goal });
  optsRef.current = { variant, goal };

  const [rects, setRects] = useState<Rect[]>([]);
  const [reading, setReading] = useState<Reading>({ raw: 1, ratio: 1, alpha: 0 });
  const [ready, setReady] = useState(false);
  const [peek, setPeek] = useState(false);
  const byTouch = useRef(false);
  const [shown, setShown] = useState(1);
  const shownRef = useRef(1);
  const [live, setLive] = useState("");
  const [blur, setBlur] = useState(26);

  const rgb = useRef([0, 0, 0]);
  const sample = useCallback((x: number, y: number, t: number) => {
    const { W, H } = size.current;
    const pal = colors.current, paper = pal[0];
    let sw = 0, r = 0, g = 0, b = 0;
    for (const o of BLOBS) {
      const bx = (o.x + o.ax * Math.sin(t * o.s + o.p)) * W;
      const by = (o.y + o.ay * Math.cos(t * o.s * 1.3 + o.p)) * H;
      const R = o.r * W;
      const dx = (x - bx) / R, dy = (y - by) / R;
      const w = Math.exp(-(dx * dx + dy * dy) * 2.2);
      const col = pal[o.c];
      sw += w; r += col[0] * w; g += col[1] * w; b += col[2] * w;
    }
    const k = 1 / (sw + .08), intensity = Math.min(1, sw), rest = 1 - intensity;
    rgb.current[0] = r * k * intensity + paper[0] * rest;
    rgb.current[1] = g * k * intensity + paper[1] * rest;
    rgb.current[2] = b * k * intensity + paper[2] * rest;
    return intensity;
  }, []);

  const draw = useCallback((t: number) => {
    const cv = canvasRef.current, ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const { W, H, pitch } = size.current;
    ctx.clearRect(0, 0, W, H);
    const cols = Math.ceil(W / pitch), rows = Math.ceil(H / pitch);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = (i + .5) * pitch, y = (j + .5) * pitch;
      const intensity = sample(x, y, t);
      const c = rgb.current;
      ctx.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
      ctx.beginPath();
      ctx.arc(x, y, pitch * .5 * (.22 + .78 * intensity), 0, 6.2832);
      ctx.fill();
    }
  }, [sample]);

  const measure = useCallback(() => {
    const { W, H, pitch } = size.current;
    const list = rectsRef.current;
    if (!W || !list.length) return;
    const found: { l: number; c: RGB }[] = [];
    const cols = Math.ceil(W / pitch), rows = Math.ceil(H / pitch);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = (i + .5) * pitch, y = (j + .5) * pitch;
      if (!list.some(q => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h)) continue;
      sample(x, y, clock.current);
      const c = rgb.current;
      found.push({ l: lum(c[0], c[1], c[2]), c: [c[0], c[1], c[2]] });
    }
    const n = found.length;
    if (!n) return;
    found.sort((a, b) => a.l - b.l);
    const [paper, ink] = colors.current;
    const inkL = lum(ink[0], ink[1], ink[2]) + .05;
    /* light text on a dark paper (dark theme): the worst sample is the lightest one, not the darkest */
    const lightInk = inkL > lum(paper[0], paper[1], paper[2]) + .05;
    const worst = found[Math.floor((lightInk ? .95 : .05) * (n - 1))];
    const contrast = (l: number) => (lightInk ? inkL / (l + .05) : (l + .05) / inkL);
    /* luminance behind the text once the paper-colored halo sits at alpha a */
    const under = (a: number) => lum(worst.c[0] + (paper[0] - worst.c[0]) * a, worst.c[1] + (paper[1] - worst.c[1]) * a, worst.c[2] + (paper[2] - worst.c[2]) * a);
    const { variant: v, goal: g } = optsRef.current;
    let lo = 0, hi = 1;
    if (contrast(worst.l) >= g) hi = 0;
    else for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2; if (contrast(under(mid)) < g) lo = mid; else hi = mid; }
    const alpha = Math.min(VARIANTS[v].cap, hi ? hi + .02 : 0);
    const next = {
      raw: Math.round(contrast(worst.l) * 10) / 10,
      ratio: Math.round(contrast(under(alpha)) * 10) / 10,
      alpha: Math.round(alpha * 100) / 100,
    };
    setReading(p => (p.raw === next.raw && p.ratio === next.ratio && p.alpha === next.alpha ? p : next));
  }, [sample]);

  const layout = useCallback(() => {
    const stage = stageRef.current, el = textRef.current;
    if (!stage || !el) return;
    const sr = stage.getBoundingClientRect();
    const k = stage.offsetWidth ? sr.width / stage.offsetWidth : 1;
    const range = document.createRange();
    range.selectNodeContents(el);
    const lines = [...range.getClientRects()].filter(r => r.width > 1).map(r => ({ x: (r.left - sr.left) / k, y: (r.top - sr.top) / k, w: r.width / k, h: r.height / k }));
    if (!lines.length) return;
    const v = VARIANTS[optsRef.current.variant];
    const next = optsRef.current.variant === "band"
      ? (() => {
          const top = Math.min(...lines.map(l => l.y)) - v.padY;
          const bottom = Math.max(...lines.map(l => l.y + l.h)) + v.padY;
          return [{ x: -90, y: top, w: size.current.W + 180, h: bottom - top }];
        })()
      : lines.map(l => ({ x: l.x - v.padX, y: l.y - v.padY, w: l.w + v.padX * 2, h: l.h + v.padY * 2 }));
    rectsRef.current = next;
    setRects(next);
  }, []);

  /* size the canvas to the stage and read the palette from the tokens */
  useLayoutEffect(() => {
    const stage = stageRef.current, cv = canvasRef.current;
    if (!stage || !cv) return;
    const resize = () => {
      const W = stage.offsetWidth, H = stage.offsetHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      size.current = { W, H, pitch: W < 420 ? 10 : 12 };
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const ctx = cv.getContext("2d");
      if (ctx) {
        /* tokens can be color-mix() or oklch(): the browser computes each one, one painted pixel gives the channels */
        const px = document.createElement("canvas");
        px.width = px.height = 1;
        const pctx = px.getContext("2d", { willReadFrequently: true });
        colors.current = TOKENS.map(([name, fallback]) => {
          if (!pctx) return fallback;
          const probe = document.createElement("i");
          probe.style.cssText = "position:absolute;width:0;height:0;visibility:hidden";
          probe.style.color = `var(--lh-${name})`;
          stage.appendChild(probe);
          const computed = getComputedStyle(probe).color;
          probe.remove();
          pctx.clearRect(0, 0, 1, 1);
          pctx.fillStyle = computed;
          pctx.fillRect(0, 0, 1, 1);
          const d = pctx.getImageData(0, 0, 1, 1).data;
          return d[3] ? [d[0], d[1], d[2]] as RGB : fallback;
        });
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      setBlur(W < 420 ? 20 : 26);
      draw(clock.current);
      layout();
      measure();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    const t = setTimeout(() => setReady(true), reduced() ? 0 : 450);
    return () => { ro.disconnect(); clearTimeout(t); };
  }, [draw, layout, measure]);

  /* text, shape or goal changed: measure again */
  useLayoutEffect(() => { layout(); measure(); }, [text, variant, goal, layout, measure]);

  /* the field drifts once on enter and once per shuffle, then rests */
  useEffect(() => {
    if (reduced()) { clock.current += shuffle ? 4000 : 0; draw(clock.current); measure(); return; }
    const from = clock.current, t0 = performance.now();
    let raf = 0, lastMeasure = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / DRIFT), e = 1 - Math.pow(1 - k, 3);
      clock.current = from + e * 4000;
      draw(clock.current);
      if (now - lastMeasure > 250 || k === 1) { measure(); lastMeasure = now; }
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [shuffle, draw, measure]);

  const bare = !halo || peek;
  const value = !ready || bare ? reading.raw : reading.ratio;
  const ok = value >= goal - .05;

  /* the ratio rolls to its new value from wherever it is */
  useEffect(() => {
    if (reduced()) { shownRef.current = value; setShown(value); return; }
    let raf = 0;
    const step = () => {
      const d = value - shownRef.current;
      if (Math.abs(d) < .01) shownRef.current = value;
      else { shownRef.current += d * .16; raf = requestAnimationFrame(step); }
      setShown(shownRef.current);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  useEffect(() => {
    const t = setTimeout(() => setLive(bare
      ? `No halo. Contrast ${reading.raw.toFixed(1)} to 1.`
      : `Halo ${Math.round(reading.alpha * 100)} percent. Contrast ${reading.ratio.toFixed(1)} to 1.`), 400);
    return () => clearTimeout(t);
  }, [bare, variant, goal, reading.alpha, reading.raw, reading.ratio]);

  /* a tap elsewhere brings the halo back */
  useEffect(() => {
    if (!peek) return;
    const out = (e: globalThis.PointerEvent) => { if (!stageRef.current?.contains(e.target as Node)) setPeek(false); };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, [peek]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); setPeek(true); }
    else if (e.key === "Escape") setPeek(false);
  };
  const onKeyUp = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); setPeek(false); }
  };

  return (
    <div className={cx("maito-legible-halo", className)}>
      <div
        ref={stageRef}
        className={cx("maito-legible-halo-stage", peek && "maito-legible-halo-held")}
        tabIndex={0}
        role="button"
        aria-pressed={peek}
        aria-label="Hide the halo"
        /* mouse: hold. Touch: tap on and off, so the finger is not over the text while comparing */
        onPointerDown={e => { byTouch.current = e.pointerType === "touch"; if (!byTouch.current) setPeek(true); }}
        onPointerUp={e => { if (e.pointerType !== "touch") setPeek(false); }}
        onPointerCancel={e => { if (e.pointerType !== "touch") setPeek(false); }}
        onPointerLeave={e => { if (e.pointerType !== "touch") setPeek(false); }}
        onClick={() => { if (byTouch.current) setPeek(v => !v); byTouch.current = false; }}
        onContextMenu={e => e.preventDefault()}
        onKeyDown={onKey}
        onKeyUp={onKeyUp}
        onBlur={() => setPeek(false)}
      >
        <canvas ref={canvasRef} className="maito-legible-halo-field" aria-hidden="true" />
        <div
          className={cx("maito-legible-halo-glow", ready && !bare && "maito-legible-halo-on")}
          aria-hidden="true"
          style={{ "--lh-alpha": reading.alpha, "--lh-blur": `${blur}px` } as CSSProperties}
        >
          {rects.map((q, i) => (
            <i key={i} className="maito-legible-halo-patch" style={{ transform: `translate(${q.x}px,${q.y}px) scale(${q.w},${q.h})` }} />
          ))}
        </div>
        <div className="maito-legible-halo-copy">
          <p ref={textRef} className="maito-legible-halo-text">{text}</p>
        </div>
        <span className={cx("maito-legible-halo-ratio", ok && "maito-legible-halo-ok")} aria-hidden="true">
          <i className="maito-legible-halo-dot" />
          {shown.toFixed(1)}:1
        </span>
      </div>
      <p className="maito-legible-halo-sr" aria-live="polite">{live}</p>
    </div>
  );
}
