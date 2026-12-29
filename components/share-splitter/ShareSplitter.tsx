// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import "./ShareSplitter.css";
import "../../tokens.css";

const P = "maito-share-splitter-";
const c = (name: string) => P + name;

export type ShareSplitterProps = {
  /** Amount being split, in whole dollars. */
  total?: number;
  /** Number that springs every share to equal parts each time it changes. */
  equalize?: number;
  className?: string;
};

const INIT = [35, 25, 25, 15];
const N = INIT.length;
const MIN = 2;
const TAP_STEP = 5;
const TAU = Math.PI * 2;
const C = 150, R = 116, GAP = 5, LIFT = 2;
const K_POS = 220, D_POS = 18, K_ROT = 160, D_ROT = 14;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const KEY_STEP: Record<string, number> = {
  ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10, Home: -100, End: 100,
};

const money = (n: number) => "$" + n.toLocaleString("en-US");
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const r1 = (n: number) => Math.round(n * 10) / 10;
const cumOf = (s: number[]) => [s[0], s[0] + s[1], s[0] + s[1] + s[2]];
const limits = (cum: number[], k: number): [number, number] => [(k ? cum[k - 1] : 0) + MIN, (k < N - 2 ? cum[k + 1] : 100) - MIN];

const pt = (p: number, rot: number): [number, number] => {
  const a = (p / 100) * TAU + rot;
  return [r1(C + R * Math.sin(a)), r1(C - R * Math.cos(a))];
};

function arc(p0: number, p1: number, rot: number) {
  const pad = (GAP / 2 / R / TAU) * 100;
  const a = p0 + pad, b = Math.max(a + 0.05, p1 - pad);
  const [x0, y0] = pt(a, rot), [x1, y1] = pt(b, rot);
  return `M${x0} ${y0}A${R} ${R} 0 ${b - a > 50 ? 1 : 0} 1 ${x1} ${y1}`;
}

/** Whole-dollar amounts that always add up to the total. */
function split(total: number, shares: number[]) {
  const raw = shares.map((s) => (total * s) / 100);
  const out = raw.map(Math.floor);
  let left = total - out.reduce((x, y) => x + y, 0);
  raw.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left-- > 0) out[i]++; });
  return out;
}

type Drag = { k: number; id: number; grab: number; snap: number[]; t: number; v: number };

const INIT_CUM = cumOf(INIT);
const INIT_EDGES = [0, ...INIT_CUM, 100];

