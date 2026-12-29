// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./LiquidMetricMosaic.css";
import "../../tokens.css";

export type MosaicMetric = { label: string; value: number; step: number; prefix?: string };

export type LiquidMetricMosaicProps = {
  /** Active tile, starting at 0. */
  active?: number;
  /** Bump to raise the active metric by one step. */
  bump?: number;
  metrics?: MosaicMetric[];
  onActiveChange?: (index: number) => void;
};

type Vars = CSSProperties & Record<`--${string}`, string | number>;

export const DEFAULT_MOSAIC_METRICS: MosaicMetric[] = [
  { label: "Visits", value: 48210, step: 120 },
  { label: "Orders", value: 1284, step: 12 },
  { label: "Revenue", value: 86400, step: 400, prefix: "$" },
  { label: "Customers", value: 3127, step: 25 },
];

const nf = new Intl.NumberFormat("en-US");
const text = (m: MosaicMetric) => (m.prefix || "") + nf.format(m.value);
const DIGITS = "0123456789".split("");

/* each digit is a 0–9 column that rolls with transform; keys count from the right so places keep their column */
function Rolling({ value }: { value: string }) {
  const chars = [...value];
  return (
    <span className="maito-liquid-metric-mosaic-num" aria-hidden="true">
      {chars.map((c, k) => {
        const r = chars.length - 1 - k;
        return /\d/.test(c) ? (
          <span key={r} className="maito-liquid-metric-mosaic-dig">
            <span className="maito-liquid-metric-mosaic-col" style={{ "--r": r, transform: `translateY(${-Number(c) * 10}%)` } as Vars}>
              {DIGITS.map((d) => <span key={d} className="maito-liquid-metric-mosaic-d">{d}</span>)}
            </span>
          </span>
        ) : <span key={r}>{c}</span>;
      })}
    </span>
  );
}

