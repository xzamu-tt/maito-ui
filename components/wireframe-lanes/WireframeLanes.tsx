// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import "./WireframeLanes.css";
import "../../tokens.css";

const s = {
  root: "maito-wireframe-lanes",
  svg: "maito-wireframe-lanes-svg",
  main: "maito-wireframe-lanes-main",
  wire: "maito-wireframe-lanes-wire",
  glow: "maito-wireframe-lanes-glow",
  stopA: "maito-wireframe-lanes-stop-a",
  stopB: "maito-wireframe-lanes-stop-b",
  stopC: "maito-wireframe-lanes-stop-c",
  handle: "maito-wireframe-lanes-handle",
  knob: "maito-wireframe-lanes-knob",
  aurora: "maito-wireframe-lanes-aurora",
  dot: "maito-wireframe-lanes-dot",
  check: "maito-wireframe-lanes-check",
  pulse: "maito-wireframe-lanes-pulse",
  sr: "maito-wireframe-lanes-sr",
};

export type Lane = { id: string };

export type LaneMergeResult = { merged: string[] };

export type WireframeLanesProps = {
  lanes?: Lane[];
  density?: "regular" | "compact";
  /** Accessible name of the joint. */
  label?: string;
  onMerge?: (result: LaneMergeResult) => void;
  className?: string;
  style?: CSSProperties;
};

export const DEFAULT_LANES: Lane[] = [{ id: "a1" }, { id: "a2" }, { id: "a3" }];

const MAIN_Y = 32;
const STIFFNESS = 220;
const DAMPING = 18;
const LAG = 0.035; // seconds of trail added per lane
const KICK = 1.2; // counter-move before a toggle

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const rubber = (x: number) => (0.35 * x) / (1 + 1.2 * x);
const band = (raw: number) => (raw < 0 ? -rubber(-raw) : raw > 1 ? 1 + rubber(raw - 1) : raw);

