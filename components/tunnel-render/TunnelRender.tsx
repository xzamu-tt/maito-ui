// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useReducer, useRef, type KeyboardEvent } from "react";
import "./TunnelRender.css";
import "../../tokens.css";

const p = "maito-tunnel-render";

export type TunnelRenderAspect = "1-1" | "4-3" | "16-9";

export type TunnelRenderProps = {
  src?: string;
  aspect?: TunnelRenderAspect;
  size?: "default" | "mini";
  seed?: number;
  passes?: number[];
  pause?: number;
  label?: string;
  onDone?: () => void;
};

export type TunnelRenderHandle = { generate: () => void; stop: () => void; reset: () => void };

type Status = "idle" | "running" | "stopped" | "done";
type State = { status: Status; settled: number };
type Action = { type: "start" } | { type: "settle"; settled: number; last: boolean } | { type: "stop" } | { type: "reset" };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "start": return { status: "running", settled: 0 };
    case "settle": return { status: a.last ? "done" : s.status, settled: a.settled };
    case "stop": return s.status === "running" ? { ...s, status: "stopped" } : s;
    case "reset": return { status: "idle", settled: 0 };
  }
}

const RATIO: Record<TunnelRenderAspect, number> = { "1-1": 1, "4-3": 3 / 4, "16-9": 9 / 16 };
const SOURCE_W = 512;
const FLY_MS = 500;
const EDGE_LEAD_MS = 80;
const GLOW_MS = 160;
const VANISH_Y = 0.48;

function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  return (x: number) => {
    let t = x;
    for (let i = 0; i < 6; i++) {
      const f = ((ax * t + bx) * t + cx) * t - x;
      const d = (3 * ax * t + 2 * bx) * t + cx;
      if (Math.abs(d) < 1e-6) break;
      t = Math.min(1, Math.max(0, t - f / d));
    }
    return ((ay * t + by) * t + cy) * t;
  };
}
const ease = bezier(0.22, 1, 0.36, 1);
const spring = bezier(0.34, 1.4, 0.64, 1);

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

const canvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};

type Palette = { bg: string; mist: string; ink: string; haze: string; accent: string; indigo: string; orchid: string };

const TOKENS: Palette = { bg: "#ffffff", mist: "#f4f4f4", ink: "#111111", haze: "#cecece", accent: "#111111", indigo: "#111111", orchid: "#111111" };

function readPalette(el: Element | null): Palette {
  if (!el) return TOKENS;
  const cs = getComputedStyle(el);
  const out = { ...TOKENS };
  /* addColorStop throws on a color it cannot parse (color-mix() in older engines):
     paint each token on one pixel and pass the read-back rgba() on */
  const px = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  for (const k of Object.keys(TOKENS) as (keyof Palette)[]) {
    const v = cs.getPropertyValue(`--tr-${k}`).trim() || TOKENS[k];
    if (!px) continue;
    px.clearRect(0, 0, 1, 1); px.fillStyle = TOKENS[k]; px.fillStyle = v; px.fillRect(0, 0, 1, 1);
    const d = px.getImageData(0, 0, 1, 1).data;
    out[k] = `rgba(${d[0]},${d[1]},${d[2]},${(d[3] / 255).toFixed(3)})`;
  }
  return out;
}

function paintScene(w: number, h: number, seed: number, c: Palette) {
  const cv = canvas(w, h);
  const g = cv.getContext("2d")!;
  const r = rng(seed * 7919 + 17);

  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, c.bg);
  sky.addColorStop(0.5, c.mist);
  sky.addColorStop(1, c.haze);
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);

  for (const tone of [c.orchid, c.indigo, c.haze]) {
    const x = w * (0.1 + r() * 0.8), y = h * (0.1 + r() * 0.5), rad = w * (0.25 + r() * 0.25);
    const n = g.createRadialGradient(x, y, 0, x, y, rad);
    n.addColorStop(0, tone);
    n.addColorStop(1, "transparent");
    g.globalAlpha = 0.32;
    g.fillStyle = n;
    g.fillRect(0, 0, w, h);
  }
  g.globalAlpha = 1;

  const px = w * (0.36 + r() * 0.28), py = h * (0.36 + r() * 0.1), pr = Math.min(w, h) * (0.22 + r() * 0.08);
  const orb = g.createRadialGradient(px - pr * 0.4, py - pr * 0.45, pr * 0.05, px, py, pr);
  orb.addColorStop(0, c.bg);
  orb.addColorStop(0.35, c.haze);
  orb.addColorStop(0.72, c.orchid);
  orb.addColorStop(1, c.indigo);
  g.fillStyle = orb;
  g.beginPath();
  g.arc(px, py, pr, 0, Math.PI * 2);
  g.fill();

  const ridge = (top: number, fill: string) => {
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(0, h);
    let y = h * (top + r() * 0.05);
    g.lineTo(0, y);
    for (let x = 0; x <= w; x += w / 14) {
      y = Math.min(h * 0.94, Math.max(h * (top - 0.08), y + (r() - 0.5) * h * 0.08));
      g.lineTo(x, y);
    }
    g.lineTo(w, h);
    g.closePath();
    g.fill();
  };
  ridge(0.72, c.accent);
  ridge(0.82, c.indigo);
  ridge(0.91, c.ink);
  return cv;
}