export function LiquidMetricMosaic({
  active = 1,
  bump = 0,
  metrics: initial = DEFAULT_MOSAIC_METRICS,
  onActiveChange,
}: LiquidMetricMosaicProps) {
  const n = initial.length;
  const clamp = (i: number) => Math.max(0, Math.min(n - 1, Math.round(i)));
  const [metrics, setMetrics] = useState(initial);
  const [sel, setSel] = useState(() => clamp(active));
  const [ready, setReady] = useState(false);
  const [said, setSaid] = useState("");
  const gridRef = useRef<HTMLDivElement>(null);
  const tiles = useRef<(HTMLButtonElement | null)[]>([]);
  const liqs = useRef<(HTMLSpanElement | null)[]>([]);
  const pools = useRef<(HTMLSpanElement | null)[]>([]);
  const size = useRef({ w: 0, h: 0, S: 0 });
  const eye = useRef({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 });
  const raf = useRef(0);

  useEffect(() => { setMetrics(initial); }, [initial]);
  useEffect(() => { setSel(clamp(active)); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [active, n]);

  const lastBump = useRef(bump);
  useEffect(() => {
    if (bump === lastBump.current) return;
    const d = bump > lastBump.current ? 1 : -1;
    lastBump.current = bump;
    adjust(d);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bump]);

  /* one pool of aurora: every tile is a window onto it, so it flows under the grid */
  const place = () => {
    const { S } = size.current, e = eye.current;
    const tf = `translate(${e.x - S / 2}px, ${e.y - S / 2}px)`;
    pools.current.forEach((p) => { if (p) p.style.transform = tf; });
  };
  const measure = () => {
    const g = gridRef.current, b = tiles.current[sel];
    if (!g || !b) return;
    const S = b.offsetWidth * 1.8;
    size.current = { w: g.offsetWidth, h: g.offsetHeight, S };
    tiles.current.forEach((t, i) => {
      const l = liqs.current[i], p = pools.current[i];
      if (!t || !l || !p) return;
      l.style.transform = `translate(${-t.offsetLeft}px, ${-t.offsetTop}px)`;
      p.style.width = p.style.height = S + "px";
    });
    eye.current.tx = b.offsetLeft + b.offsetWidth * 0.86;
    eye.current.ty = b.offsetTop + b.offsetHeight * 0.12;
  };
  const snap = () => {
    const e = eye.current;
    e.x = e.tx; e.y = e.ty; e.vx = e.vy = 0;
    place();
  };
  /* spring to the target from wherever the pool is, keeping its velocity; stops when settled */
  const glide = () => {
    if (raf.current) return;
    let last = 0;
    const frame = (t: number) => {
      let dt = Math.min(48, t - (last || t - 16)) / 1000; last = t;
      const e = eye.current;
      while (dt > 0) {
        const h = Math.min(dt, 0.008); dt -= h;
        e.vx += ((e.tx - e.x) * 150 - e.vx * 17) * h;
        e.vy += ((e.ty - e.y) * 150 - e.vy * 17) * h;
        e.x += e.vx * h; e.y += e.vy * h;
      }
      if (Math.abs(e.tx - e.x) + Math.abs(e.ty - e.y) < 0.4 && Math.abs(e.vx) + Math.abs(e.vy) < 4) { snap(); raf.current = 0; return; }
      place();
      raf.current = requestAnimationFrame(frame);
    };
    raf.current = requestAnimationFrame(frame);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const mounted = useRef(false);
  useLayoutEffect(() => {
    measure();
    if (!mounted.current) { mounted.current = true; snap(); setReady(true); return; }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { snap(); return; }
    /* anticipation: a short pull away from the target before the spring takes over */
    const e = eye.current, dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy);
    if (d > 1) { e.vx -= (dx / d) * 260; e.vy -= (dy / d) * 260; }
    glide();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel]);

  useEffect(() => {
    const g = gridRef.current;
    if (!g || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (Math.abs(g.offsetWidth - size.current.w) > 0.5 || Math.abs(g.offsetHeight - size.current.h) > 0.5) { measure(); snap(); }
    });
    ro.observe(g);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel]);

  const choose = (i: number, focus = false) => {
    const j = (i + n) % n;
    setSel(j);
    onActiveChange?.(j);
    if (focus) tiles.current[j]?.focus();
  };

  function adjust(d: number) {
    const m = metrics[sel];
    if (!m) return;
    const next = { ...m, value: Math.max(0, m.value + d * m.step) };
    setMetrics((ms) => ms.map((x, j) => (j === sel ? next : x)));
    setSaid(`${next.label}: ${text(next)}`);
  }

  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (e.key in map) { e.preventDefault(); choose(sel + map[e.key], true); }
    else if (e.key === "Home") { e.preventDefault(); choose(0, true); }
    else if (e.key === "End") { e.preventDefault(); choose(n - 1, true); }
    else if (e.key === "+" || e.key === "=") adjust(1);
    else if (e.key === "-") adjust(-1);
  };

  return (
    <div className="maito-liquid-metric-mosaic" data-ready={ready ? "" : undefined}>
      <div ref={gridRef} className="maito-liquid-metric-mosaic-grid" role="radiogroup" aria-label="Metrics" onKeyDown={onKey}>
        {metrics.map((m, i) => (
          <button
            key={i}
            ref={(el) => { tiles.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={i === sel}
            tabIndex={i === sel ? 0 : -1}
            aria-label={`${m.label}: ${text(m)}`}
            className="maito-liquid-metric-mosaic-tile"
            onClick={() => (i === sel ? adjust(1) : choose(i))}
          >
            <span className="maito-liquid-metric-mosaic-glass" aria-hidden="true">
              <span ref={(el) => { liqs.current[i] = el; }} className="maito-liquid-metric-mosaic-liq">
                <span ref={(el) => { pools.current[i] = el; }} className="maito-liquid-metric-mosaic-pool" />
              </span>
            </span>
            <span className="maito-liquid-metric-mosaic-label" aria-hidden="true">{m.label}</span>
            <Rolling value={text(m)} />
          </button>
        ))}
      </div>
      <p className="maito-liquid-metric-mosaic-sr" aria-live="polite">{said}</p>
    </div>
  );
}
