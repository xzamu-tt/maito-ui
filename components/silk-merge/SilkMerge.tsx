// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import "./SilkMerge.css";
import "../../tokens.css";

export interface SilkMergeProps {
  /** Names of the two branches, shown at the ribbon ends. */
  branches?: [string, string];
  /** Change this number to undo the choice. */
  reset?: number;
  /** Called with 0 and the kept side, 0 or 1. */
  onKeep?: (index: number, side: 0 | 1) => void;
  className?: string;
}

type Side = 0 | 1;
type Spring = { x: number; v: number; t: number; k: number; c: number };

const W = 320, H = 128, C = 64, X0 = 84, MERGE = 150, END = 290, APEX = 185, LIMIT = 46;
const smooth = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const spring = (x: number, k: number, c: number): Spring => ({ x, v: 0, t: x, k, c });

/* One ribbon as a polyline: it leaves its label, joins the centre line, twists once, ends as thread. */
function ribbonY(s: Side, x: number, twist: number, pull: number, px: number, fall: number) {
  const sign = s ? 1 : -1;
  let y = C + sign * 30 * (1 - smooth((x - X0) / (MERGE - X0)));
  if (x > MERGE && x < END) y += sign * 18 * twist * Math.sin((2 * Math.PI * (x - MERGE)) / (END - MERGE));
  if (pull) { const d = (x - px) / 46; y += pull * Math.exp(-d * d); }
  if (fall) y += fall * 30 * Math.pow((x - X0) / (W - X0), 1.5);
  return y;
}
function ribbonPath(s: Side, twist: number, pull: number, px: number, fall: number) {
  let d = "";
  for (let x = X0; x <= W; x += 4) d += (x === X0 ? "M" : "L") + x + " " + ribbonY(s, x, twist, pull, px, fall).toFixed(2);
  return d;
}
const REST = [ribbonPath(0, 1, 0, 0, 0), ribbonPath(1, 1, 0, 0, 0)];

