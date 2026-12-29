// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from "react";
import "./ColorLoupe.css";
import "../../tokens.css";

const s = {
  root: "maito-color-loupe",
  stage: "maito-color-loupe-stage",
  zoomBar: "maito-color-loupe-zoom",
  step: "maito-color-loupe-step",
  value: "maito-color-loupe-value",
  base: "maito-color-loupe-base",
  content: "maito-color-loupe-content",
  lens: "maito-color-loupe-lens",
  shell: "maito-color-loupe-shell",
  rim: "maito-color-loupe-rim",
  aurora: "maito-color-loupe-aurora",
  glass: "maito-color-loupe-glass",
  chart: "maito-color-loupe-chart",
  bar: "maito-color-loupe-bar",
  sr: "maito-color-loupe-sr",
};

export type ColorLoupeProps = {
  /** What to inspect: an image, a chart, a map. Shown in gray outside the lens. */
  children?: ReactNode;
  size?: "compact" | "regular" | "large";
  /** Magnification, 1.2 to 4. */
  zoom?: number;
  /** Where the lens waits while the pointer is away, from 0 to 1. Null hides it instead. */
  restAt?: { x: number; y: number } | null;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
};

const SIZES = { compact: [88, 4], regular: [152, 5], large: [240, 6] } as const;
const MIN = 1.2;
const MAX = 4;
const STEP = 1.25;
/* finger clearance, drag slop, and the width under which the lens shrinks */
const GAP = 22;
const SLOP = 6;
const WIDE = 480;
const STIFF = 260;
const DAMP = 24;

/* Demo content: three stacked series over 24 months (simulated). */
const MONTHS = 24;
const W = 640;
const H = 360;
const DATA = Array.from({ length: MONTHS }, (_, i) =>
  [0, 1, 2].map((k) => Math.round(2600 + 1500 * Math.sin(i / 3.1 + k * 1.7) + 180 * i + ((i * 7919 + k * 104729) % 900))),
);
const PEAK = Math.max(...DATA.map((m) => m[0] + m[1] + m[2]));
const SLOT = W / MONTHS;
const BARS = DATA.flatMap((m, i) => {
  let top = H - 20;
  return m.map((v, k) => {
    const h = (v / PEAK) * (H - 56);
    top -= h;
    return { key: `${i}-${k}`, k, x: i * SLOT + 5, y: top + 1.5, w: SLOT - 10, h: h - 1.5 };
  });
});

