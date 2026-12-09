// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import "./LavaQueue.css";
import "../../tokens.css";

type Blob = { id: number; r: number; ph: number; a: number; va: number; ta: number; s: number; exit: boolean; drop: boolean };

const WEIGHTS = [0.2, 1, 0.4, 0, 0.7, 0.3, 0.5, 0.1, 0.8, 0.25, 0.6, 0.35];
const W = 120;
const H = 320;
const clamp = (n: number) => Math.max(0, Math.min(12, Math.round(n)));
const pt = (a: number, q: number): [number, number] => [W / 2 + q * 14, 30 + (H - 74) * a];

function blob(id: number, a: number, s: number): Blob {
  return { id, r: 12 + WEIGHTS[id % WEIGHTS.length] * 9, ph: (id * 2.39) % 6.28, a, va: 0, ta: a, s, exit: false, drop: false };
}

type Queue = { ahead: Blob[]; behind: Blob; exiting: Blob[]; you: { a: number; va: number; ta: number }; uid: number };

function settle(q: Queue) {
  const all = [...q.ahead, q.you, q.behind];
  all.forEach((b, i) => {
    b.ta = (i + 0.5) / all.length;
  });
}

function fresh(ahead: number): Queue {
  const q: Queue = {
    ahead: Array.from({ length: ahead }, (_, i) => blob(i + 1, 1.2 + i * 0.05, 1)),
    behind: blob(0, 1.4, 1),
    exiting: [],
    you: { a: 1.3, va: 0, ta: 1.3 },
    uid: ahead + 1,
  };
  settle(q);
  return q;
}

export interface LavaQueueProps {
  ahead?: number;
  serve?: number;
}