export function WireframeLanes({
  lanes = DEFAULT_LANES,
  density = "regular",
  label = "Merge lanes",
  onMerge,
  className,
  style,
}: WireframeLanesProps) {
  const gradId = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const raf = useRef(0);
  const last = useRef(0);
  const sim = useRef({ pos: 0, vel: 0, target: 0, lp: [] as number[], dragging: false, merged: false, reduced: false });
  const grab = useRef({ offset: 0, startX: 0, moved: false, lastP: 0, lastT: 0, vel: 0 });
  const live = useRef({ ids: lanes.map((l) => l.id), onMerge });
  const [width, setWidth] = useState(0);
  const [frame, setFrame] = useState({ pos: 0, lp: [] as number[] });
  const [merged, setMerged] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [announce, setAnnounce] = useState("");

  useEffect(() => {
    live.current = { ids: lanes.map((l) => l.id), onMerge };
  });

  useLayoutEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth((w) => (Math.abs(w - e.contentRect.width) > 0.5 ? e.contentRect.width : w)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      sim.current.reduced = mq.matches;
    };
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, []);

  const mark = () => {
    const m = sim.current;
    const on = m.dragging ? m.merged && m.pos > 0.85 : m.target === 1 && (m.merged || m.pos >= 0.97);
    if (on === m.merged) return;
    m.merged = on;
    setMerged(on);
    setAnnounce(on ? "Lanes merged" : "Lanes split");
    if (on) live.current.onMerge?.({ merged: live.current.ids });
  };

  const tick = (now: number) => {
    const m = sim.current;
    const n = live.current.ids.length;
    const dt = clamp((now - last.current) / 1000, 0.001, 0.032);
    last.current = now;
    let still = true;
    if (!m.dragging) {
      m.vel += (-STIFFNESS * (m.pos - m.target) - DAMPING * m.vel) * dt;
      m.pos += m.vel * dt;
      if (Math.abs(m.pos - m.target) < 0.0015 && Math.abs(m.vel) < 0.02) {
        m.pos = m.target;
        m.vel = 0;
      } else still = false;
    }
    for (let i = 0; i < n; i++) {
      const cur = m.lp[i] ?? m.pos;
      const next = i === 0 ? m.pos : cur + (m.pos - cur) * (1 - Math.exp(-dt / (LAG * i)));
      if (Math.abs(next - m.pos) < 0.0015) m.lp[i] = m.pos;
      else {
        m.lp[i] = next;
        still = false;
      }
    }
    m.lp.length = n;
    mark();
    setFrame({ pos: m.pos, lp: m.lp.slice() });
    raf.current = still ? 0 : requestAnimationFrame(tick);
  };

  const start = () => {
    if (raf.current) return;
    last.current = performance.now();
    raf.current = requestAnimationFrame(tick);
  };

  const goTo = (target: number, kick = 0) => {
    const m = sim.current;
    m.target = target;
    if (m.reduced) {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      m.pos = target;
      m.vel = 0;
      m.lp = live.current.ids.map(() => target);
      mark();
      setFrame({ pos: m.pos, lp: m.lp.slice() });
      return;
    }
    m.vel += kick;
    start();
  };

  const toggle = () => {
    const to = sim.current.target >= 0.5 ? 0 : 1;
    goTo(to, to === 1 ? -KICK : KICK);
  };

  const gap = density === "compact" ? 40 : 56;
  const height = MAIN_Y + gap * lanes.length + 24;
  const narrow = width < 480;
  const range = narrow ? 64 : 104;
  const jointX0 = Math.max(150, width - range - (narrow ? 30 : 44));
  const jointX = jointX0 + range * frame.pos;
  const end = jointX0 - (narrow ? 36 : 60);

  const paths = lanes.map((lane, i) => {
    const y = MAIN_Y + gap * (i + 1);
    const raw = frame.lp[i] ?? frame.pos;
    const p = clamp(raw);
    const fork = 6 + (lanes.length - 1 - i) * (narrow ? 10 : 16);
    const begin = fork + (narrow ? 30 : 40);
    const ex = jointX0 + range * raw;
    const ey = y + (MAIN_Y - y) * p;
    const dx = ex - end;
    const d = `M${fork} ${MAIN_Y} C${fork + 22} ${MAIN_Y} ${fork + 18} ${y} ${begin} ${y} L${end} ${y} C${end + dx * 0.55} ${y} ${ex - dx * 0.35} ${ey} ${ex} ${ey}`;
    return { id: lane.id, d, p };
  });

  const pointerP = (e: PointerEvent) => {
    const box = svgRef.current?.getBoundingClientRect();
    return box ? (e.clientX - box.left - jointX0) / range : 0;
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    /* a finger can tap or swipe anywhere on the joint; a mouse uses the knob */
    if (e.pointerType === "mouse" && !(e.target as Element).closest(`.${s.handle}`)) return;
    const m = sim.current;
    e.currentTarget.setPointerCapture(e.pointerId);
    m.dragging = true;
    m.vel = 0;
    grab.current = { offset: pointerP(e) - m.pos, startX: e.clientX, moved: false, lastP: m.pos, lastT: e.timeStamp, vel: 0 };
    setDragging(true);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const m = sim.current;
    const g = grab.current;
    if (!m.dragging) return;
    if (Math.abs(e.clientX - g.startX) > 3) g.moved = true;
    if (!g.moved) return;
    const p = band(pointerP(e) - g.offset);
    const dt = (e.timeStamp - g.lastT) / 1000;
    if (dt > 0) g.vel = g.vel * 0.4 + ((p - g.lastP) / dt) * 0.6;
    g.lastP = p;
    g.lastT = e.timeStamp;
    m.pos = p;
    start();
  };

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const m = sim.current;
    const g = grab.current;
    if (!m.dragging) return;
    m.dragging = false;
    setDragging(false);
    if (!g.moved && e.type === "pointerup") return toggle();
    if (!g.moved) return goTo(m.target); // a scroll took the finger
    m.vel = e.timeStamp - g.lastT > 80 ? 0 : clamp(g.vel, -8, 8);
    goTo(m.pos + m.vel * 0.12 >= 0.5 ? 1 : 0);
  };

  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1 }[e.key];
    if (step != null) goTo(clamp(Math.round((sim.current.target + step) * 10) / 10));
    else if (e.key === "Enter" || e.key === " ") toggle();
    else if (e.key === "End") goTo(1);
    else if (e.key === "Home" || e.key === "Escape") goTo(0);
    else return;
    e.preventDefault();
  };

  return (
    <div
      className={[s.root, className].filter(Boolean).join(" ")}
      style={style}
      data-density={density}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <svg ref={svgRef} className={s.svg} width="100%" height={height} aria-hidden="true">
        {width > 0 && (
          <>
            <defs>
              <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1={end - 80} y1="0" x2={jointX0 + range} y2="0">
                <stop className={s.stopA} offset="0" />
                <stop className={s.stopB} offset="0.55" />
                <stop className={s.stopC} offset="1" />
              </linearGradient>
            </defs>
            {paths.map((g) => (
              <g key={g.id}>
                <path className={s.wire} d={g.d} />
                <path className={s.glow} d={g.d} stroke={`url(#${gradId})`} style={{ opacity: g.p }} />
              </g>
            ))}
            <line className={s.main} x1="0" y1={MAIN_Y} x2={width} y2={MAIN_Y} />
          </>
        )}
      </svg>
      {width > 0 && (
        <div
          className={s.handle}
          style={{ transform: `translate(${jointX - 22}px, ${MAIN_Y - 22}px)` }}
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(clamp(frame.pos) * 100)}
          aria-valuetext={merged ? "Merged" : frame.pos <= 0 ? "Split" : undefined}
          data-dragging={dragging || undefined}
          data-merged={merged || undefined}
          onKeyDown={onKey}
        >
          <span className={s.knob}>
            <span className={s.pulse} />
            <span className={s.aurora} />
            <span className={s.dot} />
            <svg className={s.check} width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M3 7.4 5.8 10 11 4.2" />
            </svg>
          </span>
        </div>
      )}
      <p className={s.sr} aria-live="polite">
        {announce}
      </p>
    </div>
  );
}

export default WireframeLanes;