export function SilkMerge({
  branches = ["main", "feature"],
  reset = 0,
  onKeep,
  className,
}: SilkMergeProps) {
  const gid = "maito-silk-merge-g" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const [kept, setKept] = useState<Side | null>(null);
  const [hot, setHot] = useState<Side | null>(null);
  const [say, setSay] = useState("");
  const stageRef = useRef<SVGSVGElement>(null);
  const gRefs = useRef<(SVGGElement | null)[]>([]);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const eng = useRef({
    pull: [spring(0, 260, 15), spring(0, 260, 15)],
    twist: [spring(1, 170, 15), spring(1, 170, 15)],
    fall: [spring(0, 120, 22), spring(0, 120, 22)],
    px: [APEX, APEX],
    kept: null as Side | null,
    drag: null as null | { side: Side; x0: number; y0: number; t: number; touch: boolean; moved: boolean },
    raf: 0, last: 0, reduce: false,
  });

  const draw = () => {
    const e = eng.current;
    for (const s of [0, 1] as const) {
      const g = gRefs.current[s];
      if (!g) continue;
      const d = ribbonPath(s, e.twist[s].x, e.pull[s].x, e.px[s], Math.max(0, e.fall[s].x));
      g.querySelectorAll("path").forEach(p => p.setAttribute("d", d));
      g.style.opacity = String(Math.max(0, Math.min(1, 1 - e.fall[s].x)));
    }
  };

  const frame = (now: number) => {
    const e = eng.current;
    e.raf = 0;
    const dt = Math.min(1 / 30, Math.max(0, (now - e.last) / 1000)) / 2;
    e.last = now;
    let busy = !!e.drag;
    for (const s of [0, 1] as const) {
      for (const sp of [e.pull[s], e.twist[s], e.fall[s]]) {
        if (sp === e.pull[s] && e.drag?.side === s) continue;
        if (e.reduce) { sp.x = sp.t; sp.v = 0; continue; }
        for (let i = 0; i < 2; i++) { sp.v += (-sp.k * (sp.x - sp.t) - sp.c * sp.v) * dt; sp.x += sp.v * dt; }
        if (Math.abs(sp.x - sp.t) < .02 && Math.abs(sp.v) < .5) { sp.x = sp.t; sp.v = 0; } else busy = true;
      }
    }
    draw();
    if (busy) e.raf = requestAnimationFrame(frame);
  };
  const kick = () => {
    const e = eng.current;
    if (!e.raf) { e.last = performance.now(); e.raf = requestAnimationFrame(frame); }
  };

  const aim = (side: Side | null) => {
    const e = eng.current;
    e.kept = side;
    for (const s of [0, 1] as const) {
      e.twist[s].t = side === s ? 0 : 1;
      e.fall[s].t = side != null && side !== s ? 1 : 0;
    }
    kick();
  };

  const keep = (side: Side, tug: boolean) => {
    const e = eng.current;
    if (e.kept === side) { kick(); return; }
    /* anticipation for click and keyboard: a short tug away from the thread before it straightens */
    if (tug && !e.reduce) { e.px[side] = APEX; e.pull[side].v += (side ? 1 : -1) * 340; }
    e.pull[side].t = 0;
    aim(side);
    setKept(side);
    setSay(`Kept ${branches[side]}.`);
    onKeep?.(0, side);
  };

  useEffect(() => {
    const e = eng.current;
    e.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => { cancelAnimationFrame(e.raf); e.raf = 0; };
  }, []);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    aim(null);
    setKept(null);
    setSay("Choice cleared.");
  }, [reset]); // eslint-disable-line react-hooks/exhaustive-deps

  /* pull a ribbon */
  const local = (ev: ReactPointerEvent) => {
    const r = stageRef.current!.getBoundingClientRect(), k = W / (r.width || W);
    return { x: (ev.clientX - r.left) * k, y: (ev.clientY - r.top) * k };
  };
  const ribbonAt = (x: number, y: number): Side | null => {
    const e = eng.current;
    if (x < X0 - 8) return null;
    let best: Side | null = null, dist = 22;
    for (const s of [0, 1] as const) {
      if (e.fall[s].x > .5) continue;
      const d = Math.abs(y - ribbonY(s, Math.max(X0, x), e.twist[s].x, e.pull[s].x, e.px[s], e.fall[s].x));
      if (d < dist) { dist = d; best = s; }
    }
    return best;
  };
  const lift = (side: Side | null, x: number) => {
    const e = eng.current;
    for (const s of [0, 1] as const) {
      e.pull[s].t = side === s ? -2 : 0;
      if (side === s && Math.abs(e.pull[s].x) < 3) e.px[s] = x;
    }
    setHot(side);
    kick();
  };
  const onDown = (ev: ReactPointerEvent<SVGSVGElement>) => {
    const p = local(ev), side = ribbonAt(p.x, p.y);
    const touch = ev.pointerType !== "mouse";
    /* a finger needs no aim: the upper half pulls one ribbon, the lower half the other */
    if (touch) {
      const near: Side = p.y < C ? 0 : 1;
      startDrag(ev, near, p, true);
      return;
    }
    if (side == null) return;
    startDrag(ev, side, p, false);
  };
  const startDrag = (ev: ReactPointerEvent<SVGSVGElement>, side: Side, p: { x: number; y: number }, touch: boolean) => {
    ev.preventDefault();
    ev.currentTarget.setPointerCapture(ev.pointerId);
    const e = eng.current;
    /* continue from the current bend, never snap */
    e.drag = { side, x0: p.x, y0: p.y - e.pull[side].x, t: performance.now(), touch, moved: false };
    e.px[side] = Math.max(X0 + 20, Math.min(W - 20, p.x));
    e.pull[side].v = 0;
    setHot(side);
    kick();
  };
  const onMove = (ev: ReactPointerEvent<SVGSVGElement>) => {
    const e = eng.current, p = local(ev);
    if (!e.drag) { if (ev.pointerType !== "mouse") return; const side = ribbonAt(p.x, p.y); if (side !== hot || side != null) lift(side, p.x); return; }
    const sp = e.pull[e.drag.side];
    if (Math.abs(p.x - e.drag.x0) > 8) e.drag.moved = true;
    /* touch pulls sideways, so vertical drags stay with the page; the ribbon bows away from the finger's row */
    const raw = e.drag.touch ? (e.drag.side ? 1 : -1) * Math.abs(p.x - e.drag.x0) * .6 : p.y - e.drag.y0, over = Math.abs(raw) - LIMIT;
    const next = over <= 0 ? raw : Math.sign(raw) * (LIMIT + 26 * (1 - Math.exp(-over / 70)));
    const now = performance.now(), dt = Math.max(1, now - e.drag.t) / 1000;
    sp.v = sp.v * .5 + ((next - sp.x) / dt) * .5;
    sp.x = next;
    e.drag.t = now;
    e.px[e.drag.side] = Math.max(X0 + 20, Math.min(W - 20, p.x));
    kick();
  };
  const onUp = (ev: ReactPointerEvent<SVGSVGElement>) => {
    const e = eng.current, d = e.drag;
    if (!d) return;
    e.drag = null;
    const sp = e.pull[d.side];
    if (ev.type === "pointercancel") { sp.t = 0; setHot(null); kick(); return; }
    if (d.touch && !d.moved) { setHot(null); keep(d.side, true); return; }
    sp.v = Math.max(-1400, Math.min(1400, sp.v));
    sp.t = 0;
    if (Math.abs(sp.x) > 28 || (Math.abs(sp.x) > 10 && Math.abs(sp.v) > 500)) keep(d.side, false);
    setHot(null);
    kick();
  };

  const onKey = (ev: KeyboardEvent<HTMLButtonElement>, s: Side) => {
    if (ev.key.startsWith("Arrow")) {
      ev.preventDefault();
      btnRefs.current[ev.key === "ArrowUp" || ev.key === "ArrowLeft" ? 0 : 1]?.focus();
    } else if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      keep(s, true);
    }
  };

  const tab = kept ?? 0;
  return (
    <div className={["maito-silk-merge-root", className ?? ""].filter(Boolean).join(" ")} role="radiogroup" aria-label="Branch to keep">
      <svg ref={stageRef} className="maito-silk-merge-stage" viewBox={`0 0 ${W} ${H}`} aria-hidden="true"
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        onPointerLeave={() => { if (!eng.current.drag) lift(null, 0); }}>
        <defs>
          <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={X0} y1="0" x2={W} y2="0">
            <stop offset="0" className="maito-silk-merge-s0" />
            <stop offset=".3" className="maito-silk-merge-s1" />
            <stop offset=".68" className="maito-silk-merge-s2" />
            <stop offset="1" className="maito-silk-merge-s3" />
          </linearGradient>
        </defs>
        {([1, 0] as const).map(s => (
          <g key={s} ref={el => { gRefs.current[s] = el; }}
            className={["maito-silk-merge-ribbon", hot === s ? "maito-silk-merge-hot" : "", kept === s ? "maito-silk-merge-kept" : ""].filter(Boolean).join(" ")}>
            <path className="maito-silk-merge-casing" d={REST[s]} />
            <path className="maito-silk-merge-base" d={REST[s]} />
            <path className="maito-silk-merge-tint" d={REST[s]} />
            <path className="maito-silk-merge-aurora" d={REST[s]} stroke={`url(#${gid})`} />
          </g>
        ))}
      </svg>
      {([0, 1] as const).map(s => (
        <button key={s} ref={el => { btnRefs.current[s] = el; }} type="button" role="radio" aria-checked={kept === s} tabIndex={tab === s ? 0 : -1}
          className={["maito-silk-merge-side", s ? "maito-silk-merge-low" : "", kept === s ? "maito-silk-merge-on" : kept != null ? "maito-silk-merge-off" : ""].filter(Boolean).join(" ")}
          onClick={() => keep(s, true)} onKeyDown={ev => onKey(ev, s)}
          onFocus={() => { const e = eng.current; if (e.kept == null) { e.px[s] = APEX; e.pull[s].t = s ? 6 : -6; } setHot(s); kick(); }}
          onBlur={() => { eng.current.pull[s].t = 0; setHot(null); kick(); }}
          onPointerEnter={() => setHot(s)} onPointerLeave={() => setHot(null)}>
          {branches[s]}
        </button>
      ))}
      <p className="maito-silk-merge-sr" aria-live="polite">{say}</p>
    </div>
  );
}
