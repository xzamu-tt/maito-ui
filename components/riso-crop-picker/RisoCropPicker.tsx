// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import "./RisoCropPicker.css";
import "../../tokens.css";

const s = {
  root: "maito-riso-crop-picker",
  frame: "maito-riso-crop-picker-frame",
  shadow: "maito-riso-crop-picker-shadow",
  box: "maito-riso-crop-picker-box",
  ring: "maito-riso-crop-picker-ring",
  handle: "maito-riso-crop-picker-handle",
  grip: "maito-riso-crop-picker-grip",
  size: "maito-riso-crop-picker-size",
  times: "maito-riso-crop-picker-times",
  digit: "maito-riso-crop-picker-digit",
  reel: "maito-riso-crop-picker-reel",
  sr: "maito-riso-crop-picker-sr",
};

export type Region = { x: number; y: number; width: number; height: number };

export type RisoCropPickerProps = {
  /** Lock the region to a ratio. Shift keeps the current ratio either way. */
  ratio?: "free" | "16-9" | "1-1";
  /** Called when a drag ends or a key changes the region, in CSS pixels. */
  onChange?: (region: Region) => void;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
};

type Mode = "new" | "move" | "nw" | "ne" | "sw" | "se";
type Drag = { mode: Mode; px: number; py: number; start: Region; aspect: number | null; live: boolean; t: number; touch: boolean };

const MIN = 24;
const STEP = 8;
const RATIOS = { free: null, "16-9": 16 / 9, "1-1": 1 } as const;
const CORNERS = ["nw", "ne", "se", "sw"] as const;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** Resistance past a limit: follows less and less the further you pull. */
const band = (over: number) => (over * 0.4) / (1 + Math.abs(over) / 140);

function fit(r: Region, w: number, h: number): Region {
  const width = clamp(r.width, MIN, w);
  const height = clamp(r.height, MIN, h);
  return { x: clamp(r.x, 0, w - width), y: clamp(r.y, 0, h - height), width, height };
}

function centered(w: number, h: number, aspect: number | null): Region {
  let width = Math.round(w * 0.56);
  let height = Math.round(h * 0.46);
  if (aspect) height = Math.round(width / aspect);
  if (height > h * 0.7) {
    height = Math.round(h * 0.7);
    if (aspect) width = Math.round(height * aspect);
  }
  return { x: Math.round((w - width) / 2), y: Math.round((h - height) / 2), width, height };
}

function resize(d: Drag, dx: number, dy: number, aspect: number | null): Region {
  const { start: r, mode } = d;
  const left = mode === "nw" || mode === "sw";
  const top = mode === "nw" || mode === "ne";
  let width = Math.max(MIN, r.width + (left ? -dx : dx));
  let height = Math.max(MIN, r.height + (top ? -dy : dy));
  if (aspect) {
    if (Math.abs(dx) * aspect > Math.abs(dy)) height = width / aspect;
    else width = height * aspect;
  }
  return { x: left ? r.x + r.width - width : r.x, y: top ? r.y + r.height - height : r.y, width, height };
}

const rounded = (r: Region): Region => ({
  x: Math.round(r.x),
  y: Math.round(r.y),
  width: Math.round(r.width),
  height: Math.round(r.height),
});