function shrink(src: HTMLCanvasElement, cols: number, rows: number) {
  let cur = src;
  while (cur.width / 2 >= cols * 2 && cur.height / 2 >= rows * 2) {
    const half = canvas(cur.width / 2, cur.height / 2);
    const g = half.getContext("2d")!;
    g.imageSmoothingQuality = "high";
    g.drawImage(cur, 0, 0, half.width, half.height);
    cur = half;
  }
  const out = canvas(cols, rows);
  const g = out.getContext("2d")!;
  g.imageSmoothingQuality = "high";
  g.drawImage(cur, 0, 0, cols, rows);
  return out;
}

type Layers = { list: HTMLCanvasElement[]; tileCols: number; tileRows: number };

function buildLayers(source: HTMLCanvasElement, passes: number[], ratio: number): Layers {
  const tileCols = passes[0];
  const tileRows = Math.max(1, Math.round(passes[0] * ratio));
  const list = passes.map((n) => {
    const k = n / passes[0];
    const rows = Number.isInteger(k) ? tileRows * k : Math.max(1, Math.round(n * ratio));
    return shrink(source, n, rows);
  });
  list.push(source);
  return { list, tileCols, tileRows };
}

function coverDraw(img: CanvasImageSource & { width: number; height: number }, w: number, h: number) {
  const c = canvas(w, h);
  const g = c.getContext("2d")!;
  const k = Math.max(w / img.width, h / img.height);
  g.drawImage(img, (w - img.width * k) / 2, (h - img.height * k) / 2, img.width * k, img.height * k);
  return c;
}

type Run = { k: number; phase: "fly" | "wait"; t0: number; halt: boolean };

