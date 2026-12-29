// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./RelayRiver.css";
import "../../tokens.css";

export interface RelayRiverProps {
  /** How many stops the baton passes through (3 to 6). */
  stages?: number;
  /** Which stop holds the baton now, starting at 1. */
  step?: number;
  /** Counter: each change passes the baton to the next stop. */
  advance?: number;
  /** Name of the task; its first letter is printed on the baton. */
  label?: string;
}

const P = "maito-relay-river-";
const H = 120, PAD = 36, AMP = 14;
const STIFF = 170, DAMP = 18, BACK = 9, PRE = 0.11;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* the river runs left to right; every stop sits on its curve */
function river(w: number, n: number) {
  const u0 = PAD, u1 = Math.max(w - PAD, PAD + 1), L = (u1 - u0) / (n - 1), lam = L * 1.4;
  const y = (u: number) => H / 2 + AMP * Math.sin(((u - u0) / lam) * Math.PI * 2);
  const seat = (i: number) => u0 + i * L;
  const pts: string[] = [];
  const steps = Math.max(2, Math.ceil((u1 - u0) / 4));
  for (let k = 0; k <= steps; k++) {
    const u = u0 + ((u1 - u0) * k) / steps;
    pts.push(`${u.toFixed(1)},${y(u).toFixed(1)}`);
  }
  return { u0, u1, L, y, seat, line: pts.join(" ") };
}