function Roll({ value }: { value: number }) {
  const chars = String(value).split("");
  return (
    <>
      {chars.map((c, i) => (
        <span key={chars.length - i} className={s.digit}>
          <span className={s.reel} style={{ transform: `translateY(${-Number(c) * 10}%)` }}>
            {DIGITS.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </span>
        </span>
      ))}
    </>
  );
}

export function RisoCropPicker({
  ratio = "free",
  onChange,
  ariaLabel = "Crop region",
  className,
  style,
}: RisoCropPickerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef<HTMLSpanElement>(null);
  /** Where the region belongs. */
  const region = useRef<Region>({ x: 0, y: 0, width: 0, height: 0 });
  /** Where the frame is drawn right now: position, scale and their speeds. */
  const view = useRef({ x: 0, y: 0, vx: 0, vy: 0, s: 1, vs: 0 });
  const goal = useRef(1);
  const drag = useRef<Drag | null>(null);
  const raf = useRef(0);
  const last = useRef(0);
  const reduced = useRef(false);
  const liveTimer = useRef(0);
  const flashTimer = useRef(0);
  const [ready, setReady] = useState(false);
  const [held, setHeld] = useState(false);
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [live, setLive] = useState("");

  const bounds = () => {
    const el = rootRef.current;
    return { w: el?.clientWidth ?? 0, h: el?.clientHeight ?? 0 };
  };

  const paint = useCallback(() => {
    const r = region.current;
    const v = view.current;
    const frame = frameRef.current;
    if (frame) {
      frame.style.transform = `translate3d(${v.x}px, ${v.y}px, 0) scale(${v.s})`;
      frame.style.width = `${r.width}px`;
      frame.style.height = `${r.height}px`;
    }
    const size = sizeRef.current;
    size?.toggleAttribute("data-inside", r.y < 36);
    if (size) {
      /* under a finger the size stays at the top of the picker */
      const top = drag.current?.touch;
      size.style.left = top ? `${(rootRef.current!.clientWidth - size.offsetWidth) / 2 - v.x}px` : "";
      size.style.top = top ? `${8 - v.y}px` : "";
      size.style.bottom = top ? "auto" : "";
    }
    const w = Math.round(r.width);
    const h = Math.round(r.height);
    setDims((d) => (d.w === w && d.h === h ? d : { w, h }));
  }, []);

  const tick = useCallback(
    (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - last.current) / 1000));
      last.current = now;
      const v = view.current;
      const r = region.current;
      const free = !drag.current?.live;
      if (free) {
        v.vx += ((r.x - v.x) * 230 - v.vx * 25) * dt;
        v.vy += ((r.y - v.y) * 230 - v.vy * 25) * dt;
        v.x += v.vx * dt;
        v.y += v.vy * dt;
      }
      v.vs += ((goal.current - v.s) * 300 - v.vs * 14) * dt;
      v.s += v.vs * dt;
      const still =
        Math.abs(goal.current - v.s) < 0.0005 &&
        Math.abs(v.vs) < 0.005 &&
        (!free || (Math.abs(r.x - v.x) < 0.1 && Math.abs(r.y - v.y) < 0.1 && Math.abs(v.vx) < 2 && Math.abs(v.vy) < 2));
      if (still) {
        v.s = goal.current;
        v.vs = 0;
        if (free) Object.assign(v, { x: r.x, y: r.y, vx: 0, vy: 0 });
        raf.current = 0;
      } else raf.current = requestAnimationFrame(tick);
      paint();
    },
    [paint],
  );

  const snap = useCallback(() => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    goal.current = 1;
    Object.assign(view.current, { x: region.current.x, y: region.current.y, vx: 0, vy: 0, s: 1, vs: 0 });
    paint();
  }, [paint]);

  const run = useCallback(() => {
    if (reduced.current) return snap();
    if (raf.current) return;
    last.current = performance.now() - 16;
    raf.current = requestAnimationFrame(tick);
  }, [snap, tick]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reduced.current = mq.matches;
      if (mq.matches) snap();
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [snap]);

  useLayoutEffect(() => {
    const { w, h } = bounds();
    region.current = centered(w, h, RATIOS[ratio]);
    snap();
    setReady(true);
  }, [ratio, snap]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const { w, h } = bounds();
      region.current = fit(region.current, w, h);
      if (!drag.current) snap();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [snap]);

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      window.clearTimeout(liveTimer.current);
      window.clearTimeout(flashTimer.current);
    },
    [],
  );

  const announce = () => {
    window.clearTimeout(liveTimer.current);
    liveTimer.current = window.setTimeout(() => {
      const r = rounded(region.current);
      setLive(`Region ${r.width} by ${r.height}`);
    }, 400);
  };

  const local = (e: { clientX: number; clientY: number }) => {
    const b = rootRef.current!.getBoundingClientRect();
    return { x: e.clientX - b.left - rootRef.current!.clientLeft, y: e.clientY - b.top - rootRef.current!.clientTop };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || drag.current) return;
    const target = (e.target as HTMLElement).closest<HTMLElement>("[data-grip]");
    const mode = (target?.dataset.grip as Mode | undefined) ?? "new";
    const p = local(e);
    const v = view.current;
    // Catch the frame where it is drawn, so a grab in mid-glide does not jump.
    const start = { ...region.current, x: v.x, y: v.y };
    drag.current = { mode, px: p.x, py: p.y, start, aspect: RATIOS[ratio], live: mode !== "new", t: e.timeStamp, touch: e.pointerType !== "mouse" };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.preventDefault();
    if (mode === "new") return;
    region.current = { ...start };
    v.vx = v.vy = 0;
    window.clearTimeout(flashTimer.current);
    setHeld(true);
    goal.current = mode === "move" ? 0.985 : 1;
    v.vs -= 0.25;
    run();
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const p = local(e);
    const dx = p.x - d.px;
    const dy = p.y - d.py;
    const { w, h } = bounds();
    const v = view.current;
    if (!d.live) {
      if (Math.hypot(dx, dy) < 4) return;
      d.live = true;
      window.clearTimeout(flashTimer.current);
      setHeld(true);
    }
    if (d.mode === "move") {
      const raw = { ...d.start, x: d.start.x + dx, y: d.start.y + dy };
      const c = fit(raw, w, h);
      const x = c.x + band(raw.x - c.x);
      const y = c.y + band(raw.y - c.y);
      const dt = Math.max(1, e.timeStamp - d.t) / 1000;
      v.vx = v.vx * 0.4 + ((x - v.x) / dt) * 0.6;
      v.vy = v.vy * 0.4 + ((y - v.y) / dt) * 0.6;
      d.t = e.timeStamp;
      region.current = c;
      v.x = x;
      v.y = y;
    } else {
      const aspect = d.aspect ?? (e.shiftKey && d.mode !== "new" ? d.start.width / d.start.height || 1 : null);
      let next: Region;
      if (d.mode === "new") {
        const width = Math.max(MIN, Math.abs(dx));
        const height = aspect ? width / aspect : Math.max(MIN, Math.abs(dy));
        next = { x: dx < 0 ? d.px - width : d.px, y: dy < 0 ? d.py - height : d.py, width, height };
      } else next = resize(d, dx, dy, aspect);
      region.current = fit(next, w, h);
      v.x = region.current.x;
      v.y = region.current.y;
    }
    paint();
    announce();
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const v = view.current;
    const { w, h } = bounds();
    if (e.type === "pointercancel") {
      /* the page took the swipe to scroll: put the region back */
      region.current = fit(d.start, w, h);
      v.vx = v.vy = 0;
      setHeld(false);
      goal.current = 1;
      run();
      return;
    }
    if (!d.live) {
      if (!d.touch) return;
      /* a tap outside brings the region to the finger */
      const r = region.current;
      region.current = fit({ ...r, x: d.px - r.width / 2, y: d.py - r.height / 2 }, w, h);
      run();
      announce();
      onChange?.(rounded(region.current));
      return;
    }
    if (d.mode === "move" && e.timeStamp - d.t < 80) {
      v.vx = clamp(v.vx, -2400, 2400);
      v.vy = clamp(v.vy, -2400, 2400);
      const r = region.current;
      region.current = fit({ ...r, x: r.x + v.vx * 0.14, y: r.y + v.vy * 0.14 }, w, h);
    } else v.vx = v.vy = 0;
    setHeld(false);
    goal.current = 1;
    v.vs += 0.55;
    run();
    announce();
    onChange?.(rounded(region.current));
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!dir || drag.current) return;
    e.preventDefault();
    const r = region.current;
    const { w, h } = bounds();
    const [dx, dy] = dir.map((n) => n * STEP);
    if (e.shiftKey) {
      const lock = RATIOS[ratio];
      const width = r.width + (lock && dy ? dy * lock : dx);
      region.current = fit({ ...r, width, height: lock ? width / lock : r.height + dy }, w, h);
    } else region.current = fit({ ...r, x: r.x + dx, y: r.y + dy }, w, h);
    setHeld(true);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setHeld(false), 180);
    paint();
    run();
    announce();
    onChange?.(rounded(region.current));
  };

  return (
    <div
      ref={rootRef}
      className={[s.root, className].filter(Boolean).join(" ")}
      style={style}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div ref={frameRef} className={s.frame} data-ready={ready || undefined} data-held={held || undefined}>
        <span className={s.shadow} aria-hidden="true" />
        <div
          className={s.box}
          data-grip="move"
          tabIndex={0}
          role="group"
          aria-roledescription="region"
          aria-label={ariaLabel}
          aria-description="Arrows move it, Shift and arrows resize it"
          onKeyDown={onKeyDown}
        />
        <span className={s.ring} aria-hidden="true" />
        <span className={s.grip} data-grip="move" aria-hidden="true" />
        {CORNERS.map((c) => (
          <span key={c} className={s.handle} data-grip={c} data-corner={c} aria-hidden="true" />
        ))}
        <span ref={sizeRef} className={s.size} aria-hidden="true">
          <Roll value={dims.w} />
          <span className={s.times}>×</span>
          <Roll value={dims.h} />
        </span>
      </div>
      <span className={s.sr} aria-live="polite">
        {live}
      </span>
    </div>
  );
}

export default RisoCropPicker;
