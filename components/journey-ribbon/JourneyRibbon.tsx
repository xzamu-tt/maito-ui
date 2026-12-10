// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import "./JourneyRibbon.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const P = "maito-journey-ribbon-";
const c = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).map(n => P + n).join(" ");

export type JourneySize = "wide" | "compact";

export type JourneyRibbonProps = {
  /** Wide or compact ribbon. */
  size?: JourneySize;
  /** Each time this number goes up the item moves one station forward. */
  advance?: number;
  /** Each time this number goes up the item goes one station back. */
  back?: number;
  /** Each time this number goes up the journey starts over and is drawn again. */
  reset?: number;
  /** Station names, left to right; three or more. */
  stations?: string[];
  className?: string;
};

export const DEFAULT_STATIONS = ["Draft", "Review", "Approved", "Published"];
const MAX_SEGS = 8;
const DRAW_MS = 460;
const SPRING = "cubic-bezier(.34, 1.56, .64, 1)";
const FEEDBACK = "cubic-bezier(.22, 1, .36, 1)";

/* one move between two stations; seq grows by one per move */
type Seg = { seq: number; from: number; to: number; lane: number };

const laneFor = (segs: Seg[], from: number, to: number) => {
  const dir = to > from, lo = Math.min(from, to), hi = Math.max(from, to);
  const used = new Set<number>();
  for (const s of segs) if (s.to > s.from === dir && Math.min(s.from, s.to) < hi && lo < Math.max(s.from, s.to)) used.add(s.lane);
  let lane = 0;
  while (used.has(lane)) lane++;
  return lane;
};
const seed = (): Seg[] => {
  const out: Seg[] = [];
  [[0, 1], [1, 0], [0, 1], [1, 2]].forEach(([from, to], i) => out.push({ seq: i + 1, from, to, lane: laneFor(out, from, to) }));
  return out;
};
const SEED_N = 4;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const CFG = {
  wide: { h: 178, base: 112, r: 8, stroke: 6, arrow: 10, pad: 34, arc: 30, span: 12, lane: 14, down: 16, font: 12 },
  compact: { h: 118, base: 66, r: 6, stroke: 4, arrow: 8, pad: 30, arc: 18, span: 8, lane: 7, down: 12, font: 11 },
};
type Cfg = (typeof CFG)["wide"];
const GAP = 3;

function geometry(seg: Seg, cfg: Cfg, xs: number[]) {
  const y = cfg.base, r = cfg.r, L = cfg.arrow * 0.6;
  const xa = xs[seg.from], xb = xs[seg.to];
  const fwd = seg.to > seg.from;
  if (fwd && seg.lane === 0) {
    const x0 = xa + r + GAP, tip = xb - r - GAP;
    return { d: `M${x0} ${y}L${tip - L} ${y}`, tip: { x: tip, y, a: 0 }, gx1: x0, gx2: tip };
  }
  if (fwd) {
    const k = seg.lane - 1, off = 3 + k * 4;
    const y0 = y + r + GAP;
    const depth = Math.min(cfg.down + k * cfg.lane * 0.8, cfg.h - y0 - cfg.font - 14);
    const kc = depth / 0.75, x0 = xa + off, x1 = xb - off;
    return { d: `M${x0} ${y0}C${x0} ${y0 + kc} ${x1} ${y0 + L + kc} ${x1} ${y0 + L}`, tip: { x: x1, y: y0, a: -90 }, gx1: x0, gx2: x1 };
  }
  const k = seg.lane, off = 3 + k * 4;
  const y0 = y - r - GAP;
  const h = Math.min(cfg.arc + (seg.from - seg.to - 1) * cfg.span + k * cfg.lane, y0 - 8);
  const kc = h / 0.75, x0 = xa - off, x1 = xb + off;
  return { d: `M${x0} ${y0}C${x0} ${y0 - kc} ${x1} ${y0 - L - kc} ${x1} ${y0 - L}`, tip: { x: x1, y: y0, a: 90 }, gx1: x0, gx2: x1 };
}