export const TunnelRender = forwardRef<TunnelRenderHandle, TunnelRenderProps>(function TunnelRender(
  { src, aspect = "4-3", size = "default", seed = 1, passes = [8, 32, 128], pause = 420, label = "Image", onDone },
  ref,
) {
  const [state, dispatch] = useReducer(reducer, { status: "idle", settled: 0 });
  const total = passes.length + 1;
  const ratio = RATIO[aspect];

  const rootRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLCanvasElement>(null);
  const layersRef = useRef<Layers | null>(null);
  const baseRef = useRef<HTMLCanvasElement | null>(null);
  const flashRef = useRef(TOKENS.haze);
  const runRef = useRef<Run | null>(null);
  const settledRef = useRef(0);
  const frameRef = useRef(0);
  const countRef = useRef(0);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const draw = useCallback((now: number) => {
    const cv = viewRef.current;
    if (!cv) return;
    const g = cv.getContext("2d")!;
    const W = cv.width, H = cv.height;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, W, H);
    const layers = layersRef.current;
    const settled = settledRef.current;
    if (layers && settled > 0) {
      g.imageSmoothingEnabled = settled === layers.list.length;
      g.drawImage(layers.list[settled - 1], 0, 0, W, H);
    } else if (baseRef.current) {
      g.drawImage(baseRef.current, 0, 0, W, H);
    }
    const run = runRef.current;
    if (!layers || !run || run.phase !== "fly") return;
    const layer = layers.list[run.k];
    const t = now - run.t0;
    g.imageSmoothingEnabled = run.k === layers.list.length - 1;
    const { tileCols: tc, tileRows: tr } = layers;
    const tw = W / tc, th = H / tr, sw = layer.width / tc, sh = layer.height / tr;
    const vx = W / 2, vy = H * VANISH_Y;
    for (let j = 0; j < tr; j++) {
      for (let i = 0; i < tc; i++) {
        const nx = tc > 1 ? Math.abs((i + 0.5) / tc - 0.5) * 2 : 0;
        const ny = tr > 1 ? Math.abs((j + 0.5) / tr - 0.5) * 2 : 0;
        const delay = (1 - Math.max(nx, ny)) * EDGE_LEAD_MS;
        const raw = Math.min(1, (t - delay) / FLY_MS);
        if (raw <= 0) continue;
        const e = ease(raw);
        const cx = (i + 0.5) * tw, cy = (j + 0.5) * th;
        const sc = 0.2 + 0.8 * spring(raw);
        g.setTransform(sc, 0, 0, sc, vx + (cx - vx) * e, vy + (cy - vy) * e);
        g.globalAlpha = Math.min(1, raw * 3);
        g.drawImage(layer, i * sw, j * sh, sw, sh, -tw / 2, -th / 2, tw + 0.5, th + 0.5);
        const since = t - delay - FLY_MS;
        if (since > 0 && since < GLOW_MS) {
          g.globalAlpha = 0.5 * (1 - since / GLOW_MS);
          g.fillStyle = flashRef.current;
          g.fillRect(-tw / 2, -th / 2, tw + 0.5, th + 0.5);
        }
      }
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
  }, []);

  const tick = useCallback((now: number) => {
    const run = runRef.current;
    const layers = layersRef.current;
    if (!run || !layers) return;
    if (run.phase === "fly" && now - run.t0 >= FLY_MS + EDGE_LEAD_MS + GLOW_MS) {
      settledRef.current = run.k + 1;
      baseRef.current = null;
      const last = run.k + 1 === layers.list.length;
      dispatch({ type: "settle", settled: run.k + 1, last });
      if (last || run.halt) {
        runRef.current = null;
        draw(now);
        if (last) onDoneRef.current?.();
        return;
      }
      run.phase = "wait";
      run.t0 = now;
    } else if (run.phase === "wait" && now - run.t0 >= pause) {
      run.k += 1;
      run.phase = "fly";
      run.t0 = now;
    }
    draw(now);
    frameRef.current = requestAnimationFrame(tick);
  }, [draw, pause]);

  const generate = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    const view = viewRef.current;
    const tokens = readPalette(rootRef.current);
    flashRef.current = tokens.haze;
    const h = SOURCE_W * ratio;
    const img = imageRef.current;
    const source = img && img.complete && img.naturalWidth ? coverDraw(img, SOURCE_W, h) : paintScene(SOURCE_W, h, seed + countRef.current, tokens);
    // the pixels on screen stay as the floor the new blocks land on
    if (view && (runRef.current || settledRef.current > 0 || baseRef.current)) {
      const snap = canvas(view.width, view.height);
      snap.getContext("2d")!.drawImage(view, 0, 0);
      baseRef.current = snap;
    }
    layersRef.current = buildLayers(source, passes, ratio);
    countRef.current += 1;
    dispatch({ type: "start" });
    if (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      runRef.current = null;
      baseRef.current = null;
      settledRef.current = total;
      dispatch({ type: "settle", settled: total, last: true });
      draw(0);
      onDoneRef.current?.();
      return;
    }
    settledRef.current = 0;
    runRef.current = { k: 0, phase: "fly", t0: performance.now(), halt: false };
    frameRef.current = requestAnimationFrame(tick);
  }, [draw, passes, ratio, seed, tick, total]);

  const stop = useCallback(() => {
    const run = runRef.current;
    if (!run) return;
    // a pass in flight lands first, then the loop ends
    if (run.phase === "fly") run.halt = true;
    else {
      cancelAnimationFrame(frameRef.current);
      runRef.current = null;
    }
    dispatch({ type: "stop" });
  }, []);

  const reset = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    runRef.current = null;
    layersRef.current = null;
    baseRef.current = null;
    settledRef.current = 0;
    dispatch({ type: "reset" });
    draw(0);
  }, [draw]);

  useImperativeHandle(ref, () => ({ generate, stop, reset }), [generate, stop, reset]);

  useEffect(() => {
    imageRef.current = null;
    if (!src) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;
    imageRef.current = img;
  }, [src]);

  useEffect(() => reset, [aspect, reset]);

  useEffect(() => {
    const cv = viewRef.current;
    if (!cv) return;
    const fit = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
      if (w === cv.width && h === cv.height) return;
      cv.width = w;
      cv.height = h;
      draw(performance.now());
    };
    const ro = new ResizeObserver(fit);
    ro.observe(cv);
    fit();
    return () => ro.disconnect();
  }, [draw]);

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  const running = state.status === "running";
  const live =
    running ? `Pass ${Math.min(state.settled + 1, total)} of ${total}`
    : state.status === "done" ? `${label} ready`
    : state.status === "stopped" ? `Stopped at pass ${state.settled} of ${total}`
    : "";

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Escape" && running) {
      e.preventDefault();
      stop();
    }
  };

  return (
    <div ref={rootRef} className={p} data-size={size} data-status={state.status} data-aspect={aspect}>
      <button
        type="button"
        className={`${p}-window`}
        aria-label={running ? "Stop generating" : "Generate image"}
        aria-busy={running}
        onClick={running ? stop : generate}
        onKeyDown={onKeyDown}
      >
        <canvas ref={viewRef} className={`${p}-canvas`} />
        <span className={`${p}-label`} aria-hidden="true">Generate</span>
      </button>
      <span className={`${p}-sr`} aria-live="polite">{live}</span>
    </div>
  );
});

export default TunnelRender;
