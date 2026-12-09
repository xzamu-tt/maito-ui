// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import "./BendPath.css";
import "../../tokens.css";

type Pt = [number, number];

const N = 5;
const M = 44;
const H = 132;
const PAD = 14;
const AMP = 50;
const SPAN = Array.from({ length: N }, (_, i) => i);
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function bentShape(a: number, w: number, y0: number, s: number): Pt[] {
  const rc = 8;
  const R = Math.max(2, Math.min(28, (w - 2 * rc) / 2 - 5));
  const lead = (w - 2 * rc - 2 * R) / 2;
  const leg = Math.max(0, AMP - rc - R);
  const pts: Pt[] = [];
  const add = (x: number, y: number) => pts.push([x, y]);
  const xl = a + lead + rc;
  const xr = xl + 2 * R;
  const yTop = y0 + s * (rc + leg);
  const arc = (n: number, f: (t: number) => void) => {
    for (let i = 0; i <= n; i++) f(i / n);
  };
  add(a, y0);
  add(a + lead, y0);
  arc(8, (t) => {
    t *= Math.PI / 2;
    add(a + lead + rc * Math.sin(t), y0 + s * rc - s * rc * Math.cos(t));
  });
  arc(4, (t) => add(xl, y0 + s * rc + s * leg * t));
  arc(18, (t) => {
    t *= Math.PI;
    add(xl + R - R * Math.cos(t), yTop + s * R * Math.sin(t));
  });
  arc(4, (t) => add(xr, yTop - s * leg * t));
  arc(8, (t) => {
    t *= Math.PI / 2;
    add(xr + rc - rc * Math.cos(t), y0 + s * rc - s * rc * Math.sin(t));
  });
  add(a + w, y0);
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const out: Pt[] = [];
  let j = 1;
  const total = L[L.length - 1];
  for (let i = 0; i < M; i++) {
    const d = (total * i) / (M - 1);
    while (j < L.length - 1 && L[j] < d) j++;
    const f = (d - L[j - 1]) / (L[j] - L[j - 1] || 1);
    out.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f]);
  }
  return out;
}

const str = (pts: Pt[]) => pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");

export interface BendPathProps {
  step?: number;
}