export function JourneyRibbon({ size = "wide", advance = 0, back = 0, reset = 0, stations: STATIONS = DEFAULT_STATIONS, className }: JourneyRibbonProps) {
  const cfg = CFG[size === "compact" ? "compact" : "wide"];
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  const [segs, setSegs] = useState<Seg[]>(seed);
  /* t = how many moves are drawn, fractional while one is being drawn */
  const [t, setT] = useState(SEED_N);
  const [W, setW] = useState(0);
  const [live, setLive] = useState("");

  const tRef = useRef(SEED_N);
  const segsRef = useRef(segs);
  segsRef.current = segs;
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<(SVGGElement | null)[]>([]);
  const marks = useRef({ started: SEED_N, arrived: SEED_N });

  const xs = STATIONS.map((_, i) => cfg.pad + (i * (W - 2 * cfg.pad)) / (STATIONS.length - 1));

  const moveTo = (to: number) => {
    const list = segsRef.current;
    const last = list[list.length - 1];
    if (to === last.to || to < 0 || to >= STATIONS.length) return;
    const seg = { seq: last.seq + 1, from: last.to, to, lane: laneFor(list, last.to, to) };
    const next = [...list, seg].slice(-MAX_SEGS);
    segsRef.current = next;
    setSegs(next);
    setLive(`${to > last.to ? "Moved to" : "Back to"} ${STATIONS[to]}`);
  };

  /* the controls panel: advance, back, reset */
  const seen = useRef({ advance, back, reset });
  useEffect(() => {
    const s = seen.current;
    if (s.reset !== reset) {
      s.reset = reset; s.advance = advance; s.back = back;
      tRef.current = 0;
      marks.current = { started: 0, arrived: 0 };
      setT(0);
      setSegs(seed());
      setLive("Journey restarted");
      return;
    }
    const head = segsRef.current[segsRef.current.length - 1].to;
    if (s.advance !== advance) { s.advance = advance; moveTo(head + 1); }
    else if (s.back !== back) { s.back = back; moveTo(head - 1); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [advance, back, reset]);

  /* measure the ribbon */
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    setW(el.clientWidth);
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* draw: t runs toward the newest move from where it is now, then the loop stops */
  useEffect(() => {
    const target = segs[segs.length - 1].seq;
    if (tRef.current >= target) return;
    if (reduced()) { tRef.current = target; marks.current = { started: target, arrived: target }; setT(target); return; }
    let raf = 0, last = 0;
    const tick = (ts: number) => {
      const dt = last ? Math.min(ts - last, 50) : 16;
      last = ts;
      const left = target - tRef.current;
      const v = Math.min(target, tRef.current + (dt / DRAW_MS) * Math.max(1, left));
      tRef.current = v;
      setT(v);
      if (v < target) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [segs]);

  /* the station a move leaves dips first; the station it reaches springs */
  const arrived = Math.floor(t + 1e-6);
  const drawing = Math.ceil(t + 1e-6);
  useEffect(() => {
    const m = marks.current;
    const bySeq = (n: number) => segsRef.current.find(s => s.seq === n);
    if (drawing > m.started) {
      m.started = drawing;
      const seg = bySeq(drawing);
      if (seg) dotRefs.current[seg.from]?.animate(
        [{ transform: "scale(1)" }, { transform: "scale(.8)", offset: 0.4 }, { transform: "scale(1)" }],
        { duration: 200, easing: FEEDBACK },
      );
    }
    if (arrived > m.arrived) {
      m.arrived = arrived;
      const seg = bySeq(arrived);
      if (seg) dotRefs.current[seg.to]?.animate(
        [{ transform: "scale(.72)" }, { transform: "scale(1)" }],
        { duration: 480, easing: SPRING },
      );
    }
  }, [arrived, drawing]);

  const done = segs.filter(s => s.seq <= arrived);
  const cur = done.length ? done[done.length - 1].to : segs[0].from;
  const visited = new Set<number>([cur, segs[0].from]);
  done.forEach(s => { visited.add(s.from); visited.add(s.to); });
  const newest = Math.min(Math.max(drawing, 1), segs[segs.length - 1].seq);

  const onKey = (e: KeyboardEvent<SVGGElement>, i: number) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    moveTo(i);
  };

  const a = cfg.arrow / 10;
  const arrow = `${-10 * a},${-5.5 * a} 0,0 ${-10 * a},${5.5 * a}`;

  return (
    <div
      ref={rootRef}
      className={[c("root"), className].filter(Boolean).join(" ")}
      role="group"
      aria-label="Journey ribbon"
      style={{ height: cfg.h }}
    >
      {W > 0 && (
        <svg className={c("svg")} width={W} height={cfg.h} viewBox={`0 0 ${W} ${cfg.h}`}>
          <defs>
            <linearGradient id={`${uid}dot`} x1="0" y1="0" x2="1" y2="1">
              <stop className={c("s0")} offset="0" />
              <stop className={c("s1")} offset="0.5" />
              <stop className={c("s2")} offset="1" />
            </linearGradient>
            {segs.map(seg => {
              const geo = geometry(seg, cfg, xs);
              return (
                <linearGradient key={seg.seq} id={`${uid}rb${seg.seq}`} gradientUnits="userSpaceOnUse" x1={geo.gx1} y1={cfg.base} x2={geo.gx2} y2={cfg.base}>
                  <stop className={c("s0")} offset="0" />
                  <stop className={c("s1")} offset="0.55" />
                  <stop className={c("s2")} offset="1" />
                </linearGradient>
              );
            })}
          </defs>
          <g aria-hidden="true">
            {segs.map(seg => {
              const p = clamp(t - (seg.seq - 1), 0, 1);
              if (p <= 0) return null;
              const geo = geometry(seg, cfg, xs);
              const dash = p >= 1 ? undefined : { strokeDasharray: 1, strokeDashoffset: 1 - easeInOut(p) };
              const tip = `translate(${geo.tip.x} ${geo.tip.y}) rotate(${geo.tip.a})`;
              return (
                <g key={seg.seq} className={c("seg", p >= 1 && "arrived", seg.seq === newest && "newest")}>
                  <path className={c("ribbon")} d={geo.d} strokeWidth={cfg.stroke} pathLength={1} style={dash} />
                  <g transform={tip}><polygon className={c("arrow")} points={arrow} /></g>
                  <g className={c("aurora")}>
                    <path className={c("ribbon")} d={geo.d} strokeWidth={cfg.stroke} pathLength={1} style={{ ...dash, stroke: `url(#${uid}rb${seg.seq})` }} />
                    <g transform={tip}><polygon className={c("arrow", "tip")} points={arrow} /></g>
                  </g>
                </g>
              );
            })}
          </g>
          {STATIONS.map((name, i) => (
            <g
              key={name}
              className={c("st", visited.has(i) && "visited", i === cur && "current")}
              role="button"
              tabIndex={0}
              aria-label={`Move to ${name}`}
              aria-current={i === cur ? "step" : undefined}
              onClick={() => moveTo(i)}
              onKeyDown={e => onKey(e, i)}
            >
              <rect className={c("hit")} x={xs[i] - 26} y={cfg.base - 22} width={52} height={cfg.h - cfg.base + 22} />
              <circle className={c("focus")} cx={xs[i]} cy={cfg.base} r={cfg.r + 5} />
              <g ref={el => { dotRefs.current[i] = el; }} className={c("dot")}>
                <circle className={c("base")} cx={xs[i]} cy={cfg.base} r={cfg.r - 1} />
                <circle className={c("core")} cx={xs[i]} cy={cfg.base} r={cfg.r - 3.5} />
                <circle className={c("glow")} cx={xs[i]} cy={cfg.base} r={cfg.r - 0.25} fill={`url(#${uid}dot)`} />
              </g>
              <text className={c("label")} x={xs[i]} y={cfg.h - 8} fontSize={cfg.font}>{name}</text>
            </g>
          ))}
        </svg>
      )}
      <p className={c("sr")} aria-live="polite">{live}</p>
    </div>
  );
}