export function LavaQueue({ ahead = 6, serve = 0 }: LavaQueueProps) {
  const goo = "lq" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [init] = useState(() => fresh(clamp(ahead)));
  const Q = useRef(init);
  const [, setFrame] = useState(0);
  const [count, setCount] = useState({ cur: init.ahead.length, prev: init.ahead.length, tick: 0 });
  const [gulps, setGulps] = useState(0);
  const [live, setLive] = useState("");
  const raf = useRef(0);
  const last = useRef(0);
  const reduced = useRef(false);
  const lastSaid = useRef<number | null>(null);
  const firstAhead = useRef(true);
  const firstServe = useRef(true);

  function frame(now: number) {
    const q = Q.current;
    const dt = Math.min(0.032, (now - last.current) / 1000);
    last.current = now;
    let busy = false;
    for (const b of [...q.ahead, q.you, q.behind, ...q.exiting] as Blob[]) {
      const k = b.exit ? 30 : 46;
      const c = b.exit ? 8 : 11;
      b.va += (k * (b.ta - b.a) - c * b.va) * dt;
      b.a += b.va * dt;
      if ("s" in b) {
        b.s += ((b.exit && !b.drop && b.a < -0.12 ? 0 : 1) - b.s) * Math.min(1, dt * (b.exit ? 5 : 3));
        if (!b.exit && Math.abs(1 - b.s) > 0.01) busy = true;
      }
      if (Math.abs(b.ta - b.a) > 0.0008 || Math.abs(b.va) > 0.002) busy = true;
    }
    const melted = q.exiting.filter((b) => !b.drop && b.s < 0.04).length;
    q.exiting = q.exiting.filter((b) => (b.drop ? b.a < 1.3 : b.s >= 0.04));
    if (q.exiting.length) busy = true;
    if (melted) setGulps((g) => g + 1);
    setFrame((f) => f + 1);
    raf.current = busy ? requestAnimationFrame(frame) : 0;
  }

  const kick = () => {
    if (reduced.current) {
      const q = Q.current;
      for (const b of [...q.ahead, q.you, q.behind] as Blob[]) {
        b.a = b.ta;
        b.va = 0;
        if ("s" in b) b.s = 1;
      }
      q.exiting = [];
      setFrame((f) => f + 1);
      return;
    }
    if (raf.current) return;
    last.current = performance.now();
    raf.current = requestAnimationFrame(frame);
  };

  const tell = (n: number, force: boolean) => {
    setCount((c) => (c.cur === n ? c : { cur: n, prev: c.cur, tick: c.tick + 1 }));
    if (n === 0) {
      setLive("Your turn");
      lastSaid.current = 0;
    } else if (force || n <= 3 || lastSaid.current === null || lastSaid.current - n >= 2) {
      setLive(`${n} ahead of you`);
      lastSaid.current = n;
    }
  };

  // Move the line to n people ahead from wherever every blob is right now.
  const refill = (n: number) => {
    const q = Q.current;
    for (const b of q.ahead.splice(n)) {
      b.exit = true;
      b.drop = true;
      b.ta = 1.45;
      q.exiting.push(b);
    }
    for (let i = 0; q.ahead.length < n; i++) q.ahead.push(blob(++q.uid, -0.15 - i * 0.04, 0.3));
    settle(q);
    tell(n, true);
    kick();
  };

  const step = () => {
    const q = Q.current;
    const b = q.ahead.shift();
    if (!b) {
      refill(clamp(ahead));
      return;
    }
    b.exit = true;
    b.va = 0.9; // anticipation: a short dip before the rise
    b.ta = -0.32;
    q.exiting.push(b);
    settle(q);
    tell(q.ahead.length, false);
    kick();
  };

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    kick();
    return () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, []);

  useEffect(() => {
    if (firstAhead.current) {
      firstAhead.current = false;
      return;
    }
    refill(clamp(ahead));
  }, [ahead]);

  useEffect(() => {
    if (firstServe.current) {
      firstServe.current = false;
      return;
    }
    step();
  }, [serve]);

  const q = Q.current;
  const turn = count.cur === 0;
  const [, yy] = pt(q.you.a, 0);

  return (
    <button type="button" className="maito-lava-queue" data-turn={turn ? "" : undefined} aria-label={turn ? "Restart the line" : "Serve next in line"} onClick={step}>
      <svg className="maito-lava-queue-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
          <filter id={goo} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b" />
            <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" />
          </filter>
        </defs>
        <g filter={`url(#${goo})`} className="maito-lava-queue-wax">
          <ellipse key={gulps} className={gulps ? "maito-lava-queue-gulp" : undefined} cx={W / 2} cy={-12} rx={W * 0.62} ry={30} />
          <ellipse cx={W / 2} cy={H + 14} rx={W * 0.58} ry={34} />
          {[...q.ahead, q.behind, ...q.exiting].map((b) => {
            const calm = 1 - Math.min(1, Math.abs(b.a - b.ta) * 2);
            const [x, y] = pt(b.a, Math.sin(b.ph) * calm);
            const stretch = Math.min(0.35, Math.abs(b.va) * 0.5);
            const sx = (1 - stretch * 0.4) * b.s;
            const sy = (1 + stretch) * b.s;
            return <circle key={b.id} r={b.r} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`} />;
          })}
        </g>
      </svg>
      <span className="maito-lava-queue-you" style={{ transform: `translate3d(-50%, ${(yy - 22).toFixed(1)}px, 0)` }} aria-hidden="true">
        <span className="maito-lava-queue-ring" />
        <span className="maito-lava-queue-dot">
          <span className="maito-lava-queue-aurora" />
          <span className="maito-lava-queue-num">
            {count.tick > 0 && (
              <span key={`o${count.tick}`} className="maito-lava-queue-out">
                {count.prev}
              </span>
            )}
            <span key={`i${count.tick}`} className={count.tick > 0 ? "maito-lava-queue-in" : undefined}>
              {count.cur}
            </span>
          </span>
        </span>
      </span>
      <span className="maito-lava-queue-sr" aria-live="polite">
        {live}
      </span>
    </button>
  );
}
