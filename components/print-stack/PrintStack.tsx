// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./PrintStack.css";
import "../../tokens.css";

export type PrintStackVariant = "stack" | "fan";

const N = 4;
const POSE = {
  stack: (k: number) => ({ x: -k * 10, y: k * 6, r: [4.8, -3, 1.5, -6][k], s: 1 - k * 0.04 }),
  fan: (k: number) => ({ x: -k * 26, y: k * 10, r: [4.8, -4, -11, -17][k], s: 1 - k * 0.03 }),
};
const SPRING = "cubic-bezier(.34,1.56,.64,1)";
const OUT = "cubic-bezier(.22,1,.36,1)";
const LIMIT = 120;
const wrap = (i: number) => ((Math.round(i) % N) + N) % N;
const band = (d: number) => (Math.abs(d) <= LIMIT ? d : Math.sign(d) * (LIMIT + (Math.abs(d) - LIMIT) * 0.25));
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
type Vars = CSSProperties & Record<`--${string}`, string | number>;
type Drag = { x0: number; y0: number; dx: number; dy: number; vx: number; t: number };

export function PrintStack({
  variant = "stack",
  front = 0,
}: {
  variant?: PrintStackVariant;
  front?: number;
}) {
  const [top, setTop] = useState(wrap(front));
  const [announce, setAnnounce] = useState("");
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const drag = useRef<Drag | null>(null);
  const flight = useRef<{ el: HTMLDivElement; anim: Animation } | null>(null);

  useEffect(() => setTop(wrap(front)), [front]);

  const pose = (k: number) => {
    const p = POSE[variant](k);
    return `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg) scale(${p.s})`;
  };

  /* a flight cut short hands its current position to the CSS transition */
  const land = () => {
    const f = flight.current;
    if (!f) return;
    flight.current = null;
    f.el.style.transform = getComputedStyle(f.el).transform;
    f.anim.cancel();
    void f.el.offsetWidth;
    f.el.style.transform = "";
  };

  const fly = (el: HTMLDivElement, frames: Keyframe[], duration: number) => {
    const anim = el.animate(frames, { duration });
    const mine = { el, anim };
    flight.current = mine;
    anim.onfinish = () => { if (flight.current === mine) flight.current = null; };
  };

  /* next: the front card leaves to one side and tucks in at the back.
     previous: the back card leaves to the left and lands on top. */
  const step = (dir: 1 | -1, from?: { transform: string; side: number; vx: number }) => {
    land();
    const next = wrap(top + dir);
    const el = cards.current[dir > 0 ? top : next];
    setTop(next);
    setAnnounce(`Card ${next + 1} of ${N}`);
    if (!el) return;
    el.style.transform = "";
    if (reduced()) return;
    const w = el.offsetWidth * 0.62;
    const p0 = POSE[variant](0);
    if (dir < 0) {
      const away = `translate(${-w}px, -18px) rotate(-12deg)`;
      fly(el, [
        { transform: pose(N - 1), zIndex: 0, easing: OUT },
        { transform: away, zIndex: 0, offset: 0.45 },
        { transform: away, zIndex: 20, offset: 0.46, easing: SPRING },
        { transform: pose(0), zIndex: 20 },
      ], 720);
      return;
    }
    const side = from?.side ?? 1;
    const away = `translate(${side * w}px, -22px) rotate(${side * 13}deg)`;
    const tuck = [
      { transform: away, zIndex: 20, offset: from ? 0.4 : 0.5 },
      { transform: away, zIndex: 0, offset: from ? 0.41 : 0.51, easing: SPRING },
      { transform: pose(N - 1), zIndex: 0 },
    ];
    if (from) {
      /* a thrown card keeps its speed: the faster the throw, the shorter the flight */
      fly(el, [{ transform: from.transform, zIndex: 20, easing: OUT }, ...tuck], Math.max(480, Math.min(760, 860 - from.vx * 260)));
    } else {
      fly(el, [
        { transform: pose(0), zIndex: 20, easing: OUT },
        { transform: `translate(${p0.x - 9}px, ${p0.y + 3}px) rotate(${p0.r - 2.5}deg) scale(.97)`, zIndex: 20, offset: 0.14, easing: OUT },
        ...tuck,
      ], 780);
    }
  };

  const held = (d: Drag) => `translate(${band(d.dx)}px, ${d.dy * 0.15}px) rotate(${POSE[variant](0).r + band(d.dx) / 18}deg)`;

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    land();
    drag.current = { x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, vx: 0, t: e.timeStamp };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const c = cards.current[top];
    if (!d || !c) return;
    const dx = e.clientX - d.x0;
    const dt = e.timeStamp - d.t;
    if (dt > 0) d.vx = d.vx * 0.4 + ((dx - d.dx) / dt) * 0.6;
    d.dx = dx;
    d.dy = e.clientY - d.y0;
    d.t = e.timeStamp;
    if (Math.abs(dx) < 4 && !c.classList.contains("maito-print-stack-held")) return;
    c.classList.add("maito-print-stack-held");
    c.style.transform = held(d);
  };

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const c = cards.current[top];
    if (!c) return;
    const dragged = c.classList.contains("maito-print-stack-held");
    c.classList.remove("maito-print-stack-held");
    if (e.type === "pointercancel") { c.style.transform = ""; return; }
    if (!dragged) { step(1); return; }
    const speed = Math.abs(d.vx);
    if (Math.abs(d.dx) > 70 || speed > 0.5) {
      step(1, { transform: held(d), side: Math.sign(speed > 0.5 ? d.vx : d.dx) || 1, vx: speed });
    } else {
      c.style.transform = "";
    }
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const dir = ({ ArrowRight: 1, ArrowDown: 1, Enter: 1, " ": 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, 1 | -1>)[e.key];
    if (!dir) return;
    e.preventDefault();
    step(dir);
  };

  return (
    <div className="maito-print-stack">
      <div
        className="maito-print-stack-stage"
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label="Cards, use arrows"
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {Array.from({ length: N }, (_, i) => {
          const k = (i - top + N) % N;
          const p = POSE[variant](k);
          const style: Vars = { "--x": `${p.x}px`, "--y": `${p.y}px`, "--r": `${p.r}deg`, "--s": p.s, "--d": `${k * 35}ms`, zIndex: 10 - k };
          return (
            <div
              key={i}
              ref={el => { cards.current[i] = el; }}
              className={"maito-print-stack-card" + (k === 0 ? " maito-print-stack-front" : "")}
              style={style}
              aria-hidden="true"
            >
              <div className="maito-print-stack-body">
                <div className="maito-print-stack-face" />
                <span className="maito-print-stack-number">{String(i + 1).padStart(2, "0")}</span>
              </div>
            </div>
          );
        })}
      </div>
      <p className="maito-print-stack-sr" role="status" aria-live="polite">{announce}</p>
    </div>
  );
}