export function BendPath({ step = 2 }: BendPathProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const ref = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(640);
  const [k, setK] = useState(() => clamp(Math.round(step), 0, N));
  const [dragging, setDragging] = useState(false);
  const [, setFrame] = useState(0);
  const P = useRef({
    b: SPAN.map((i): number => (i < k ? 1 : 0)),
    v: SPAN.map(() => 0),
    t: SPAN.map((i) => (i < k ? 1 : 0)),
    next: SPAN.map((i) => (i < k ? 1 : 0)),
    wait: SPAN.map(() => 0),
    rb: 0,
    rbv: 0,
    raf: 0,
    last: 0,
    k,
    drag: null as null | { id: number; x0: number; pos0: number; pos: number; rb: number; moved: boolean },
  });
  const reduced = useRef(false);
  const firstStep = useRef(true);
  const w = (W - 2 * PAD) / N;

  function frame(now: number) {
    const p = P.current;
    const ms = Math.min(34, now - p.last);
    const dt = ms / 16.67 || 1;
    p.last = now;
    const dr = p.drag && p.drag.moved ? p.drag : null;
    let moving = false;
    for (let i = 0; i < N; i++) {
      if (dr) {
        const nb = clamp(dr.pos - i, 0, 1);
        p.v[i] = (nb - p.b[i]) / dt;
        p.b[i] = nb;
        p.wait[i] = 0;
        if (Math.abs(p.v[i]) > 0.0005) moving = true;
        continue;
      }
      if (p.wait[i] > 0) {
        p.wait[i] -= ms;
        moving = true;
        if (p.wait[i] > 0) continue;
        p.wait[i] = 0;
        if (p.next[i] > p.t[i] && p.b[i] < 0.05) p.v[i] -= 0.035;
        p.t[i] = p.next[i];
      }
      const t = p.t[i];
      if (reduced.current) {
        p.b[i] = t;
        p.v[i] = 0;
        continue;
      }
      p.v[i] = (p.v[i] + (t - p.b[i]) * 0.13 * dt) * Math.pow(0.74, dt);
      p.b[i] += p.v[i] * dt;
      if (Math.abs(t - p.b[i]) > 0.001 || Math.abs(p.v[i]) > 0.001) moving = true;
      else p.b[i] = t;
    }
    if (dr) {
      p.rb = dr.rb;
      p.rbv = 0;
    } else if (reduced.current) p.rb = 0;
    else {
      p.rbv = (p.rbv - p.rb * 0.2 * dt) * Math.pow(0.7, dt);
      p.rb += p.rbv * dt;
      if (Math.abs(p.rb) > 0.05 || Math.abs(p.rbv) > 0.05) moving = true;
      else p.rb = 0;
    }
    setFrame((f) => f + 1);
    p.raf = moving ? requestAnimationFrame(frame) : 0;
  }

  const kick = () => {
    const p = P.current;
    if (p.raf) return;
    p.last = performance.now();
    p.raf = requestAnimationFrame(frame);
  };

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = ref.current;
    const ro = el ? new ResizeObserver(() => setW(el.clientWidth || 640)) : null;
    if (el && ro) ro.observe(el);
    return () => {
      ro?.disconnect();
      cancelAnimationFrame(P.current.raf);
      P.current.raf = 0;
    };
  }, []);

  function go(next: number, stagger = true) {
    const p = P.current;
    const target = clamp(Math.round(next), 0, N);
    const from = p.k;
    for (let i = 0; i < N; i++) {
      const t = i < target ? 1 : 0;
      const order = target > from ? i - from : from - 1 - i;
      p.next[i] = t;
      if (stagger && t !== p.t[i]) p.wait[i] = Math.max(1, order * 45 + 1);
      else {
        p.wait[i] = 0;
        p.t[i] = t;
      }
    }
    p.k = target;
    setK(target);
    kick();
  }

  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    go(step);
  }, [step]);

  const p = P.current;
  const done: Pt[] = [];
  const later: Pt[] = [];
  let open = true;
  for (let i = 0; i < N; i++) {
    const a = PAD + i * w;
    const b = p.b[i];
    const pts = bentShape(a, w, H / 2, i % 2 ? 1 : -1).map(([x, y], m): Pt => {
      const fx = a + (w * m) / (M - 1);
      return [fx + (x - fx) * b, H / 2 + (y - H / 2) * b];
    });
    const fill = open ? clamp(b * 1.08, 0, 1) : 0;
    if (fill >= 1) {
      done.push(...(i ? pts.slice(1) : pts));
      continue;
    }
    if (!open) {
      later.push(...pts.slice(1));
      continue;
    }
    const e = fill * (M - 1);
    const n = Math.floor(e);
    const q = pts[Math.min(n + 1, M - 1)];
    const cut: Pt = [pts[n][0] + (q[0] - pts[n][0]) * (e - n), pts[n][1] + (q[1] - pts[n][1]) * (e - n)];
    done.push(...pts.slice(i ? 1 : 0, n + 1), cut);
    later.push(cut, ...pts.slice(n + 1));
    open = false;
  }
  const end = done[done.length - 1];
  const tip: Pt = [end[0] + p.rb, end[1]];
  if (p.rb) done.push(tip);
  const d = str(done);
  const landed = k === N && open;
  const text = k === N ? `All ${N} steps done` : `Step ${k + 1} of ${N}`;
  const aurora = "bpa" + uid;

  const localX = (e: PointerEvent) => e.clientX - (ref.current?.getBoundingClientRect().left ?? 0);
  const endDrag = (e: PointerEvent, cancel: boolean) => {
    const dr = P.current.drag;
    if (!dr || e.pointerId !== dr.id) return;
    P.current.drag = null;
    setDragging(false);
    if (cancel) go(P.current.k, false);
    else if (!dr.moved) {
      const i = clamp(Math.floor((localX(e) - PAD) / w), 0, N - 1);
      go(i < P.current.k ? i : i + 1);
    } else go(dr.pos + P.current.v.reduce((s, x) => s + x, 0) * 6, false);
  };
  const onKey = (e: KeyboardEvent) => {
    const to = e.key === "ArrowRight" || e.key === "ArrowUp" ? k + 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? k - 1 : e.key === "Home" ? 0 : e.key === "End" ? N : null;
    if (to === null) return;
    e.preventDefault();
    go(to);
  };

  return (
    <div
      ref={ref}
      className="maito-bend-path"
      data-done={landed ? "" : undefined}
      data-dragging={dragging ? "" : undefined}
      role="slider"
      tabIndex={0}
      aria-label="Steps done"
      aria-valuemin={0}
      aria-valuemax={N}
      aria-valuenow={k}
      aria-valuetext={text}
      onKeyDown={onKey}
      onPointerDown={(e) => {
        if (e.button) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        const pos0 = P.current.b.reduce((s, x) => s + clamp(x, 0, 1), 0);
        P.current.drag = { id: e.pointerId, x0: localX(e), pos0, pos: pos0, rb: 0, moved: false };
        setDragging(true);
      }}
      onPointerMove={(e) => {
        const dr = P.current.drag;
        if (!dr || e.pointerId !== dr.id) return;
        const dx = localX(e) - dr.x0;
        if (Math.abs(dx) > 4) dr.moved = true;
        if (!dr.moved) return;
        const raw = dr.pos0 + dx / w;
        dr.pos = clamp(raw, 0, N);
        const over = (raw - dr.pos) * w;
        dr.rb = Math.sign(over) * 12 * (1 - Math.exp(-Math.abs(over) / 70));
        kick();
      }}
      onPointerUp={(e) => endDrag(e, false)}
      onPointerCancel={(e) => endDrag(e, true)}
    >
      <svg className="maito-bend-path-svg" viewBox={`0 0 ${W} ${H}`} height={H} aria-hidden="true">
        <defs>
          <linearGradient id={aurora} gradientUnits="userSpaceOnUse" x1={PAD - W * 0.12} x2={W - PAD}>
            <stop offset="0" className="maito-bend-path-stop-bg" />
            <stop offset=".3" className="maito-bend-path-stop-haze" />
            <stop offset=".68" className="maito-bend-path-stop-orchid" />
            <stop offset="1" className="maito-bend-path-stop-indigo" />
          </linearGradient>
        </defs>
        <polyline className="maito-bend-path-later" points={str(later)} />
        <polyline className="maito-bend-path-fill" points={d} />
        <polyline className="maito-bend-path-aurora" points={d} stroke={`url(#${aurora})`} />
        <circle className="maito-bend-path-tipdot" r={9} cx={tip[0]} cy={tip[1]} />
      </svg>
      <div className="maito-bend-path-sr" aria-live="polite">
        {text}
      </div>
    </div>
  );
}