export function ShareSplitter({ total = 1250, equalize = 0, className }: ShareSplitterProps) {
  const gid = `${P}aurora-${useId().replace(/:/g, "")}`;
  const [shares, setShares] = useState(INIT);
  const [sel, setSel] = useState(0);
  const [dragK, setDragK] = useState(-1);
  const [live, setLive] = useState("");

  const svgRef = useRef<SVGSVGElement>(null);
  const sliceRefs = useRef<(SVGGElement | null)[]>([]);
  const knobRefs = useRef<(SVGGElement | null)[]>([]);
  const sharesRef = useRef(INIT);
  const seenEqualize = useRef(equalize);
  const sim = useRef({
    pos: INIT_CUM.slice(), vel: [0, 0, 0], target: INIT_CUM.slice(),
    rot: 0, rotV: 0, raf: 0, last: 0, hot: -1, reduced: false, drag: null as Drag | null,
  });

  const amount = Number.isFinite(total) ? Math.max(1, Math.round(total)) : 1250;
  const amounts = split(amount, shares);

  const draw = () => {
    const s = sim.current;
    const edges = [0, ...s.pos, 100];
    for (let i = 0; i < N; i++) {
      const g = sliceRefs.current[i];
      if (!g) continue;
      const d = arc(edges[i], edges[i + 1], s.rot);
      for (let j = 0; j < g.children.length; j++) g.children[j].setAttribute("d", d);
      const mid = ((edges[i] + edges[i + 1]) / 200) * TAU + s.rot;
      g.style.transform = s.hot === i && !s.drag ? `translate(${r1(Math.sin(mid) * LIFT)}px,${r1(-Math.cos(mid) * LIFT)}px)` : "";
    }
    for (let k = 0; k < N - 1; k++) {
      const [x, y] = pt(s.pos[k], s.rot);
      knobRefs.current[k]?.setAttribute("transform", `translate(${x} ${y})`);
    }
  };

  const frame = (now: number) => {
    const s = sim.current;
    s.raf = 0;
    const dt = s.last ? Math.min(0.032, (now - s.last) / 1000) : 0.016;
    s.last = now;
    let busy = false;
    for (let k = 0; k < N - 1; k++) {
      if (s.drag && s.drag.k === k) continue;
      if (s.reduced) { s.pos[k] = s.target[k]; s.vel[k] = 0; continue; }
      s.vel[k] += (-K_POS * (s.pos[k] - s.target[k]) - D_POS * s.vel[k]) * dt;
      s.pos[k] += s.vel[k] * dt;
      if (Math.abs(s.pos[k] - s.target[k]) < 0.02 && Math.abs(s.vel[k]) < 0.1) { s.pos[k] = s.target[k]; s.vel[k] = 0; }
      else busy = true;
    }
    if (s.reduced) { s.rot = 0; s.rotV = 0; }
    else {
      s.rotV += (-K_ROT * s.rot - D_ROT * s.rotV) * dt;
      s.rot += s.rotV * dt;
      if (Math.abs(s.rot) < 0.0005 && Math.abs(s.rotV) < 0.005) { s.rot = 0; s.rotV = 0; }
      else busy = true;
    }
    draw();
    if (busy) s.raf = requestAnimationFrame(frame);
    else s.last = 0;
  };

  const kick = () => {
    const s = sim.current;
    if (!s.raf) s.raf = requestAnimationFrame(frame);
  };

  const apply = (next: number[]) => {
    sharesRef.current = next;
    sim.current.target = cumOf(next);
    setShares(next);
    kick();
  };

  const say = (k: number, sh: number[]) => {
    const a = split(amount, sh);
    setLive(`Share ${k + 1}, ${sh[k]}%, ${money(a[k])}. Share ${k + 2}, ${sh[k + 1]}%, ${money(a[k + 1])}.`);
  };

  useEffect(() => {
    const s = sim.current;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => { s.reduced = mq.matches; };
    read();
    mq.addEventListener("change", read);
    return () => {
      mq.removeEventListener("change", read);
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      s.last = 0;
    };
  }, []);

  useEffect(() => {
    if (equalize === seenEqualize.current) return;
    seenEqualize.current = equalize;
    const s = sim.current;
    if (s.drag) return;
    apply([25, 25, 25, 25]);
    if (!s.reduced) s.rotV = -1.2; // small counter-turn before the shares spring level
    setLive("Equal parts");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [equalize]);

  /** Pointer position as a percentage around the ring, unwrapped near `ref`. */
  const pctAt = (e: ReactPointerEvent, ref: number) => {
    const m = svgRef.current?.getScreenCTM();
    if (!m) return ref;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const a = (Math.atan2(p.x - C, -(p.y - C)) - sim.current.rot + TAU * 2) % TAU;
    let d = (a / TAU) * 100 - (((ref % 100) + 100) % 100);
    if (d > 50) d -= 100;
    if (d < -50) d += 100;
    return ref + d;
  };

  const onDown = (k: number, e: ReactPointerEvent<SVGGElement>) => {
    if (e.button > 0) return;
    e.preventDefault();
    const s = sim.current;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus({ preventScroll: true });
    s.drag = { k, id: e.pointerId, grab: s.pos[k] - pctAt(e, s.pos[k]), snap: sharesRef.current, t: e.timeStamp, v: 0 };
    s.vel[k] = 0;
    setDragK(k);
    setSel(k);
    kick();
  };

  const onMove = (e: ReactPointerEvent<SVGGElement>) => {
    const s = sim.current, g = s.drag;
    if (!g || e.pointerId !== g.id) return;
    const k = g.k, cur = sharesRef.current, cum = cumOf(cur);
    const [lo, hi] = limits(cum, k);
    const raw = pctAt(e, s.pos[k]) + g.grab;
    // 1:1 inside the limits, rubber band past them
    const band = (over: number) => 1.5 * (1 - Math.exp(-over / 8));
    const next = raw < lo ? lo - band(lo - raw) : raw > hi ? hi + band(raw - hi) : raw;
    const dt = Math.max(1, e.timeStamp - g.t) / 1000;
    g.v = g.v * 0.5 + ((next - s.pos[k]) / dt) * 0.5;
    g.t = e.timeStamp;
    s.pos[k] = next;
    const q = Math.round(clamp(raw, lo, hi)), d = q - cum[k];
    if (d) {
      const sh = cur.slice();
      sh[k] += d; sh[k + 1] -= d;
      apply(sh);
    } else kick();
  };

  const onEnd = (e: ReactPointerEvent<SVGGElement>) => {
    const s = sim.current, g = s.drag;
    if (!g || e.pointerId !== g.id) return;
    // keep the pointer's velocity so the knob follows through, then settles
    s.vel[g.k] = e.timeStamp - g.t > 80 ? 0 : clamp(g.v, -160, 160);
    s.drag = null;
    setDragK(-1);
    say(g.k, sharesRef.current);
    kick();
  };

  const onKey = (k: number, e: ReactKeyboardEvent<SVGGElement>) => {
    const s = sim.current;
    if (e.key === "Escape" && s.drag) {
      const snap = s.drag.snap;
      s.drag = null;
      setDragK(-1);
      apply(snap);
      return;
    }
    if (!(e.key in KEY_STEP) || s.drag) return;
    e.preventDefault();
    const cur = sharesRef.current, cum = cumOf(cur);
    const [lo, hi] = limits(cum, k);
    const d = clamp(cum[k] + KEY_STEP[e.key], lo, hi) - cum[k];
    setSel(k);
    if (!d) return;
    const sh = cur.slice();
    sh[k] += d; sh[k + 1] -= d;
    apply(sh);
    say(k, sh);
  };

  /* one-tap alternative to dragging: the selected share trades points with its neighbour */
  const nudge = (dir: 1 | -1) => {
    if (sim.current.drag) return;
    const cur = sharesRef.current, cum = cumOf(cur);
    const k = Math.min(sel, N - 2);
    const [lo, hi] = limits(cum, k);
    const d = clamp(cum[k] + (sel === k ? dir : -dir) * TAP_STEP, lo, hi) - cum[k];
    if (!d) return;
    const sh = cur.slice();
    sh[k] += d; sh[k + 1] -= d;
    apply(sh);
    say(k, sh);
  };

  const hover = (i: number) => {
    const s = sim.current;
    if (s.hot === i) return;
    s.hot = i;
    kick();
  };

  const text = money(amounts[sel]);
  const chars = text.split("");

  /* SVG groups ignore touch-action: cancel the page scroll by hand, only on a handle */
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const hold = (e: TouchEvent) => {
      if ((e.target as Element).closest(`.${c("handle")}`)) e.preventDefault();
    };
    svg.addEventListener("touchstart", hold, { passive: false });
    return () => svg.removeEventListener("touchstart", hold);
  }, []);

  return (
    <div className={[c("root"), className].filter(Boolean).join(" ")}>
      <svg className={c("plot")} ref={svgRef} viewBox="0 0 300 300" role="group" aria-label="Share splitter">
        <defs>
          <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="300" y2="300">
            <stop offset="0" className={c("stop-0")} />
            <stop offset="0.2" className={c("stop-1")} />
            <stop offset="0.6" className={c("stop-2")} />
            <stop offset="1" className={c("stop-3")} />
          </linearGradient>
        </defs>
        {INIT.map((_, i) => (
          <g
            key={i}
            ref={(el) => { sliceRefs.current[i] = el; }}
            className={c("slice") + (sel === i ? " " + c("sel") : "")}
            aria-hidden="true"
            onPointerDown={() => setSel(i)}
            onPointerEnter={(e) => { if (e.pointerType === "mouse") hover(i); }}
            onPointerLeave={() => hover(-1)}
          >
            <path className={c("arc")} d={arc(INIT_EDGES[i], INIT_EDGES[i + 1], 0)} />
            <path className={c("aurora")} d={arc(INIT_EDGES[i], INIT_EDGES[i + 1], 0)} stroke={`url(#${gid})`} />
          </g>
        ))}
        {INIT_CUM.map((p, k) => {
          const cum = cumOf(shares);
          const [lo, hi] = limits(cum, k);
          return (
            <g
              key={k}
              ref={(el) => { knobRefs.current[k] = el; }}
              className={c("handle") + (dragK === k ? " " + c("drag") : "")}
              transform={`translate(${pt(p, 0).join(" ")})`}
              role="slider"
              tabIndex={0}
              aria-label={`Share ${k + 1} and ${k + 2} divider`}
              aria-valuemin={lo}
              aria-valuemax={hi}
              aria-valuenow={cum[k]}
              aria-valuetext={`${shares[k]}% and ${shares[k + 1]}%`}
              onPointerDown={(e) => onDown(k, e)}
              onPointerMove={onMove}
              onPointerUp={onEnd}
              onPointerCancel={onEnd}
              onKeyDown={(e) => onKey(k, e)}
              onFocus={() => setSel(k)}
            >
              <circle className={c("hit")} r="22" />
              <circle className={c("focus")} r="15" />
              <circle className={c("knob")} r="10" />
            </g>
          );
        })}
      </svg>
      <div className={c("steps")}>
        <button type="button" className={c("step")} aria-label={`Lower share ${sel + 1}`} onClick={() => nudge(-1)}>−</button>
        <button type="button" className={c("step")} aria-label={`Raise share ${sel + 1}`} onClick={() => nudge(1)}>+</button>
      </div>
      <div className={c("num")} role="img" aria-label={`${text}, ${shares[sel]}%`}>
        {chars.map((ch, i) => {
          const key = chars.length - i;
          return /\d/.test(ch) ? (
            <span key={key} className={c("d")} aria-hidden="true">
              <span className={c("col")} style={{ transform: `translateY(${-Number(ch) * 10}%)` }}>
                {DIGITS.map((n) => <span key={n}>{n}</span>)}
              </span>
            </span>
          ) : (
            <span key={i === 0 ? "cur" : key} aria-hidden="true">{ch}</span>
          );
        })}
      </div>
      <p className={c("sr")} aria-live="polite">{live}</p>
    </div>
  );
}

export default ShareSplitter;
