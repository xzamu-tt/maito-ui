// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./LoadBearingTide.css";
import "../../tokens.css";

export interface LoadBearingTideProps {
  tide?: number;
}

const s = {
  root: "maito-load-bearing-tide",
  active: "maito-load-bearing-tide-active",
  tank: "maito-load-bearing-tide-tank",
  clip: "maito-load-bearing-tide-clip",
  water: "maito-load-bearing-tide-water",
  wave: "maito-load-bearing-tide-wave",
  body: "maito-load-bearing-tide-body",
  rider: "maito-load-bearing-tide-rider",
  disc: "maito-load-bearing-tide-disc",
  ring: "maito-load-bearing-tide-ring",
  face: "maito-load-bearing-tide-face",
  unit: "maito-load-bearing-tide-unit",
  readout: "maito-load-bearing-tide-readout",
};

/* range inset inside the tank, px (matches the CSS) */
const INSET = 36;
/* release spring, in level units */
const K = 170, C = 15;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const shift = (pos: number) => `translate3d(0,${((1 - pos) * 100).toFixed(3)}%,0)`;
/* past a limit the level only gives a little, then holds */
const band = (r: number) => (r > 1 ? 1 + 0.08 * Math.tanh((r - 1) * 4) : r < 0 ? 0.08 * Math.tanh(r * 4) : r);

export function LoadBearingTide({ tide = 55 }: LoadBearingTideProps) {
  const [init] = useState(() => clamp(tide, 0, 100) / 100);
  const [value, setValue] = useState(Math.round(init * 100));
  const [shown, setShown] = useState(Math.round(init * 100));
  const [active, setActive] = useState(false);

  const tankRef = useRef<HTMLDivElement>(null);
  const waterRef = useRef<HTMLDivElement>(null);
  const riderRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<SVGSVGElement>(null);
  const discRef = useRef<HTMLDivElement>(null);
  const tapRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const sim = useRef({ pos: init, vel: 0, target: init, ptr: init, off: 0, amp: 0, phase: 0, side: 0, shown: Math.round(init * 100), drag: false, raf: 0, last: 0 });

  const tick = (now: number) => {
    const m = sim.current;
    const dt = clamp((now - m.last) / 1000, 0.001, 0.032);
    m.last = now;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (still) {
      m.pos = m.drag ? clamp(m.ptr, 0, 1) : m.target;
      m.vel = m.off = m.amp = 0;
    } else if (m.drag) {
      /* 1:1 with the pointer; the grab offset melts away */
      m.off *= Math.exp(-dt * 18);
      const next = band(m.ptr) + m.off;
      m.vel = m.vel * 0.7 + ((next - m.pos) / dt) * 0.3;
      m.pos = next;
    } else {
      m.vel += (-K * (m.pos - m.target) - C * m.vel) * dt;
      m.pos += m.vel * dt;
    }

    /* the surface wakes with speed and calms flat */
    if (!still) {
      m.amp += (Math.min(1, Math.abs(m.vel) / 1.2) - m.amp) * Math.min(1, dt * 7);
      m.phase = (m.phase + dt * (0.4 + m.amp)) % 1;
    }

    const rest = m.drag ? Math.abs(m.off) < 0.0005 : Math.abs(m.pos - m.target) < 0.0005;
    const done = still || (rest && Math.abs(m.vel) < 0.004 && m.amp < 0.02);
    if (done) {
      if (!m.drag) m.pos = m.target;
      m.vel = m.amp = 0;
    }

    const y = shift(m.pos);
    if (waterRef.current) waterRef.current.style.transform = y;
    if (riderRef.current) riderRef.current.style.transform = y;
    if (waveRef.current) waveRef.current.style.transform = `translate3d(${(-m.phase * 50).toFixed(2)}%,0,0) scaleY(${m.amp.toFixed(3)})`;

    /* the number rolls with the water but never overshoots the target */
    let n = Math.round(clamp(m.pos, 0, 1) * 100);
    if (!m.drag) {
      if (m.side === 0 || Math.sign(m.target - m.pos) !== m.side) {
        m.side = 0;
        n = Math.round(m.target * 100);
      }
    }
    if (n !== m.shown) {
      m.shown = n;
      setShown(n);
    }

    m.raf = done ? 0 : requestAnimationFrame(tick);
  };

  const kick = () => {
    const m = sim.current;
    if (m.raf) return;
    m.last = performance.now();
    m.raf = requestAnimationFrame(tick);
  };

  const goTo = (level: number) => {
    const m = sim.current;
    m.target = clamp(Math.round(level * 100) / 100, 0, 1);
    m.side = Math.sign(m.target - m.pos);
    setValue(Math.round(m.target * 100));
    kick();
  };

  useEffect(() => {
    const t = clamp(tide, 0, 100) / 100;
    if (t !== sim.current.target) goTo(t);
  }, [tide]);

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  const fromY = (clientY: number) => {
    const r = tankRef.current?.getBoundingClientRect();
    if (!r) return sim.current.pos;
    return 1 - (clientY - r.top - INSET) / (r.height - INSET * 2);
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    /* a finger drags only from the disc; anywhere else it taps a level, so the page can still scroll */
    if (e.pointerType === "touch" && !(e.target as Element).closest(`.${s.disc}`)) {
      tapRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    discRef.current?.focus({ preventScroll: true });
    const m = sim.current;
    m.drag = true;
    m.ptr = fromY(e.clientY);
    m.off = m.pos - band(m.ptr);
    setActive(true);
    kick();
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const m = sim.current;
    if (!m.drag) return;
    m.ptr = fromY(e.clientY);
    kick();
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const m = sim.current;
    const tap = tapRef.current;
    tapRef.current = null;
    if (tap && tap.id === e.pointerId && e.type === "pointerup" && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 10) goTo(fromY(e.clientY));
    if (!m.drag) return;
    m.drag = false;
    setActive(false);
    /* keep the throw: land a little further along the way it was moving */
    goTo(m.pos + m.vel * 0.1);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step: Record<string, number> = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05, PageUp: 0.2, PageDown: -0.2 };
    let next: number | null = null;
    if (e.key in step) next = sim.current.target + step[e.key];
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 1;
    if (next === null) return;
    e.preventDefault();
    goTo(next);
  };

  return (
    <div className={active ? `${s.root} ${s.active}` : s.root}>
      <div ref={tankRef} className={s.tank} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <div className={s.clip} aria-hidden="true">
          <div ref={waterRef} className={s.water} style={{ transform: shift(init) }}>
            <svg ref={waveRef} className={s.wave} viewBox="0 0 400 12" preserveAspectRatio="none">
              <path d="M0 12C50 12 50 0 100 0S150 12 200 12S250 0 300 0S350 12 400 12Z" />
            </svg>
            <div className={s.body} />
          </div>
        </div>
        <div ref={riderRef} className={s.rider} style={{ transform: shift(init) }}>
          <span className={s.readout} aria-hidden="true">{shown}%</span>
          <div
            ref={discRef}
            className={s.disc}
            role="slider"
            tabIndex={0}
            aria-label="Tide level"
            aria-orientation="vertical"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={active ? shown : value}
            aria-valuetext={`${active ? shown : value}%`}
            onKeyDown={onKey}
          >
            <span className={s.ring} aria-hidden="true" />
            <span className={s.face}>
              {shown}
              <span className={s.unit}>%</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
