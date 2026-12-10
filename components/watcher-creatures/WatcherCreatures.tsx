// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import "./WatcherCreatures.css";
import "../../tokens.css";

const P = "maito-watcher-creatures";

export type WatcherCreaturesSize = "s" | "l";

export type WatcherCreaturesProps = {
  /** How many alerts are open, 0 to 4. */
  count?: number;
  /** Creature size. */
  size?: WatcherCreaturesSize;
  /** Alert texts, one per creature, up to four. */
  alerts?: string[];
  ariaLabel?: string;
  className?: string;
};

export const DEFAULT_ALERTS = ["Address missing", "Two new messages", "Leo mentioned you", "Payment overdue"];

/* one flat shape and two eyes per creature, drawn in a 40 x 40 box */
const CREATURES: { id: string; eyes: number[][]; shape: (cls: string, fill?: string) => ReactNode }[] = [
  {
    id: "address",
    eyes: [[15.5, 19, 4.4], [24.5, 19, 4.4]],
    shape: (cls, fill) => <path className={cls} fill={fill} stroke={fill} strokeWidth="5" strokeLinejoin="round" d="M20 3 L25 14 L37 15 L28 23 L31 35 L20 29 L9 35 L12 23 L3 15 L15 14Z" />,
  },
  {
    id: "inbox",
    eyes: [[14, 16, 6], [26, 16, 6]],
    shape: (cls, fill) => <rect className={cls} fill={fill} x="3" y="4" width="34" height="33" rx="9" />,
  },
  {
    id: "mention",
    eyes: [[13, 16, 5], [23.5, 15, 5]],
    shape: (cls, fill) => <path className={cls} fill={fill} d="M8 10 C14 2 26 6 27 14 C28 20 34 20 36 26 C38 34 28 40 18 37 C6 34 2 18 8 10Z" />,
  },
  {
    id: "pay",
    eyes: [[15, 19, 4.6], [25, 19, 4.6]],
    shape: (cls, fill) => <path className={cls} fill={fill} d="M10 10 A10 10 0 0 0 10 30 A10 10 0 0 0 20 27 A10 10 0 0 0 30 30 A10 10 0 0 0 30 10 A10 10 0 0 0 20 13 A10 10 0 0 0 10 10Z" />,
  },
];

/* hop spring: stiffness, damping, crouch depth (px), crouch time (ms) */
const K = 430, C = 17, CROUCH = 5, HOLD = 110;
type Cell = { y: number; v: number; held: boolean; ex: number; ey: number };

