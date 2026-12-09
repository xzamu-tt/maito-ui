// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef } from "react";
import "./RelayGridLoader.css";
import "../../tokens.css";

const p = "maito-relay-grid-loader";

export type RelayGridLoaderProps = {
  /** 0–100. Nodes up to this share of the path stay lit. */
  value?: number;
  status?: "running" | "error";
  size?: "default" | "large" | "inline";
  label?: string;
};

const GRID = {
  default: { cols: 3, rows: 3, node: 28, gap: 16, pulse: 10 },
  large: { cols: 4, rows: 4, node: 36, gap: 18, pulse: 12 },
  inline: { cols: 4, rows: 1, node: 20, gap: 10, pulse: 8 },
} as const;

const SEG_MS = 150;
const SPRING = "cubic-bezier(.34,1.56,.64,1)";

type Grid = (typeof GRID)[keyof typeof GRID];
type Pt = { x: number; y: number };

function serpentine({ cols, rows, node, gap }: Grid): Pt[] {
  const pts: Pt[] = [];
  for (let r = 0; r < rows; r++)
    for (let k = 0; k < cols; k++) {
      const c = r % 2 ? cols - 1 - k : k;
      pts.push({ x: c * (node + gap) + node / 2, y: r * (node + gap) + node / 2 });
    }
  return pts;
}

type Opts = { lit: number; error: boolean };

function createRelay(root: HTMLElement, nodes: HTMLElement[], pulse: HTMLElement, pts: Pt[], reduce: boolean) {
  const n = pts.length;
  let opts: Opts = { lit: 0, error: false };
  let shown = 0;
  let pos = 0;
  let last = 0;
  let raf = 0;
  let visible = false;
  let celebrated = false;

  const target = () => Math.max(opts.lit - 1, 0);
  const paint = () => nodes.forEach((el, i) => el.classList.toggle("maito-is-lit", i < shown));
  const showPulse = (on: boolean) => pulse.classList.toggle("maito-is-on", on);

  const place = () => {
    const i = Math.min(Math.floor(pos), n - 1);
    const t = pos - i;
    const a = pts[i];
    const b = pts[Math.min(i + 1, n - 1)];
    pulse.style.transform = `translate(${a.x + (b.x - a.x) * t}px, ${a.y + (b.y - a.y) * t}px)`;
  };

  // Signature moment: the node dips under the pulse, springs past rest, then settles lit.
  const arrive = (i: number) => {
    if (i >= opts.lit) return;
    nodes[i].animate(
      [
        { transform: "translateY(0) scale(1)", easing: "cubic-bezier(.22,1,.36,1)" },
        { transform: "translateY(3px) scale(.94)", offset: 0.28, easing: SPRING },
        { transform: "translateY(-1px) scale(1.08)", offset: 0.7, easing: "ease-in-out" },
        { transform: "translateY(0) scale(1)" },
      ],
      460,
    );
    nodes[i].querySelector<HTMLElement>(`.${p}__aurora`)?.animate([{ opacity: 1 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], { duration: 700, easing: "ease-in-out" });
    if (shown <= i) {
      shown = i + 1;
      paint();
    }
  };

  const celebrate = () => {
    if (celebrated) return;
    celebrated = true;
    nodes.forEach((el, i) =>
      el.animate([{ transform: "scale(1)" }, { transform: "scale(.94)", offset: 0.25 }, { transform: "scale(1.12)", offset: 0.6 }, { transform: "scale(1)" }], { duration: 480, delay: 260 + i * 40, easing: SPRING }),
    );
  };

  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const rest = () => {
    stop();
    shown = opts.lit;
    paint();
    showPulse(false);
    if (shown === n) celebrate();
  };

  const frame = (now: number) => {
    const dt = Math.max(0, Math.min(now - last, 64)); // the first frame can be stamped before start()
    last = now;
    const goal = target();
    if (pos < goal) {
      const before = Math.floor(pos);
      pos = Math.min(pos + dt / SEG_MS, goal);
      for (let k = before + 1; k <= Math.floor(pos); k++) arrive(k);
    } else if (pos > goal) {
      pos = Math.max(pos - dt / SEG_MS, goal);
      const keep = Math.max(Math.floor(pos) + 1, opts.lit);
      if (keep < shown) {
        shown = keep;
        paint();
      }
    }
    place();
    if (pos === goal) {
      raf = 0;
      rest();
      return;
    }
    raf = requestAnimationFrame(frame);
  };

  const start = () => {
    if (raf || opts.error || !visible) return;
    if (reduce || (pos === target() && shown === opts.lit)) {
      pos = target();
      rest();
      return;
    }
    place();
    showPulse(true);
    if (pos === 0 && shown === 0) arrive(0);
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) start();
    else stop();
  });
  io.observe(root);

  return {
    set(next: Opts) {
      opts = next;
      if (next.lit < n) celebrated = false;
      nodes.forEach((el) => el.classList.remove("maito-is-error"));
      if (next.error) {
        stop();
        showPulse(false);
        nodes[Math.min(shown, n - 1)].classList.add("maito-is-error");
        return;
      }
      start();
    },
    destroy() {
      stop();
      io.disconnect();
    },
  };
}

