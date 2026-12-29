// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./JellyLens.css";
import "../../tokens.css";

export interface JellyLensProps {
  /** Magnification inside the lens. */
  zoom?: number;
  /** The amount under the lens. */
  value?: string;
  /** What the lens reveals over the amount. */
  altValue?: string;
  className?: string;
}

const P = "maito-jelly-lens";
const R = 48; // lens radius, px
const REST = 0.82; // lens scale when nobody holds it
export const DEFAULT_VALUE = "$1,280.00";
export const DEFAULT_ALT_VALUE = "€1,176.40";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Past a limit the lens follows the pointer at a third of the distance. */
const band = (v: number, a: number, b: number) => (v < a ? a - (a - v) * 0.35 : v > b ? b + (v - b) * 0.35 : v);

export function JellyLens({ zoom = 1.15, value: BASE = DEFAULT_VALUE, altValue: ALT = DEFAULT_ALT_VALUE, className }: JellyLensProps) {
  const altRef = useRef(ALT);
  altRef.current = ALT;
  const rootRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const jellyRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  const sim = useRef({
    w: 0, h: 0, x: 0, y: 0, vx: 0, vy: 0,
    tx: null as number | null, ty: null as number | null,
    s: REST, sv: 0, e: 0, ev: 0, a: 0,
    held: false, offX: 0, offY: 0, lastT: 0,
    raf: 0, prev: 0, reduced: false, said: "",
  });

  /* touch: after a finger uses the lens, the whole amount shows above, clear of the finger */
  const [shown, setShown] = useState(false);
  const touch = useRef<null | { x: number; from: number; moved: boolean }>(null);
  useEffect(() => {
    const out = (e: globalThis.PointerEvent) => { if (!rootRef.current?.contains(e.target as Node)) setShown(false); };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, []);

  const api = useRef({ start: () => {}, paint: () => {} });

  useLayoutEffect(() => {
    const root = rootRef.current, lens = lensRef.current, jelly = jellyRef.current, view = viewRef.current;
    if (!root || !lens || !jelly || !view) return;
    const m = sim.current;
    m.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const paint = () => {
      const sx = m.s * (1 + m.e), sy = m.s * (1 - m.e);
      const lx = m.x - R, ly = m.y - R;
      lens.style.transform = `translate3d(${lx.toFixed(2)}px,${ly.toFixed(2)}px,0)`;
      jelly.style.transform = `rotate(${m.a.toFixed(4)}rad) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
      view.style.transform =
        `scale(${(1 / sx).toFixed(4)},${(1 / sy).toFixed(4)}) rotate(${(-m.a).toFixed(4)}rad) ` +
        `scale(${zoomRef.current}) translate(${(-lx).toFixed(2)}px,${(-ly).toFixed(2)}px)`;
    };

    const rest = () => {
      const span = Math.max(1, m.w - 2 * R);
      lens.setAttribute("aria-valuenow", String(Math.round(clamp((m.x - R) / span, 0, 1) * 100)));
      const v = valueRef.current, live = liveRef.current;
      if (!v || !live) return;
      const rb = root.getBoundingClientRect(), vb = v.getBoundingClientRect();
      const over = m.x > vb.left - rb.left && m.x < vb.right - rb.left && m.y > vb.top - rb.top - R / 2 && m.y < vb.bottom - rb.top + R / 2;
      const say = over ? altRef.current : "";
      if (say !== m.said) { m.said = say; live.textContent = say; }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - m.prev) / 1000 || 0.016);
      m.prev = now;
      const minX = R, maxX = m.w - R, minY = R, maxY = m.h - R;

      if (m.held) {
        // position is set 1:1 by the pointer; velocity fades if the pointer waits
        const f = Math.exp(-9 * dt);
        m.vx *= f; m.vy *= f;
      } else if (m.tx !== null && m.ty !== null) {
        m.vx += ((m.tx - m.x) * 220 - m.vx * 24) * dt;
        m.vy += ((m.ty - m.y) * 220 - m.vy * 24) * dt;
        m.x += m.vx * dt; m.y += m.vy * dt;
        if (Math.hypot(m.tx - m.x, m.ty - m.y) < 0.3 && Math.hypot(m.vx, m.vy) < 4) {
          m.x = m.tx; m.y = m.ty; m.tx = m.ty = null; m.vx = m.vy = 0;
        }
      } else {
        // glide on the release velocity, spring back from the walls
        const ox = m.x < minX ? minX - m.x : m.x > maxX ? maxX - m.x : 0;
        const oy = m.y < minY ? minY - m.y : m.y > maxY ? maxY - m.y : 0;
        m.vx += ox * 260 * dt; m.vy += oy * 260 * dt;
        m.vx *= Math.exp(-(ox ? 16 : 3.4) * dt);
        m.vy *= Math.exp(-(oy ? 16 : 3.4) * dt);
        m.x += m.vx * dt; m.y += m.vy * dt;
      }

      const speed = Math.hypot(m.vx, m.vy);
      if (speed > 40) m.a = Math.atan2(m.vy, m.vx);
      const ts = m.held ? 1 : REST;
      const te = Math.min(speed / 3200, 0.2);
      m.sv += ((ts - m.s) * 260 - m.sv * 16) * dt; m.s += m.sv * dt;
      m.ev += ((te - m.e) * 320 - m.ev * 14) * dt; m.e += m.ev * dt;

      const inside = m.x >= minX - 0.3 && m.x <= maxX + 0.3 && m.y >= minY - 0.3 && m.y <= maxY + 0.3;
      const calm = speed < 3 && Math.abs(m.sv) < 0.004 && Math.abs(ts - m.s) < 0.0015 && Math.abs(m.ev) < 0.004 && Math.abs(m.e) < 0.0015;
      if (calm && m.tx === null && (m.held || inside)) {
        m.s = ts; m.sv = 0; m.e = 0; m.ev = 0; m.vx = m.vy = 0;
        if (!m.held) { m.x = clamp(m.x, minX, maxX); m.y = clamp(m.y, minY, maxY); }
        m.raf = 0;
        paint();
        if (!m.held) rest();
        return;
      }
      paint();
      m.raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (m.reduced) {
        // static final state: no spring, no wobble
        if (m.tx !== null && m.ty !== null) { m.x = m.tx; m.y = m.ty; m.tx = m.ty = null; }
        if (!m.held) { m.x = clamp(m.x, R, m.w - R); m.y = clamp(m.y, R, m.h - R); }
        m.s = m.held ? 1 : REST; m.sv = m.e = m.ev = m.vx = m.vy = 0;
        paint();
        if (!m.held) rest();
        return;
      }
      if (m.raf) return;
      m.prev = performance.now();
      m.raf = requestAnimationFrame(tick);
    };
    api.current = { start, paint };

    const measure = () => {
      const w = root.clientWidth, h = root.clientHeight;
      if (!w || !h) return;
      const first = m.w === 0;
      const fx = first ? 0.31 : m.x / m.w, fy = first ? 0.6 : m.y / m.h;
      m.w = w; m.h = h;
      m.x = clamp(fx * w, R, w - R); m.y = clamp(fy * h, R, h - R);
      view.style.width = `${w}px`; view.style.height = `${h}px`;
      paint();
      rest();
      root.setAttribute("data-ready", "");
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => { ro.disconnect(); cancelAnimationFrame(m.raf); m.raf = 0; };
  }, []);

  useEffect(() => { api.current.paint(); }, [zoom]);

  const local = (e: PointerEvent<HTMLDivElement>) => {
    const b = rootRef.current!.getBoundingClientRect();
    return { px: e.clientX - b.left, py: e.clientY - b.top };
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || e.pointerType !== "mouse") return;
    const m = sim.current, { px, py } = local(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    m.held = true; m.tx = m.ty = null;
    m.offX = px - m.x; m.offY = py - m.y;
    m.vx = m.vy = 0; m.lastT = e.timeStamp;
    m.sv -= 1.3; // anticipation: the drop dips before it swells
    e.currentTarget.setAttribute("data-held", "");
    api.current.start();
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const m = sim.current;
    if (!m.held || e.pointerType !== "mouse") return;
    const { px, py } = local(e);
    const nx = band(px - m.offX, R, m.w - R), ny = band(py - m.offY, R, m.h - R);
    const dt = Math.max(0.004, (e.timeStamp - m.lastT) / 1000);
    m.lastT = e.timeStamp;
    m.vx = m.vx * 0.4 + ((nx - m.x) / dt) * 0.6;
    m.vy = m.vy * 0.4 + ((ny - m.y) / dt) * 0.6;
    m.x = nx; m.y = ny;
    if (m.raf) return; // the running frame paints
    api.current.paint();
    api.current.start();
  };

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const m = sim.current;
    if (!m.held || e.pointerType !== "mouse") return;
    m.held = false;
    const sp = Math.hypot(m.vx, m.vy), cap = 2400;
    if (sp > cap) { m.vx *= cap / sp; m.vy *= cap / sp; }
    e.currentTarget.removeAttribute("data-held");
    api.current.start();
  };

  /* a finger drags anywhere on the card, sideways, and the lens stays on the price; a tap sends it there */
  const valueY = () => {
    const v = valueRef.current!.getBoundingClientRect();
    return v.top + v.height / 2 - rootRef.current!.getBoundingClientRect().top;
  };
  const touchDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    const m = sim.current;
    e.currentTarget.setPointerCapture(e.pointerId);
    touch.current = { x: e.clientX, from: m.x, moved: false };
    m.lastT = e.timeStamp;
  };
  const touchMove = (e: PointerEvent<HTMLDivElement>) => {
    const t = touch.current, m = sim.current;
    if (!t) return;
    const dx = e.clientX - t.x;
    if (!t.moved && Math.abs(dx) < 8) return;
    if (!t.moved) {
      t.moved = true; m.held = true; m.tx = m.ty = null; m.vx = m.vy = 0;
      lensRef.current!.setAttribute("data-held", "");
      setShown(true);
    }
    const nx = band(t.from + dx, R, m.w - R);
    m.vx = m.vx * 0.4 + ((nx - m.x) / Math.max(0.004, (e.timeStamp - m.lastT) / 1000)) * 0.6;
    m.vy = 0;
    m.lastT = e.timeStamp;
    m.x = nx; m.y = valueY();
    api.current.paint();
    api.current.start();
  };
  const touchEnd = (e: PointerEvent<HTMLDivElement>) => {
    const t = touch.current, m = sim.current;
    if (!t) return;
    touch.current = null;
    if (t.moved) {
      m.held = false;
      m.vx = clamp(m.vx, -1200, 1200);
      lensRef.current!.removeAttribute("data-held");
    } else if (e.type === "pointerup") {
      m.tx = clamp(local(e).px, R, m.w - R);
      m.ty = valueY();
      setShown(true);
    } else return;
    api.current.start();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const m = sim.current;
    const step = e.shiftKey ? 48 : 16;
    let x = m.tx ?? m.x, y = m.ty ?? m.y;
    if (e.key === "ArrowLeft") x -= step;
    else if (e.key === "ArrowRight") x += step;
    else if (e.key === "ArrowUp") y -= step;
    else if (e.key === "ArrowDown") y += step;
    else if (e.key === "Home") x = R;
    else if (e.key === "End") x = m.w - R;
    else return;
    e.preventDefault();
    m.tx = clamp(x, R, m.w - R); m.ty = clamp(y, R, m.h - R);
    api.current.start();
  };

  const layer = (alt: boolean) => (
    <div className={`${P}-layer${alt ? ` ${P}-alt` : ""}`}>
      <span className={`${P}-label${shown && !alt ? ` ${P}-told` : ""}`}>{shown && !alt ? ALT : "Total"}</span>
      <span ref={alt ? undefined : valueRef} className={`${P}-value`}>{alt ? ALT : BASE}</span>
    </div>
  );

  return (
    <div ref={rootRef} className={[P, className].filter(Boolean).join(" ")} onPointerDown={touchDown} onPointerMove={touchMove} onPointerUp={touchEnd} onPointerCancel={touchEnd}>
      {layer(false)}
      <div
        ref={lensRef} className={`${P}-lens`} role="slider" tabIndex={0}
        aria-label="Currency lens" aria-valuemin={0} aria-valuemax={100} aria-valuenow={24}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onKeyDown={onKey}
      >
        <div className={`${P}-lift`}>
          <div ref={jellyRef} className={`${P}-jelly`}>
            <div className={`${P}-shadow`} />
            <div className={`${P}-ring`} />
            <div className={`${P}-body`}>
              <div ref={viewRef} className={`${P}-view`} aria-hidden="true">{layer(true)}</div>
            </div>
          </div>
        </div>
      </div>
      <div ref={liveRef} className={`${P}-sr`} aria-live="polite" />
    </div>
  );
}
