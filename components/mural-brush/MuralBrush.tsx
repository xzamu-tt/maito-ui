// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import "./MuralBrush.css";
import "../../tokens.css";

export type MuralBrushProps = {
  src?: string;
  alt?: string;
  /** CSS aspect-ratio of the frame. */
  ratio?: string;
  className?: string;
};

export type MuralBrushHandle = {
  /** Paints one wave across the picture, left to right. */
  sweep: () => void;
};

const PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="#9a9a9a"/><stop offset="1" stop-color="#fafafa"/></linearGradient><linearGradient id="h" x2="0" y2="1"><stop offset="0" stop-color="#8a8a8a"/><stop offset="1" stop-color="#3a3a3a"/></linearGradient></defs><rect width="400" height="300" fill="url(#s)"/><circle cx="290" cy="90" r="42" fill="#ffffff"/><path d="M0 210 Q90 140 180 190 T400 170 V300 H0Z" fill="url(#h)"/><path d="M0 250 Q120 200 240 240 T400 230 V300 H0Z" fill="#111111"/></svg>',
  );

const MAX_LEN = 480;
const WET_MS = 900;
const DRY_MS = 600;
const SWEEP_MS = 700;
const BLOOM_MS = 440;
const ease = (t: number) => 1 - (1 - t) ** 3;
/** Arrival: grows past full size, then settles. */
const bloom = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
/** Drying: swells a little first (negative), then collapses to 1. */
const wither = (t: number) => t * t * (3.2 * t - 2.2);

type Dab = { x: number; y: number; t: number; w: number; b: number };

