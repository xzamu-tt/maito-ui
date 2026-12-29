// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import "./PeelStack.css";
import "../../tokens.css";

export type PeelStackProps = {
  /** Discs in the stack at the start. */
  count?: number;
  /** Increase by one to fling the top disc away. */
  approve?: number;
  /** Increase by one to bring the last disc back. */
  undo?: number;
  className?: string;
};

type Dir = 1 | -1;
type Out = { id: number; dir: Dir; x: number; y: number; dur: number; key: boolean };
type State = { queue: number[]; gone: { id: number; dir: Dir }[]; out: Out[]; back: { id: number; dir: Dir } | null };

const MAX = 16;
const ARM = 72; // px past which a drag commits
const FAR = 210; // px the disc travels when it leaves
const start = (n: number): State => ({ queue: Array.from({ length: n }, (_, i) => n - i), gone: [], out: [], back: null });
/* resistance on the vertical axis: follows a little, never past 48px */
const band = (d: number) => Math.sign(d) * 48 * (1 - 1 / (Math.abs(d) / 90 + 1));

export function PeelStack({ count = 12, approve = 0, undo = 0, className = "" }: PeelStackProps) {
  const n = Math.max(0, Math.min(MAX, Math.round(count)));
  const [s, setS] = useState<State>(() => start(n));
  const root = useRef<HTMLDivElement>(null);
  const drag = useRef<{ el: HTMLElement; sx: number; sy: number; x: number; y: number; vx: number; t: number } | null>(null);
  const timers = useRef(new Set<number>());
  const seen = useRef({ n, approve, undo });

  const send = (dir: Dir, from?: { x: number; y: number; vx: number }) => {
    let sent = 0;
    setS((p) => {
      if (!p.queue.length) return p;
      const id = (sent = p.queue[0]);
      const x = dir * FAR, speed = Math.max(0.5, Math.abs(from?.vx ?? 0));
      const dur = Math.round(Math.max(220, Math.min(460, (Math.abs(x - (from?.x ?? 0)) / speed) * 1.5)));
      return {
        queue: p.queue.slice(1),
        gone: [...p.gone, { id, dir }],
        out: [...p.out.filter((o) => o.id !== id), { id, dir, x, y: from?.y ?? 0, dur, key: !from }],
        back: null,
      };
    });
    const t = window.setTimeout(() => {
      timers.current.delete(t);
      setS((p) => (p.out.some((o) => o.id === sent) ? { ...p, out: p.out.filter((o) => o.id !== sent) } : p));
    }, 560);
    timers.current.add(t);
  };

  const bringBack = () =>
    setS((p) => {
      const last = p.gone[p.gone.length - 1];
      if (!last) return p;
      const flying = p.out.some((o) => o.id === last.id);
      return {
        queue: [last.id, ...p.queue],
        gone: p.gone.slice(0, -1),
        out: p.out.filter((o) => o.id !== last.id),
        /* a disc still in flight turns round from where it is; a gone one enters from the side */
        back: flying ? null : last,
      };
    });

  useEffect(() => {
    const was = seen.current;
    seen.current = { n, approve, undo };
    if (n !== was.n) return setS(start(n));
    if (approve !== was.approve) send(1);
    if (undo !== was.undo) bringBack();
  }, [n, approve, undo]);

  /* the returning disc is painted once at its entry point, then released to spring home */
  useEffect(() => {
    if (!s.back) return;
    void root.current?.offsetWidth;
    setS((p) => (p.back ? { ...p, back: null } : p));
  }, [s.back]);

  useEffect(() => {
    const set = timers.current;
    return () => set.forEach((t) => clearTimeout(t));
  }, []);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    drag.current = { el, sx: e.clientX, sy: e.clientY, x: 0, y: 0, vx: 0, t: e.timeStamp };
    el.setAttribute("data-drag", "");
    root.current?.setAttribute("data-press", "");
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const x = e.clientX - d.sx, dt = Math.max(8, e.timeStamp - d.t);
    d.vx = d.vx * 0.3 + ((x - d.x) / dt) * 0.7;
    d.x = x;
    d.y = band(e.clientY - d.sy);
    d.t = e.timeStamp;
    d.el.style.transform = `translate(${x}px, ${d.y}px) rotate(${x * 0.06}deg)`;
    d.el.toggleAttribute("data-armed", Math.abs(x) > ARM);
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    d.el.removeAttribute("data-drag");
    d.el.removeAttribute("data-armed");
    root.current?.removeAttribute("data-press");
    const vx = e.type === "pointerup" && e.timeStamp - d.t < 90 ? d.vx : 0;
    const reach = d.x + vx * 140;
    /* a plain tap does what a fling does */
    if (e.type === "pointerup" && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 8) send(1);
    else if (e.type === "pointerup" && Math.abs(reach) > ARM) send(reach > 0 ? 1 : -1, { x: d.x, y: d.y, vx });
    else d.el.style.transform = "";
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") send(1);
    else if (e.key === "ArrowLeft") send(-1);
    else if (e.key === "z" || e.key === "Z" || e.key === "Backspace") bringBack();
    else return;
    e.preventDefault();
  };

  const discs = [
    ...s.out.map((o) => ({ id: o.id, depth: -1, o })),
    ...s.queue.slice(0, 5).map((id, depth) => ({ id, depth, o: undefined as Out | undefined })),
  ];

  return (
    <div
      ref={root}
      className={`maito-peel-stack ${className}`}
      tabIndex={0}
      role="group"
      aria-label="Peel stack"
      onKeyDown={key}
    >
      <span className="maito-peel-stack-slot" aria-hidden="true" />
      {discs.map(({ id, depth, o }) => {
        const entering = s.back?.id === id;
        const state = o ? (o.key ? "key" : "out") : entering ? "in" : undefined;
        const dir = o?.dir ?? (entering ? s.back?.dir : undefined) ?? 1;
        const style = { zIndex: o ? 9 : 8 - depth, "--ps-dir": dir } as CSSProperties;
        if (o && !o.key) {
          style.transform = `translate(${o.x}px, ${o.y}px) rotate(${o.x * 0.06}deg) scale(.9)`;
          style.transitionDuration = `${o.dur}ms, 260ms`;
        }
        const top = depth === 0;
        return (
          <div
            key={id}
            className="maito-peel-stack-disc"
            data-d={o ? undefined : depth}
            data-state={state}
            style={style}
            aria-hidden="true"
            onPointerDown={top ? down : undefined}
            onPointerMove={top ? move : undefined}
            onPointerUp={top ? up : undefined}
            onPointerCancel={top ? up : undefined}
          >
            <span className="maito-peel-stack-body">
              <span className="maito-peel-stack-shadow" />
              <span className="maito-peel-stack-aurora" />
              <span className="maito-peel-stack-face">{id}</span>
            </span>
          </div>
        );
      })}
      {s.gone.length > 0 && (
        <button type="button" className="maito-peel-stack-back" aria-label="Bring back" onKeyDown={(e) => e.stopPropagation()} onClick={bringBack}>
          Back
        </button>
      )}
      <div className="maito-peel-stack-sr" aria-live="polite">{s.queue.length} left</div>
    </div>
  );
}