export function WatcherCreatures({ count = 3, size = "s", alerts = DEFAULT_ALERTS, ariaLabel = "Alerts", className = "" }: WatcherCreaturesProps) {
  const n = Math.max(0, Math.min(CREATURES.length, Math.round(count)));
  const uid = useId();
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [fresh, setFresh] = useState(-1);
  const [live, setLive] = useState("");

  const bodies = useRef<Record<string, HTMLSpanElement | null>>({});
  const pupils = useRef<Record<string, SVGGElement | null>>({});
  const sim = useRef({ raf: 0, last: 0, px: null as number | null, py: 0, cells: {} as Record<string, Cell>, timers: [] as number[] });
  const doneRef = useRef(done);
  doneRef.current = done;
  const nRef = useRef(n);
  nRef.current = n;
  const prevN = useRef(n);

  const cell = (id: string) => (sim.current.cells[id] ??= { y: 0, v: 0, held: false, ex: 0, ey: 0 });

  /* one loop drives every hop and every pair of eyes; it stops when all are still */
  const tick = (now: number) => {
    const s = sim.current;
    const dt = Math.min(0.032, (now - s.last) / 1000);
    s.last = now;
    let moving = false;
    for (let i = 0; i < nRef.current; i++) {
      const id = CREATURES[i].id;
      const c = cell(id);
      const body = bodies.current[id];
      if (!body) continue;

      const rest = c.held ? CROUCH : 0;
      c.v += (-K * (c.y - rest) - C * c.v) * dt;
      c.y += c.v * dt;
      if (Math.abs(c.y - rest) < 0.05 && Math.abs(c.v) < 1) {
        c.y = rest;
        c.v = 0;
      } else moving = true;
      /* above the floor it flies and stretches, below it squashes */
      const air = Math.min(1, Math.max(0, -c.y / 6));
      const stretch = air * Math.min(0.1, Math.abs(c.v) / 3600);
      const squash = Math.max(0, c.y);
      const sx = 1 + squash / 34 - stretch * 0.6;
      const sy = 1 - squash / 26 + stretch;
      body.style.transform = c.y === 0 ? "" : `translateY(${Math.min(c.y, 0).toFixed(2)}px) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;

      let tx = 0, ty = 0;
      if (s.px !== null && !doneRef.current[id]) {
        const r = body.getBoundingClientRect();
        const dx = s.px - (r.left + r.width / 2), dy = s.py - (r.top + r.height * 0.45);
        const d = Math.hypot(dx, dy) || 1;
        const m = 2.2 * Math.min(1, d / 90);
        tx = (dx / d) * m;
        ty = (dy / d) * m;
      }
      const f = 1 - Math.exp(-dt * 14);
      c.ex += (tx - c.ex) * f;
      c.ey += (ty - c.ey) * f;
      if (Math.abs(tx - c.ex) < 0.02 && Math.abs(ty - c.ey) < 0.02) {
        c.ex = tx;
        c.ey = ty;
      } else moving = true;
      const pupil = pupils.current[id];
      if (pupil) pupil.style.transform = `translate(${c.ex.toFixed(2)}px,${c.ey.toFixed(2)}px)`;
    }
    s.raf = moving ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => {
    const s = sim.current;
    if (s.raf) return;
    s.last = performance.now();
    s.raf = requestAnimationFrame(tick);
  };
  const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const s = sim.current;
    if (still()) return;
    const move = (e: PointerEvent) => {
      s.px = e.clientX;
      s.py = e.clientY;
      kick();
    };
    const away = () => {
      s.px = null;
      kick();
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", away);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", away);
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      s.timers.forEach((t) => window.clearTimeout(t));
      s.timers = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* creatures added later arrive with a spring */
  useLayoutEffect(() => {
    if (n > prevN.current) setFresh(prevN.current);
    prevN.current = n;
  }, [n]);

  const hold = (id: string, held: boolean) => {
    if (still()) return;
    cell(id).held = held;
    kick();
  };
  const press = (id: string, text: string) => {
    const next = !done[id];
    setDone((d) => ({ ...d, [id]: next }));
    setLive(`${text}, ${next ? "resolved" : "reopened"}`);
    if (still()) return;
    const c = cell(id);
    const leap = () => {
      c.held = false;
      c.v = next ? -440 : -250;
      kick();
    };
    if (c.y > 2) leap();
    else {
      /* keyboard press: crouch first, then leap */
      c.held = true;
      kick();
      sim.current.timers.push(window.setTimeout(leap, HOLD));
    }
  };

  return (
    <div className={`${P} ${className}`} data-size={size}>
      <div className={`${P}-nest`} role="group" aria-label={ariaLabel}>
        {CREATURES.slice(0, n).map((c, i) => ({ ...c, text: alerts[i] ?? "" })).map((a, i) => (
          <button
            key={a.id}
            type="button"
            className={`${P}-one`}
            data-done={!!done[a.id]}
            data-fresh={fresh >= 0 && i >= fresh}
            style={fresh >= 0 && i >= fresh ? { animationDelay: `${(i - fresh) * 40}ms` } : undefined}
            aria-label={a.text}
            aria-pressed={!!done[a.id]}
            onPointerDown={(e) => e.button === 0 && hold(a.id, true)}
            onPointerUp={() => hold(a.id, false)}
            onPointerLeave={() => hold(a.id, false)}
            onPointerCancel={() => hold(a.id, false)}
            onClick={() => press(a.id, a.text)}
          >
            <span ref={(el) => void (bodies.current[a.id] = el)} className={`${P}-body`}>
              <svg className={`${P}-svg`} viewBox="0 0 40 40" aria-hidden="true">
                <defs>
                  <linearGradient id={`${uid}-${a.id}`} x1="0" y1="0" x2="1" y2="1">
                    <stop className={`${P}-a0`} offset="0" />
                    <stop className={`${P}-a1`} offset=".28" />
                    <stop className={`${P}-a2`} offset=".66" />
                    <stop className={`${P}-a3`} offset="1" />
                  </linearGradient>
                </defs>
                {a.shape(`${P}-ink`)}
                {a.shape(`${P}-aurora`, `url(#${uid}-${a.id})`)}
                {a.eyes.map(([x, y, r], k) => (
                  <g key={k}>
                    <g className={`${P}-eye`}>
                      <circle className={`${P}-white`} cx={x} cy={y} r={r} />
                    </g>
                    <path className={`${P}-lid`} d={`M${x - r * 0.72} ${y} q${r * 0.72} ${r * 0.6} ${r * 1.44} 0`} />
                  </g>
                ))}
                <g className={`${P}-eye`}>
                  <g ref={(el) => void (pupils.current[a.id] = el)}>
                    {a.eyes.map(([x, y, r], k) => (
                      <circle key={k} className={`${P}-pupil`} cx={x} cy={y} r={r * 0.46} />
                    ))}
                  </g>
                </g>
              </svg>
            </span>
          </button>
        ))}
      </div>
      <span className={`${P}-sr`} aria-live="polite">{live}</span>
    </div>
  );
}