/** Turns the trail (newest first) into one closed ribbon that tapers from the head to an 8px tail. */
function ribbonPath(dabs: Dab[], now: number) {
  const pts: { x: number; y: number; r: number; w: number }[] = [];
  let run = 0;
  for (let i = 0; i < dabs.length; i++) {
    if (i > 0) run += Math.hypot(dabs[i].x - dabs[i - 1].x, dabs[i].y - dabs[i - 1].y);
    if (run > MAX_LEN) break;
    const age = now - dabs[i].t;
    const dry = age > WET_MS ? Math.max(0, 1 - wither(Math.min(1, (age - WET_MS) / DRY_MS))) : 1;
    pts.push({ x: dabs[i].x, y: dabs[i].y, r: run, w: dabs[i].w * dry });
  }
  if (!pts.length) return "";
  const span = Math.max(run, 140);
  const widths = pts.map((p, i) => {
    if (i === 0) return p.w;
    const taper = Math.min(1, p.r / span) ** 1.3;
    const wobble = 1 + 0.12 * Math.sin(p.r / 20);
    return (p.w * (1 - taper) + Math.min(8, p.w) * taper) * wobble;
  });
  if (pts.length === 1 || widths[0] < 1) {
    const r = Math.max(0, widths[0] / 2);
    const { x, y } = pts[0];
    return r < 0.5 ? "" : `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
  }
  const left: [number, number][] = [];
  const right: [number, number][] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const len = Math.hypot(dx, dy) || 1;
    const h = Math.max(0, widths[i] / 2);
    left.push([p.x - (dy / len) * h, p.y + (dx / len) * h]);
    right.push([p.x + (dy / len) * h, p.y - (dx / len) * h]);
  });
  const f = (q: [number, number]) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
  const smooth = (line: [number, number][]) => {
    let d = "";
    for (let i = 1; i < line.length; i++) {
      const m: [number, number] = [(line[i - 1][0] + line[i][0]) / 2, (line[i - 1][1] + line[i][1]) / 2];
      d += `Q${f(line[i - 1])} ${f(m)}`;
    }
    return d + `L${f(line[line.length - 1])}`;
  };
  const head = widths[0] / 2;
  const tail = Math.max(0.5, widths[widths.length - 1] / 2);
  return (
    `M${f(right[0])}` +
    `A${head.toFixed(1)} ${head.toFixed(1)} 0 0 1 ${f(left[0])}` +
    smooth(left) +
    `A${tail.toFixed(1)} ${tail.toFixed(1)} 0 0 1 ${f(right[right.length - 1])}` +
    smooth(right.slice().reverse()) +
    "Z"
  );
}

export const MuralBrush = forwardRef<MuralBrushHandle, MuralBrushProps>(function MuralBrush(
  { src = PLACEHOLDER, alt = "A painted landscape", ratio = "4 / 3", className },
  ref,
) {
  const uid = useId().replace(/:/g, "");
  const filterId = `maito-mural-brush-ink-${uid}`;
  const clipId = `maito-mural-brush-clip-${uid}`;

  const rootRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<SVGPathElement>(null);
  const seamRef = useRef<SVGPathElement>(null);
  const dabs = useRef<Dab[]>([]);
  const raf = useRef(0);
  const strokeStart = useRef(0);
  const coast = useRef<{ x: number; y: number; vx: number; vy: number; t: number } | null>(null);
  const sweepStart = useRef<number | null>(null);
  const visible = useRef(true);
  const down = useRef<{ x: number; y: number } | null>(null);
  const [tapped, setTapped] = useState(false);

  const [flood, setFlood] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setFlood(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!flood) return;
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    dabs.current = [];
    sweepStart.current = null;
    coast.current = null;
    seamRef.current?.setAttribute("d", "");
    clipRef.current?.setAttribute("d", "M0 0Z");
  }, [flood]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      if (!entry.isIntersecting) {
        dabs.current = [];
        sweepStart.current = null;
        coast.current = null;
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, []);

  const frame = (now: number) => {
    const el = rootRef.current;
    if (sweepStart.current !== null && el) {
      const t = Math.min(1, (now - sweepStart.current) / SWEEP_MS);
      const w = el.clientWidth;
      const h = el.clientHeight;
      push(-40 + (w + 80) * ease(t), h / 2 + h * 0.16 * Math.sin(t * Math.PI * 3), now);
      if (t >= 1) sweepStart.current = null;
    }
    const c = coast.current;
    if (c) {
      const dt = Math.min(32, now - c.t);
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      const k = Math.exp(-dt / 140);
      c.vx *= k;
      c.vy *= k;
      c.t = now;
      push(c.x, c.y, now);
      if (Math.hypot(c.vx, c.vy) < 0.03) coast.current = null;
    }
    dabs.current = dabs.current.filter((d) => now - d.t < WET_MS + DRY_MS);
    const d = ribbonPath(dabs.current, now);
    clipRef.current?.setAttribute("d", d || "M0 0Z");
    seamRef.current?.setAttribute("d", d);
    if ((dabs.current.length || sweepStart.current !== null || coast.current) && visible.current) {
      raf.current = requestAnimationFrame(frame);
    } else {
      raf.current = 0;
    }
  };

  const wake = () => {
    if (!raf.current) raf.current = requestAnimationFrame(frame);
  };

  function push(x: number, y: number, now: number) {
    const trail = dabs.current;
    const last = trail[0];
    if (last) {
      const dist = Math.hypot(x - last.x, y - last.y);
      if (dist < 4) return;
      const speed = dist / Math.max(8, now - last.t);
      const target = Math.max(48, Math.min(96, 96 - speed * 30));
      const base = last.b * 0.75 + target * 0.25;
      const grow = bloom(Math.min(1, (now - strokeStart.current) / BLOOM_MS));
      trail.unshift({ x, y, t: now, b: base, w: base * grow });
    } else {
      strokeStart.current = now;
      trail.unshift({ x, y, t: now, b: 72, w: 0 });
    }
    if (trail.length > 400) trail.length = 400;
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (flood || !visible.current) return;
    const box = e.currentTarget.getBoundingClientRect();
    const now = performance.now();
    push(e.clientX - box.left - e.currentTarget.clientLeft, e.clientY - box.top - e.currentTarget.clientTop, now);
    coast.current = null;
    wake();
  };

  const sweep = () => {
    if (flood) return;
    sweepStart.current = performance.now();
    wake();
  };

  useImperativeHandle(ref, () => ({ sweep }), [flood]);

  const classes = ["maito-mural-brush", flood ? "maito-mural-brush-flood" : "", flood && tapped ? "maito-mural-brush-tapped" : "", className ?? ""].filter(Boolean).join(" ");

  return (
    <div
      ref={rootRef}
      className={classes}
      style={{ aspectRatio: ratio }}
      tabIndex={0}
      role="img"
      aria-label={alt}
      onPointerMove={onPointerMove}
      onPointerDown={(e) => {
        down.current = e.pointerType === "mouse" ? null : { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const d = down.current;
        down.current = null;
        if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) return;
        if (flood) setTapped((t) => !t);
        else {
          dabs.current = [];
          sweep();
        }
      }}
      onBlur={() => setTapped(false)}
      onPointerLeave={() => {
        const [a, b] = dabs.current;
        const now = performance.now();
        if (flood || !a || !b || now - a.t > 80) return;
        const dt = Math.max(8, a.t - b.t);
        const vx = (a.x - b.x) / dt;
        const vy = (a.y - b.y) / dt;
        const sp = Math.hypot(vx, vy);
        if (sp < 0.15) return;
        const cap = Math.min(1, 1.6 / sp);
        coast.current = { x: a.x, y: a.y, vx: vx * cap, vy: vy * cap, t: now };
        wake();
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) sweep();
      }}
    >
      <img className="maito-mural-brush-photo" src={src} alt={alt} draggable={false} />
      <div className="maito-mural-brush-paint" style={flood ? undefined : { clipPath: `url(#${clipId})` }} aria-hidden="true">
        <img className="maito-mural-brush-photo maito-mural-brush-ink" src={src} alt="" draggable={false} style={{ filter: `url(#${filterId})` }} />
      </div>
      <svg className="maito-mural-brush-layer" aria-hidden="true">
        <defs>
          <filter id={filterId} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation="1.6" />
            <feColorMatrix type="matrix" values=".2126 .7152 .0722 0 0 .2126 .7152 .0722 0 0 .2126 .7152 .0722 0 0 0 0 0 1 0" />
            <feComponentTransfer result="bands">
              <feFuncR type="discrete" tableValues="0 0 .333 .333 .333 .667 .667 .667 1 1" />
              <feFuncG type="discrete" tableValues="0 0 .333 .333 .333 .667 .667 .667 1 1" />
              <feFuncB type="discrete" tableValues="0 0 .333 .333 .333 .667 .667 .667 1 1" />
            </feComponentTransfer>
            {/* tints: each band mixes the ink (accent-2, else accent) toward white by its lightness */}
            <feFlood className="maito-mural-brush-ink-dark" result="dark" />
            <feComposite in="bands" in2="dark" operator="arithmetic" k1="0" k2="1" k3="0" k4="0" result="lightPart" />
            <feComponentTransfer in="bands" result="shade">
              <feFuncR type="linear" slope="-1" intercept="1" />
              <feFuncG type="linear" slope="-1" intercept="1" />
              <feFuncB type="linear" slope="-1" intercept="1" />
            </feComponentTransfer>
            <feComposite in="shade" in2="dark" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="darkPart" />
            <feComposite in="lightPart" in2="darkPart" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="tints" />
            <feConvolveMatrix in="bands" order="3" kernelMatrix="0 -1 0 -1 4 -1 0 -1 0" preserveAlpha="true" edgeMode="duplicate" result="rise" />
            <feConvolveMatrix in="bands" order="3" kernelMatrix="0 1 0 1 -4 1 0 1 0" preserveAlpha="true" edgeMode="duplicate" result="fall" />
            <feBlend in="rise" in2="fall" mode="lighten" />
            <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 6 0 0 0 0" result="seam" />
            <feMerge>
              <feMergeNode in="tints" />
              <feMergeNode in="seam" />
            </feMerge>
          </filter>
          <clipPath id={clipId}>
            <path ref={clipRef} d="M0 0Z" />
          </clipPath>
        </defs>
        <path ref={seamRef} className="maito-mural-brush-seam" d="" />
      </svg>
    </div>
  );
});

export default MuralBrush;