function Chart() {
  return (
    <svg className={s.chart} viewBox={`0 0 ${W} ${H}`} width="100%" preserveAspectRatio="none" aria-hidden="true">
      {BARS.map((b) => (
        <rect key={b.key} className={s.bar} data-k={b.k} x={b.x} y={b.y} width={b.w} height={b.h} rx="3" />
      ))}
    </svg>
  );
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function ColorLoupe({
  children,
  size = "regular",
  zoom = 2,
  restAt = { x: 0.64, y: 0.6 },
  ariaLabel,
  className,
  style,
}: ColorLoupeProps) {
  const content = children ?? <Chart />;
  const label = ariaLabel ?? (children ? "Inspectable image" : "Stacked bar chart");
  const [box, setBox] = useState({ w: 0, h: 0 });
  const fit = box.w ? clamp(box.w / WIDE, 0.72, 1) : 1;
  const D = Math.round(SIZES[size][0] * fit);
  const R = SIZES[size][1];
  const G = D - 2 * R;
  const [shown, setShown] = useState(restAt !== null);
  const [pinned, setPinned] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [z, setZ] = useState(clamp(zoom, MIN, MAX));

  const wrap = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const st = useRef({
    pos: { x: 0, y: 0 },
    vel: { x: 0, y: 0 },
    aim: { x: 0, y: 0 },
    zoom: clamp(zoom, MIN, MAX),
    raf: 0,
    t: 0,
    reduce: false,
    shown: restAt !== null,
    pinned: false,
    held: false,
    drag: null as null | { id: number; x: number; y: number; moved: boolean },
    pointers: new Map<number, { x: number; y: number }>(),
    pinch: null as null | { dist: number; zoom: number },
  });
  const zRef = useRef(z);
  zRef.current = z;
  const geo = useRef({ D, G, box });
  geo.current = { D, G, box };

  const paint = useCallback(() => {
    const k = st.current;
    const { D, G } = geo.current;
    const { x, y } = k.pos;
    if (lens.current) lens.current.style.transform = `translate3d(${x - D / 2}px,${y - D / 2}px,0)`;
    if (inner.current) inner.current.style.transform = `translate3d(${G / 2 - x * k.zoom}px,${G / 2 - y * k.zoom}px,0) scale(${k.zoom})`;
  }, []);

  /* One spring for the lens position (keeps its velocity when the target changes) and an eased zoom. */
  const loop = useCallback(
    (now: number) => {
      const k = st.current;
      const dt = clamp((now - k.t) / 1000, 0.001, 0.032);
      k.t = now;
      if (k.reduce) {
        k.pos = { ...k.aim };
        k.vel = { x: 0, y: 0 };
        k.zoom = zRef.current;
      } else {
        k.vel.x += ((k.aim.x - k.pos.x) * STIFF - k.vel.x * DAMP) * dt;
        k.vel.y += ((k.aim.y - k.pos.y) * STIFF - k.vel.y * DAMP) * dt;
        k.pos.x += k.vel.x * dt;
        k.pos.y += k.vel.y * dt;
        k.zoom += (zRef.current - k.zoom) * (1 - Math.exp(-dt * 12));
      }
      const still =
        Math.abs(k.aim.x - k.pos.x) < 0.1 &&
        Math.abs(k.aim.y - k.pos.y) < 0.1 &&
        Math.abs(k.vel.x) + Math.abs(k.vel.y) < 2 &&
        Math.abs(zRef.current - k.zoom) < 0.002;
      if (still) {
        k.pos = { ...k.aim };
        k.vel = { x: 0, y: 0 };
        k.zoom = zRef.current;
        k.raf = 0;
      } else k.raf = requestAnimationFrame(loop);
      paint();
    },
    [paint],
  );

  const kick = useCallback(() => {
    const k = st.current;
    if (k.raf) return;
    k.t = performance.now();
    k.raf = requestAnimationFrame(loop);
  }, [loop]);

  const aimAt = useCallback(
    (x: number, y: number, jump = false) => {
      const k = st.current;
      const { box } = geo.current;
      k.aim = { x: clamp(x, 0, box.w), y: clamp(y, 0, box.h) };
      if (jump) {
        k.pos = { ...k.aim };
        k.vel = { x: 0, y: 0 };
        paint();
      } else kick();
    },
    [kick, paint],
  );

  const show = useCallback((on: boolean) => {
    st.current.shown = on;
    setShown(on);
  }, []);

  const pin = useCallback((on: boolean) => {
    st.current.pinned = on;
    setPinned(on);
  }, []);

  const rest = useCallback(() => {
    const { box } = geo.current;
    if (restAt) {
      show(true);
      aimAt(restAt.x * box.w, restAt.y * box.h);
    } else show(false);
  }, [restAt, show, aimAt]);

  const nudgeZoom = useCallback(
    (dir: 1 | -1) => {
      setZ((v) => clamp(+(dir > 0 ? v * STEP : v / STEP).toFixed(3), MIN, MAX));
      if (!st.current.shown) rest();
    },
    [rest],
  );

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      setBox((b) => (Math.abs(b.w - w) < 0.5 && Math.abs(b.h - h) < 0.5 ? b : { w, h }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!box.w) return;
    const k = st.current;
    if (!k.pos.x && !k.pos.y && restAt) aimAt(restAt.x * box.w, restAt.y * box.h, true);
    else aimAt(k.aim.x, k.aim.y, true);
  }, [box, size, restAt, aimAt]);

  useEffect(() => {
    setZ(clamp(zoom, MIN, MAX));
  }, [zoom]);

  useEffect(() => {
    kick();
  }, [z, kick]);

  useEffect(() => {
    const k = st.current;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => (k.reduce = mq.matches);
    sync();
    mq.addEventListener("change", sync);
    const el = root.current;
    let last = 0;
    const wheel = (e: WheelEvent) => {
      if (!k.shown) return;
      e.preventDefault();
      if (e.timeStamp - last < 120 || Math.abs(e.deltaY) < 1) return;
      last = e.timeStamp;
      nudgeZoom(e.deltaY < 0 ? 1 : -1);
    };
    el?.addEventListener("wheel", wheel, { passive: false });
    return () => {
      mq.removeEventListener("change", sync);
      el?.removeEventListener("wheel", wheel);
      cancelAnimationFrame(k.raf);
      k.raf = 0;
    };
  }, [nudgeZoom]);

  /* a lens placed by finger goes back to rest on a tap outside (a scroll is not a click) */
  useEffect(() => {
    const away = (e: MouseEvent) => {
      if (!st.current.held || wrap.current?.contains(e.target as Node)) return;
      st.current.held = false;
      pin(false);
      rest();
    };
    document.addEventListener("click", away);
    return () => document.removeEventListener("click", away);
  }, [pin, rest]);

  const local = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const k = st.current;
    const p = local(e);
    if (e.pointerType !== "touch") {
      if (k.pinned) return;
      const fresh = !k.shown;
      if (fresh) show(true);
      aimAt(p.x, p.y, fresh);
      return;
    }
    if (!k.pointers.has(e.pointerId)) return;
    k.pointers.set(e.pointerId, p);
    if (k.pinch && k.pointers.size === 2) {
      const [a, b] = [...k.pointers.values()];
      setZ(clamp((k.pinch.zoom * Math.hypot(a.x - b.x, a.y - b.y)) / k.pinch.dist, MIN, MAX));
      return;
    }
    const d = k.drag;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved) {
      if (Math.hypot(p.x - d.x, p.y - d.y) < SLOP) return;
      d.moved = true;
      k.held = true;
      pin(false);
      if (!k.shown) {
        show(true);
        aimAt(p.x, p.y, true);
      }
    }
    /* the lens rides above the finger; near the top edge it moves beside it */
    const off = D / 2 + GAP;
    if (p.y - off >= D * 0.3) aimAt(p.x, p.y - off);
    else aimAt(p.x > geo.current.box.w / 2 ? p.x - off : p.x + off, p.y);
  };

  const onPointerLeave = (e: PointerEvent<HTMLDivElement>) => {
    setPressed(false);
    if (e.pointerType === "touch" || st.current.pinned) return;
    rest();
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const k = st.current;
    if (e.pointerType !== "touch") {
      if (e.button === 0) setPressed(true);
      return;
    }
    const p = local(e);
    k.pointers.set(e.pointerId, p);
    e.currentTarget.setPointerCapture(e.pointerId);
    if (k.pointers.size === 2) {
      const [a, b] = [...k.pointers.values()];
      k.pinch = { dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), zoom: zRef.current };
      k.drag = null;
      return;
    }
    /* nothing moves yet: this may be the start of a page scroll */
    k.drag = { id: e.pointerId, x: p.x, y: p.y, moved: false };
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const k = st.current;
    setPressed(false);
    if (e.pointerType !== "touch") {
      if (e.button !== 0 || e.type === "pointercancel") return;
      const next = !k.pinned;
      pin(next);
      if (!next) {
        const p = local(e);
        aimAt(p.x, p.y);
      }
      return;
    }
    k.pointers.delete(e.pointerId);
    if (k.pointers.size < 2) k.pinch = null;
    const d = k.drag;
    if (!d || d.id !== e.pointerId) return;
    k.drag = null;
    if (e.type === "pointercancel") return;
    const p = local(e);
    if (d.moved) pin(true);
    else if (k.pinned && Math.hypot(p.x - k.aim.x, p.y - k.aim.y) < D / 2) {
      /* tap on the pinned lens: let it go */
      k.held = false;
      pin(false);
      rest();
    } else {
      const fresh = !k.shown;
      show(true);
      aimAt(p.x, p.y, fresh);
      k.held = true;
      pin(true);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = st.current;
    const move = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
    if (move) {
      e.preventDefault();
      if (!k.shown) show(true);
      aimAt(k.aim.x + move[0], k.aim.y + move[1]);
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      nudgeZoom(1);
    } else if (e.key === "-" || e.key === "_") {
      e.preventDefault();
      nudgeZoom(-1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!k.shown) show(true);
      pin(!k.pinned);
    } else if (e.key === "Escape" && k.shown) {
      pin(false);
      show(false);
    }
  };

  const vars = { ...style, "--cl-d": `${D}px`, "--cl-r": `${R}px` } as CSSProperties;

  return (
    <div ref={wrap} className={className ? `${s.root} ${className}` : s.root} style={vars}>
      <div
        ref={root}
        className={s.stage}
        role="img"
        aria-label={label}
        tabIndex={0}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        onFocus={() => {
          if (!st.current.shown) show(true);
        }}
      >
        <div className={s.base} aria-hidden="true">{content}</div>

        <div ref={lens} className={s.lens} aria-hidden="true">
          <div
            className={s.shell}
            data-shown={shown ? "" : undefined}
            data-pinned={pinned ? "" : undefined}
            data-pressed={pressed ? "" : undefined}
          >
            <div className={s.rim} />
            <div className={s.aurora} />
            <div className={s.glass}>
              <div ref={inner} className={s.content} style={{ width: box.w || undefined, height: box.h || undefined }}>
                {content}
              </div>
            </div>
          </div>
        </div>

        <p className={s.sr} aria-live="polite">
          {shown ? `${z.toFixed(1)}×${pinned ? ", pinned" : ""}` : ""}
        </p>
      </div>
      {/* touch only: the one-tap form of the pinch */}
      <div className={s.zoomBar}>
        <button type="button" className={s.step} aria-label="Zoom out" disabled={z <= MIN} onClick={() => nudgeZoom(-1)}>
          −
        </button>
        <span className={s.value} aria-hidden="true">{z.toFixed(1)}×</span>
        <button type="button" className={s.step} aria-label="Zoom in" disabled={z >= MAX} onClick={() => nudgeZoom(1)}>
          +
        </button>
      </div>
    </div>
  );
}

export default ColorLoupe;
