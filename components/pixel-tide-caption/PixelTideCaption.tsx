// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import "./PixelTideCaption.css";
import "../../tokens.css";

const p = "maito-pixel-tide-caption";

export type PixelTideCaptionProps = {
  src?: string;
  alt?: string;
  title?: string;
};

const CELL = 8;
const PIXELS = [32, 24, 16, 8];
const WASH = [0.86, 0.66, 0.42, 0.2];
const SHARE = [0, 0.25, 0.15, 0.1];
const REACH = 0.32;
/* Each band hangs below the frame so the spring overshoot never opens a gap. */
const OVERHANG = 32;

const snap = (v: number) => Math.max(CELL, Math.round(v / CELL) * CELL);

/* Top edge of each band, measured up from the bottom of the frame. */
function tideEdges(height: number): number[] {
  const total = snap(height * REACH);
  const sizes = SHARE.map((s) => (s ? snap(total * s) : 0));
  sizes[0] = Math.max(CELL, total - sizes[1] - sizes[2] - sizes[3]);
  let at = 0;
  return sizes.map((size) => (at += size));
}

function paintBand(canvas: HTMLCanvasElement, img: HTMLImageElement, w: number, h: number, px: number, wash: number) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const cols = Math.ceil(w / px);
  const rows = Math.ceil(h / px);
  const oy = h - rows * px;
  /* Cover the whole cell grid, not just the frame, so edge cells are never half empty. */
  const gw = cols * px;
  const gh = rows * px;
  const scale = Math.max(gw / img.naturalWidth, gh / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  const small = document.createElement("canvas");
  small.width = cols;
  small.height = rows;
  const sctx = small.getContext("2d");
  const ctx = canvas.getContext("2d");
  if (!sctx || !ctx) return;
  sctx.imageSmoothingQuality = "high";
  sctx.drawImage(img, (gw - dw) / 2 / px, (gh - dh) / 2 / px, dw / px, dh / px);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(small, 0, oy * dpr, cols * px * dpr, rows * px * dpr);
  ctx.globalAlpha = wash;
  ctx.fillStyle = getComputedStyle(canvas).color;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = 1;
}

export function PixelTideCaption({
  src = "https://picsum.photos/id/1043/960/720",
  alt = "Granite cliffs above a still river",
  title = "Granite valley, 6:40 a.m.",
}: PixelTideCaptionProps) {
  const [hot, setHot] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const figRef = useRef<HTMLElement>(null);
  const canvases = useRef<(HTMLCanvasElement | null)[]>([]);

  const open = hot || pinned;
  const edges = box.h ? tideEdges(box.h) : [];

  /* a pinned caption closes when a finger taps somewhere else */
  useEffect(() => {
    if (!pinned) return;
    const outside = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== "mouse" && !figRef.current?.contains(e.target as Node)) setPinned(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [pinned]);

  useLayoutEffect(() => {
    const fig = figRef.current;
    if (!fig) return;
    const measure = () => {
      const w = Math.round(fig.clientWidth);
      const h = Math.round(fig.clientHeight);
      setBox((b) => (b.w === w && b.h === h ? b : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(fig);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const image = new Image();
    image.onload = () => setImg(image);
    image.src = src;
    return () => {
      image.onload = null;
    };
  }, [src]);

  useEffect(() => {
    if (!img || !box.w || !box.h) return;
    PIXELS.forEach((px, i) => {
      const canvas = canvases.current[i];
      if (canvas) paintBand(canvas, img, box.w, box.h, px, WASH[i]);
    });
  }, [img, box.w, box.h]);

  return (
    <figure
      ref={figRef}
      className={p}
      data-open={open || undefined}
      style={{ "--ptc-span": `${edges[0] ?? 0}px` } as CSSProperties}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHot(true)}
      onPointerLeave={() => setHot(false)}
    >
      <img className={`${p}-img`} src={src} alt={alt} draggable={false} />
      <button
        type="button"
        className={`${p}-tide`}
        aria-label="Pin caption"
        aria-pressed={pinned}
        onClick={() => setPinned((v) => !v)}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && setHot(true)}
        onBlur={() => setHot(false)}
      >
        {edges
          .map((edge, i) => (
            <span
              key={i}
              className={`${p}-band`}
              style={
                {
                  height: edge + OVERHANG,
                  bottom: -OVERHANG,
                  "--ptc-i": i,
                  "--ptc-away": `translateY(${edge}px)`,
                  "--ptc-back": `translateY(${-edge}px)`,
                } as CSSProperties
              }
            >
              <canvas
                ref={(el) => {
                  canvases.current[i] = el;
                }}
                className={`${p}-canvas`}
                style={{ top: -(box.h - edge), width: box.w, height: box.h }}
              />
              {i === edges.length - 1 && <span className={`${p}-crest`} />}
            </span>
          ))
          .reverse()}
      </button>
      <figcaption className={`${p}-label`}>
        <span className={`${p}-title`}>{title}</span>
      </figcaption>
    </figure>
  );
}

export default PixelTideCaption;