export function RelayGridLoader({ value = 33, status = "running", size = "default", label = "Loading" }: RelayGridLoaderProps) {
  const g = GRID[size] ?? GRID.default;
  const pts = serpentine(g);
  const n = pts.length;
  const pct = Math.round(Math.min(100, Math.max(0, value)));
  const lit = Math.round((pct / 100) * n);
  const w = g.cols * g.node + (g.cols - 1) * g.gap;
  const h = g.rows * g.node + (g.rows - 1) * g.gap;

  const rootRef = useRef<HTMLDivElement>(null);
  const pulseRef = useRef<HTMLSpanElement>(null);
  const relay = useRef<ReturnType<typeof createRelay> | null>(null);

  useEffect(() => {
    const root = rootRef.current!;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>(`.${p}__node`));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    relay.current = createRelay(root, nodes, pulseRef.current!, pts, reduce);
    return () => relay.current?.destroy();
  }, [size]);

  useEffect(() => {
    relay.current?.set({ lit, error: status === "error" });
  }, [lit, status, size]);

  const announce = status === "error" ? `${label} failed` : lit === n ? `${label} complete` : "";

  return (
    <div
      ref={rootRef}
      className={p}
      data-size={size}
      role="progressbar"
      aria-label={label}
      aria-busy={status === "running" && lit !== n}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div className={`${p}__grid`} style={{ width: w, height: h }}>
        <svg className={`${p}__wires`} width={w} height={h} aria-hidden="true">
          <polyline points={pts.map((q) => `${q.x},${q.y}`).join(" ")} />
        </svg>
        {pts.map((q, i) => (
          <span key={i} className={`${p}__node`} style={{ left: q.x - g.node / 2, top: q.y - g.node / 2, width: g.node, height: g.node }} aria-hidden="true">
            <span className={`${p}__fill`} />
            <span className={`${p}__aurora`} />
            <svg className={`${p}__mark`} viewBox="0 0 12 12">
              <path className={`${p}__check`} d="M2.5 6.5l2.4 2.4 4.6-5.3" />
              <path className={`${p}__x`} d="M3 3l6 6M9 3l-6 6" />
            </svg>
          </span>
        ))}
        <span ref={pulseRef} className={`${p}__pulse`} aria-hidden="true">
          <span className={`${p}__dot`} style={{ width: g.pulse, height: g.pulse, margin: -g.pulse / 2 }} />
        </span>
      </div>
      <span className={`${p}__sr`} aria-live="polite">
        {announce}
      </span>
    </div>
  );
}

export default RelayGridLoader;
