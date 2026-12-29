// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { MouseEvent, KeyboardEvent, PointerEvent } from "react";
import "./MeltMerge.css";
import "../../tokens.css";

type Side = "a" | "b";
type Body = { x: number; y: number; vx: number; vy: number; s: number; sv: number };

const VW = 640;
const VH = 340;
const CX = 320;
const CY = 170;
const R = 78;
const D0 = 132;
const BIG = 1.38;
const SIDES: Side[] = ["a", "b"];
const SIGN: Record<Side, number> = { a: -1, b: 1 };

const body = (side: Side): Body => ({ x: CX + SIGN[side] * D0, y: CY, vx: 0, vy: 0, s: 1, sv: 0 });
/* Past a limit the blob still follows, at a third of the pointer's travel. */
const band = (v: number, lo: number, hi: number) => (v < lo ? lo + (v - lo) * 0.3 : v > hi ? hi + (v - hi) * 0.3 : v);

export interface MeltMergeProps {
  join?: number;
  split?: number;
}

export function MeltMerge({ join = 0, split = 0 }: MeltMergeProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const svgRef = useRef<SVGSVGElement>(null);
  const [merged, setMerged] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [live, setLive] = useState("");
  const [, setFrame] = useState(0);
  const P = useRef({
    a: body("a"),
    b: body("b"),
    m: 0,
    mv: 0,
    merged: false,
    press: false,
    hover: null as Side | null,
    drag: null as null | { id: Side; ox: number; oy: number; t: number },
    start: [0, 0],
    raf: 0,
    last: 0,
    reduced: false,
  });
  const first = useRef({ join: true, split: true });

  const target = (id: Side): [number, number, number] => {
    const p = P.current;
    if (p.merged) return [CX, CY, BIG * (p.press ? 0.97 : 1)];
    const held = p.drag?.id === id;
    return [CX + SIGN[id] * D0, CY - (p.hover === id && !p.drag ? 1.5 : 0), held ? 0.97 : 1];
  };

  function snap() {
    const p = P.current;
    for (const id of SIDES) {
      if (p.drag?.id === id) continue;
      const [x, y, s] = target(id);
      Object.assign(p[id], { x, y, vx: 0, vy: 0, s, sv: 0 });
    }
    p.m = p.merged ? 1 : 0;
    p.mv = 0;
    setFrame((f) => f + 1);
  }

  function frame(now: number) {
    const p = P.current;
    const dt = Math.min(0.032, (now - p.last) / 1000);
    p.last = now;
    let busy = !!p.drag;
    for (const id of SIDES) {
      const b = p[id];
      const [tx, ty, ts] = target(id);
      if (p.drag?.id === id) {
        b.vx *= 0.85;
        b.vy *= 0.85;
      } else {
        b.vx += (150 * (tx - b.x) - 13 * b.vx) * dt;
        b.vy += (150 * (ty - b.y) - 13 * b.vy) * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (Math.abs(tx - b.x) > 0.1 || Math.abs(ty - b.y) > 0.1 || Math.hypot(b.vx, b.vy) > 1) busy = true;
      }
      b.sv += (210 * (ts - b.s) - 15 * b.sv) * dt;
      b.s += b.sv * dt;
      if (Math.abs(ts - b.s) > 0.001 || Math.abs(b.sv) > 0.01) busy = true;
    }
    const tm = p.merged ? 1 : 0;
    p.mv += (120 * (tm - p.m) - 22 * p.mv) * dt;
    p.m += p.mv * dt;
    if (Math.abs(tm - p.m) > 0.002 || Math.abs(p.mv) > 0.01) busy = true;
    if (!busy) {
      p.raf = 0;
      snap();
      return;
    }
    setFrame((f) => f + 1);
    p.raf = requestAnimationFrame(frame);
  }

  function kick() {
    const p = P.current;
    if (p.reduced) {
      snap();
      return;
    }
    if (p.raf) return;
    p.last = performance.now();
    p.raf = requestAnimationFrame(frame);
  }

  function melt() {
    const p = P.current;
    if (p.merged) return;
    p.merged = true;
    p.drag = null;
    p.press = false;
    /* Anticipation: both blobs recoil a little before the pull takes them. */
    for (const id of SIDES) p[id].vx -= Math.sign(CX - p[id].x || -SIGN[id]) * 260;
    setDragging(false);
    setMerged(true);
    setLive("Merged into one");
    kick();
  }

  function part() {
    const p = P.current;
    if (!p.merged) return;
    p.merged = false;
    p.press = false;
    /* Anticipation: the blob squeezes, then the halves fly out. */
    for (const id of SIDES) {
      p[id].sv -= 2.2;
      p[id].vx += SIGN[id] * 520;
    }
    setMerged(false);
    setLive("Split into two");
    kick();
  }

  useEffect(() => {
    const p = P.current;
    p.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => {
      cancelAnimationFrame(p.raf);
      p.raf = 0;
    };
  }, []);

  useEffect(() => {
    if (first.current.join) {
      first.current.join = false;
      return;
    }
    melt();
  }, [join]);

  useEffect(() => {
    if (first.current.split) {
      first.current.split = false;
      return;
    }
    part();
  }, [split]);

  const svgPt = (e: PointerEvent): [number, number] => {
    const m = svgRef.current?.getScreenCTM();
    if (!m) return [0, 0];
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [pt.x, pt.y];
  };

  const onDown = (e: PointerEvent, id: Side) => {
    const p = P.current;
    svgRef.current?.setPointerCapture(e.pointerId);
    if (p.merged) {
      p.press = true;
      kick();
      return;
    }
    const [x, y] = svgPt(e);
    p.start = [e.clientX, e.clientY];
    p.drag = { id, ox: p[id].x - x, oy: p[id].y - y, t: e.timeStamp };
    setDragging(true);
    kick();
  };

  const onMove = (e: PointerEvent) => {
    const p = P.current;
    const dr = p.drag;
    if (!dr) return;
    const [px, py] = svgPt(e);
    const b = p[dr.id];
    const x = band(px + dr.ox, R, VW - R);
    const y = band(py + dr.oy, R, VH - R);
    const dt = Math.max(0.008, (e.timeStamp - dr.t) / 1000);
    b.vx = (x - b.x) / dt;
    b.vy = (y - b.y) / dt;
    b.x = x;
    b.y = y;
    dr.t = e.timeStamp;
    if (Math.hypot(p.a.x - p.b.x, p.a.y - p.b.y) < 2 * R - 8) melt();
    else if (p.reduced) setFrame((f) => f + 1);
  };

  const onUp = (e: PointerEvent) => {
    const p = P.current;
    if (p.press) {
      part();
      return;
    }
    if (!p.drag) return;
    p.drag = null;
    setDragging(false);
    /* A tap melts them, so merging never depends on the drag. */
    const tap = Math.hypot(e.clientX - p.start[0], e.clientY - p.start[1]) < 8;
    if (tap || Math.hypot(p.a.x - p.b.x, p.a.y - p.b.y) < 2 * R + 10) melt();
    else kick();
  };

  const onCancel = () => {
    const p = P.current;
    p.press = false;
    p.drag = null;
    setDragging(false);
    kick();
  };

  const onHover = (id: Side | null) => {
    P.current.hover = id;
    kick();
  };

  const onClick = (e: MouseEvent) => {
    if (e.detail !== 0) return;
    if (P.current.merged) part();
    else melt();
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") part();
  };

  const p = P.current;
  const m = Math.max(0, Math.min(1, p.m));
  const goo = "mmg" + uid;
  const aurora = "mma" + uid;
  const blobs = SIDES.map((id) => {
    const b = p[id];
    const sp = Math.hypot(b.vx, b.vy);
    const amt = Math.min(1, sp / 1400);
    /* The stretch is symmetric, so the angle stays within a half turn and the gradient never flips. */
    const raw = sp > 1 ? (Math.atan2(b.vy, b.vx) * 180) / Math.PI : 0;
    const ang = raw > 90 ? raw - 180 : raw <= -90 ? raw + 180 : raw;
    const s = Math.max(0.2, b.s);
    return {
      id,
      b,
      t: `translate(${b.x.toFixed(2)} ${b.y.toFixed(2)}) rotate(${ang.toFixed(1)}) scale(${(s * (1 + 0.12 * amt)).toFixed(4)} ${(s * (1 - 0.08 * amt)).toFixed(4)})`,
    };
  });
  const layer = (r: number) => blobs.map((x) => <circle key={x.id} r={r} transform={x.t} />);

  return (
    <div className="maito-melt-merge">
      <button
        type="button"
        className="maito-melt-merge-stage"
        aria-pressed={merged}
        aria-label="Merge blobs"
        data-dragging={dragging ? "" : undefined}
        data-merged={merged ? "" : undefined}
        onClick={onClick}
        onKeyDown={onKey}
      >
        <svg
          ref={svgRef}
          className="maito-melt-merge-svg"
          viewBox={`0 0 ${VW} ${VH}`}
          aria-hidden="true"
          focusable="false"
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onCancel}
        >
          <defs>
            <filter id={goo} filterUnits="userSpaceOnUse" x={-80} y={-80} width={VW + 160} height={VH + 160} colorInterpolationFilters="sRGB">
              <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b" />
              <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11" />
            </filter>
            <radialGradient id={aurora} gradientUnits="userSpaceOnUse" cx={-24} cy={-30} r={R * 1.5}>
              <stop offset="0" className="maito-melt-merge-stop-1" />
              <stop offset="0.34" className="maito-melt-merge-stop-2" />
              <stop offset="0.72" className="maito-melt-merge-stop-3" />
              <stop offset="1" className="maito-melt-merge-stop-4" />
            </radialGradient>
          </defs>
          <g className="maito-melt-merge-edge">
            <g filter={`url(#${goo})`}>{layer(R + 1.4)}</g>
          </g>
          <g className="maito-melt-merge-body">
            <g filter={`url(#${goo})`}>{layer(R)}</g>
          </g>
          <g className="maito-melt-merge-aurora" style={{ opacity: m }}>
            <g filter={`url(#${goo})`} fill={`url(#${aurora})`}>
              {layer(R)}
            </g>
          </g>
          {blobs.map((x) => (
            <circle
              key={x.id}
              className="maito-melt-merge-hit"
              r={R}
              transform={x.t}
              onPointerDown={(e) => onDown(e, x.id)}
              onPointerEnter={() => onHover(x.id)}
              onPointerLeave={() => onHover(null)}
            />
          ))}
        </svg>
      </button>
      <p className="maito-melt-merge-sr" aria-live="polite">
        {live}
      </p>
    </div>
  );
}
