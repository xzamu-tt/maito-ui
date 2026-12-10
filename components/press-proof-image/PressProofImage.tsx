// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "./PressProofImage.css";
import "../../tokens.css";

const s = {
  root: "maito-press-proof-image",
  plate: "maito-press-proof-image-plate",
  layer: "maito-press-proof-image-layer",
  photo: "maito-press-proof-image-photo",
  sheen: "maito-press-proof-image-sheen",
  retry: "maito-press-proof-image-retry",
  sr: "maito-press-proof-image-sr",
};

export type PressProofImageProps = {
  /** Full image. While it is empty or still loading, the proof waits on its last pass. */
  src?: string;
  /** Tiny preview (about 24px wide) used for the dot passes. Falls back to `src`. */
  preview?: string;
  alt?: string;
  size?: "thumb" | "card" | "cover";
  /** Color passes, from 2 to 4. */
  inks?: number;
  /** CSS aspect ratio of the plate. */
  ratio?: string;
  onLoad?: () => void;
  onError?: () => void;
  className?: string;
  style?: CSSProperties;
};

const CELL = 4;
const FIRST_COLOR_MS = 180;
const NEXT_COLOR_MS = 110;

const SPHERES =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">
<defs>
<radialGradient id="a" cx=".32" cy=".28" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#a9dbe0"/><stop offset=".65" stop-color="#2f9fb0"/><stop offset="1" stop-color="#1d5f8a"/></radialGradient>
<radialGradient id="b" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ffd9b3"/><stop offset=".55" stop-color="#f07a3c"/><stop offset="1" stop-color="#111111"/></radialGradient>
<radialGradient id="c" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f3d65c"/></radialGradient>
</defs>
<rect width="400" height="500" fill="#fafafa"/>
<ellipse cx="210" cy="438" rx="170" ry="22" fill="#111111" opacity=".16"/>
<circle cx="300" cy="150" r="64" fill="url(#c)"/>
<circle cx="170" cy="270" r="140" fill="url(#a)"/>
<circle cx="296" cy="352" r="76" fill="url(#b)"/>
</svg>`);

type RGB = [number, number, number];
type Separation = { cols: number; rows: number; px: Uint8ClampedArray; palette: RGB[] };
type Phase = "wait" | "proof" | "done" | "error";
type State = { phase: Phase; shown: number; full: boolean; tries: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const lum = (r: number, g: number, b: number) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
const dist = (a: RGB, r: number, g: number, b: number) => Math.hypot(a[0] - r, a[1] - g, a[2] - b);

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:/.test(url)) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

function dominantInks(px: Uint8ClampedArray, want: number): RGB[] {
  const k = want + 3;
  const hits: number[] = [];
  const pool: RGB[] = [];
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i], g = px[i + 1], b = px[i + 2];
    const l = lum(r, g, b);
    if (Math.max(r, g, b) - Math.min(r, g, b) > 30 && l > 0.04 && l < 0.92) pool.push([r, g, b]);
  }
  if (pool.length < k) return [];
  const centers: RGB[] = [pool[0]];
  while (centers.length < k) {
    let best = pool[0], far = -1;
    for (const p of pool) {
      const d = Math.min(...centers.map((c) => dist(c, ...p)));
      if (d > far) (far = d), (best = p);
    }
    centers.push(best);
  }
  for (let it = 0; it < 6; it++) {
    const sum = centers.map(() => [0, 0, 0, 0]);
    for (const p of pool) {
      let j = 0, near = Infinity;
      centers.forEach((c, i) => {
        const d = dist(c, ...p);
        if (d < near) (near = d), (j = i);
      });
      sum[j][0] += p[0]; sum[j][1] += p[1]; sum[j][2] += p[2]; sum[j][3]++;
    }
    sum.forEach((t, i) => t[3] && (centers[i] = [t[0] / t[3], t[1] / t[3], t[2] / t[3]]));
    sum.forEach((t, i) => (hits[i] = t[3]));
  }
  return centers.map((c, i) => ({ c, n: hits[i] })).sort((a, b) => b.n - a.n).slice(0, want).map((x) => x.c);
}

function separate(img: HTMLImageElement, w: number, h: number, inks: number): Separation {
  const cols = Math.ceil(w / CELL), rows = Math.ceil(h / CELL);
  const c = document.createElement("canvas");
  c.width = cols;
  c.height = rows;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.fillStyle = "#fff";
  x.fillRect(0, 0, cols, rows);
  const k = Math.max(cols / img.naturalWidth, rows / img.naturalHeight);
  const dw = img.naturalWidth * k, dh = img.naturalHeight * k;
  x.drawImage(img, (cols - dw) / 2, (rows - dh) / 2, dw, dh);
  const px = x.getImageData(0, 0, cols, rows).data;
  return { cols, rows, px, palette: dominantInks(px, inks) };
}

function stamp(canvas: HTMLCanvasElement | null, sep: Separation, w: number, h: number, dot: (r: number, g: number, b: number) => number, ink: string, shift = 0) {
  if (!canvas) return;
  canvas.width = w;
  canvas.height = h;
  const x = canvas.getContext("2d")!;
  x.clearRect(0, 0, w, h);
  x.fillStyle = ink;
  x.beginPath();
  for (let row = 0; row < sep.rows; row++) {
    for (let col = 0; col < sep.cols; col++) {
      const i = (row * sep.cols + col) * 4;
      const d = dot(sep.px[i], sep.px[i + 1], sep.px[i + 2]);
      if (d <= 0) continue;
      const cx = col * CELL + CELL / 2 + shift, cy = row * CELL + CELL / 2 + shift;
      x.moveTo(cx + d / 2, cy);
      x.arc(cx, cy, d / 2, 0, Math.PI * 2);
    }
  }
  x.fill();
}

export function PressProofImage({
  src = SPHERES,
  preview,
  alt = "Blue, orange and yellow spheres on white",
  size = "card",
  inks = 3,
  ratio = "4 / 5",
  onLoad,
  onError,
  className,
  style,
}: PressProofImageProps) {
  const paperRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLCanvasElement>(null);
  const colorRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [st, setSt] = useState<State>({ phase: "wait", shown: -1, full: false, tries: 0 });
  const [passes, setPasses] = useState(0);
  const proofSrc = preview ?? src;
  const count = clamp(Math.round(inks), 2, 4);

  useLayoutEffect(() => {
    const el = paperRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.round(el.clientWidth), h = Math.round(el.clientHeight);
      setBox((b) => (b.w === w && b.h === h ? b : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    setSt((p) => ({ ...p, phase: "wait", shown: -1 }));
  }, [proofSrc, count, st.tries]);

  useEffect(() => {
    if (!proofSrc || !box.w || !box.h) return;
    let live = true;
    loadImage(proofSrc).then(
      (img) => {
        if (!live) return;
        const sep = separate(img, box.w, box.h, count);
        const ink = (paperRef.current && getComputedStyle(paperRef.current).getPropertyValue("--ppi-ink").trim()) || "#111111";
        stamp(inkRef.current, sep, box.w, box.h, (r, g, b) => {
          const d = 1 - lum(r, g, b);
          return d < 0.3 ? 0 : 1 + (2 * (d - 0.3)) / 0.7;
        }, ink);
        sep.palette.forEach((c, i) =>
          stamp(colorRefs.current[i], sep, box.w, box.h, (r, g, b) => {
            const wgt = 1 - dist(c, r, g, b) / 140;
            return wgt < 0.15 ? 0 : 3.4 * wgt;
          }, `rgb(${c.map(Math.round).join(",")})`, (i % 2) * 2 - 1),
        );
        setPasses(sep.palette.length);
        setSt((p) => (p.phase === "done" ? p : { ...p, phase: "proof", shown: 0 }));
      },
      () => live && setSt((p) => ({ ...p, phase: "error" })),
    );
    return () => {
      live = false;
    };
  }, [proofSrc, box.w, box.h, count, st.tries]);

  useEffect(() => {
    setSt((p) => ({ ...p, full: false }));
    if (!src) return;
    let live = true;
    loadImage(src).then(
      () => live && setSt((p) => ({ ...p, full: true })),
      () => {
        if (!live) return;
        setSt((p) => ({ ...p, phase: p.phase === "proof" || p.phase === "wait" ? "error" : p.phase }));
        onError?.();
      },
    );
    return () => {
      live = false;
    };
  }, [src, st.tries]);

  useEffect(() => {
    if (st.phase !== "proof") return;
    if (st.shown < passes) {
      const t = window.setTimeout(() => setSt((p) => ({ ...p, shown: p.shown + 1 })), st.shown === 0 ? FIRST_COLOR_MS : NEXT_COLOR_MS);
      return () => window.clearTimeout(t);
    }
    if (st.full) {
      setSt((p) => ({ ...p, phase: "done" }));
      onLoad?.();
    }
  }, [st.phase, st.shown, st.full, passes]);

  const failed = st.phase === "error";
  const done = st.phase === "done";

  return (
    <figure className={[s.root, className].filter(Boolean).join(" ")} data-size={size} data-phase={st.phase} style={style}>
      <div ref={paperRef} className={s.plate} role="img" aria-label={alt} aria-busy={!done && !failed} style={{ aspectRatio: ratio }}>
        <canvas ref={inkRef} className={s.layer} data-on={st.shown >= 0 || undefined} aria-hidden="true" />
        {Array.from({ length: count }, (_, i) => (
          <canvas
            key={i}
            ref={(el) => {
              colorRefs.current[i] = el;
            }}
            className={s.layer}
            data-color=""
            data-on={(i < passes && st.shown > i) || undefined}
            aria-hidden="true"
          />
        ))}
        {src && <img className={s.photo} src={src} alt="" aria-hidden="true" data-on={done || undefined} />}
        <span className={s.sheen} aria-hidden="true" />
      </div>
      {failed && (
        <button type="button" className={s.retry} aria-label="Retry image" onClick={() => setSt((p) => ({ ...p, phase: "wait", shown: -1, tries: p.tries + 1 }))}>
          Retry
        </button>
      )}
      <span className={s.sr} aria-live="polite">
        {done ? "Image loaded" : failed ? "Image failed to load" : ""}
      </span>
    </figure>
  );
}

export default PressProofImage;