export function RelayRiver({ stages = 5, step = 3, advance = 0, label = "Contract" }: RelayRiverProps) {
  const n = clamp(Math.round(stages), 3, 6);
  const start = clamp(Math.round(step), 1, n) - 1;
  const [h, setH] = useState(start);
  const [sync, setSync] = useState({ n, start, advance });
  if (sync.n !== n || sync.start !== start) {
    setSync({ n, start, advance });
    setH(start);
  } else if (sync.advance !== advance) {
    setSync({ n, start, advance });
    setH(x => (x >= n - 1 ? 0 : x + 1));
  }

  const wrapRef = useRef<HTMLDivElement>(null);
  const batonRef = useRef<HTMLButtonElement>(null);
  const clipRef = useRef<SVGRectElement>(null);
  const [w, setW] = useState(640);
  const [held, setHeld] = useState(false);
  const [arrive, setArrive] = useState({ i: start, k: 0 });
  const [msg, setMsg] = useState("");
  const clipId = useId();

  const g = river(w, n);
  const geo = useRef(g);
  geo.current = g;
  const name = label.trim() || "Task";

  /* spring state along the river: position, velocity, target, anticipation time left and its target */
  const s = useRef({ u: g.seat(start), v: 0, to: g.seat(start), pre: 0, preTo: 0, raf: 0, last: 0, landed: true, idx: start });
  const grab = useRef<{ u: number; p: number; moved: boolean; lx: number; lt: number; v: number } | null>(null);
  const shown = useRef(h);
  const fromDrag = useRef(false);

  const place = (u: number) => `translate(${u.toFixed(1)}px,${g.y(u).toFixed(1)}px)`;
  const paint = () => {
    const { u } = s.current, q = geo.current;
    if (batonRef.current) batonRef.current.style.transform = `translate(${u.toFixed(1)}px,${q.y(u).toFixed(1)}px)`;
    clipRef.current?.setAttribute("transform", `scale(${clamp(u / Math.max(q.u1 + PAD, 1), 0, 1).toFixed(4)} 1)`);
  };
  const stop = () => {
    cancelAnimationFrame(s.current.raf);
    s.current.raf = 0;
  };
  const tick = (now: number) => {
    const st = s.current;
    const dt = Math.min((now - st.last) / 1000, 1 / 30);
    st.last = now;
    if (st.pre > 0) st.pre -= dt;
    const target = st.pre > 0 ? st.preTo : st.to;
    st.v += (STIFF * (target - st.u) - DAMP * st.v) * dt;
    st.u += st.v * dt;
    if (st.pre <= 0 && !st.landed && Math.abs(st.u - st.to) < 5) {
      st.landed = true;
      setArrive(a => ({ i: st.idx, k: a.k + 1 }));
    }
    if (st.pre <= 0 && Math.abs(st.v) < 4 && Math.abs(st.u - st.to) < 0.3) {
      st.u = st.to;
      st.v = 0;
      st.raf = 0;
      paint();
      return;
    }
    paint();
    st.raf = requestAnimationFrame(tick);
  };
  /* send the baton to stop i from wherever it is now; a small step back first unless it is already moving */
  const launch = (i: number, wind: boolean) => {
    const st = s.current;
    st.to = geo.current.seat(i);
    st.idx = i;
    st.landed = false;
    if (reduced()) {
      stop();
      st.u = st.to;
      st.v = 0;
      st.landed = true;
      paint();
      setArrive(a => ({ i, k: a.k }));
      return;
    }
    const dir = Math.sign(st.to - st.u);
    if (wind && dir !== 0 && Math.abs(st.v) < 40) {
      st.pre = PRE;
      st.preTo = st.u - dir * BACK;
    } else st.pre = 0;
    if (!st.raf) {
      st.last = performance.now();
      st.raf = requestAnimationFrame(tick);
    }
  };

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setW(Math.round(el.clientWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* a new width or stop count reseats the baton without motion */
  useLayoutEffect(() => {
    if (grab.current) return;
    const st = s.current;
    stop();
    st.u = st.to = geo.current.seat(shown.current);
    st.v = 0;
    st.pre = 0;
    st.landed = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, n]);

  useLayoutEffect(() => {
    if (shown.current !== h) {
      const dragged = fromDrag.current;
      fromDrag.current = false;
      shown.current = h;
      launch(h, !dragged);
      setMsg(`${name} at stop ${h + 1} of ${n}.`);
    }
    paint();
  });

  useEffect(() => stop, []);

  /* drag along the river 1:1; past the ends it stretches, on release it keeps its speed */
  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    stop();
    s.current.pre = 0;
    grab.current = { u: s.current.u, p: e.clientX, moved: false, lx: e.clientX, lt: e.timeStamp, v: 0 };
    setHeld(true);
  };
  const onMove = (e: PointerEvent) => {
    const gr = grab.current;
    if (!gr) return;
    const du = e.clientX - gr.p;
    if (Math.abs(du) > 3) gr.moved = true;
    if (!gr.moved) return;
    const dt = e.timeStamp - gr.lt;
    if (dt > 0) {
      gr.v = gr.v * 0.4 + (((e.clientX - gr.lx) / dt) * 1000) * 0.6;
      gr.lx = e.clientX;
      gr.lt = e.timeStamp;
    }
    let u = gr.u + du;
    if (u < g.u0) u = g.u0 - (g.u0 - u) * 0.35;
    else if (u > g.u1) u = g.u1 + (u - g.u1) * 0.35;
    s.current.u = u;
    paint();
  };
  const onUp = (e: PointerEvent) => {
    const gr = grab.current;
    grab.current = null;
    setHeld(false);
    if (!gr) return;
    const st = s.current;
    if (e.type === "pointercancel") {
      launch(h, false);
      return;
    }
    st.v = gr.moved && e.timeStamp - gr.lt < 80 ? clamp(gr.v, -2400, 2400) : 0;
    const k = clamp(Math.round((st.u + st.v * 0.12 - g.u0) / g.L), 0, n - 1);
    if (k !== h) {
      fromDrag.current = true;
      setH(k);
    } else launch(k, false);
  };

  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowRight: h + 1, ArrowUp: h + 1, ArrowLeft: h - 1, ArrowDown: h - 1, Home: 0, End: n - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    setH(clamp(map[e.key], 0, n - 1));
  };

  const dots = (cls: string) =>
    Array.from({ length: n }, (_, i) => <circle key={i} className={P + cls} cx={g.seat(i)} cy={g.y(g.seat(i))} r={5} />);
  const u = g.seat(h);

  return (
    <div className={P + "root"}>
      <div
        ref={wrapRef}
        className={P + "river"}
        onClick={e => {
          /* a tap on the river sends the baton to the nearest stop */
          if ((e.target as Element).closest("button")) return;
          const x = e.clientX - e.currentTarget.getBoundingClientRect().left;
          setH(clamp(Math.round((x - g.u0) / g.L), 0, n - 1));
        }}
      >
        <svg className={P + "svg"} width={w} height={H} viewBox={`0 0 ${w} ${H}`} aria-hidden="true">
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            <rect ref={clipRef} width={g.u1 + PAD} height={H} transform={`scale(${(u / (g.u1 + PAD)).toFixed(4)} 1)`} />
          </clipPath>
          <polyline className={P + "bed"} points={g.line} />
          {dots("stop")}
          <g clipPath={`url(#${clipId})`}>
            <polyline className={P + "trail"} points={g.line} />
            {dots("passed")}
          </g>
        </svg>

        {arrive.k > 0 && (
          <span
            key={arrive.k}
            className={P + "ring"}
            style={{ transform: `translate(${g.seat(arrive.i).toFixed(1)}px,${g.y(g.seat(arrive.i)).toFixed(1)}px)` }}
            aria-hidden="true"
          />
        )}

        <button
          ref={batonRef}
          type="button"
          role="slider"
          className={P + "baton" + (held ? " " + P + "held" : "")}
          style={{ transform: place(u) }}
          aria-label={`${name} stop`}
          aria-valuemin={1}
          aria-valuemax={n}
          aria-valuenow={h + 1}
          aria-valuetext={`Stop ${h + 1} of ${n}`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={onKey}
        >
          <span className={P + "body"}>{name[0].toUpperCase()}</span>
        </button>
      </div>

      <span className={P + "live"} aria-live="polite">{msg}</span>
    </div>
  );
}
