// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import "./DarkroomSkeleton.css";
import "../../tokens.css";

export type DarkroomSkeletonProps = {
  /** Develop on its own when mounted; off = follow `progress`. */
  auto?: boolean;
  /** Loading progress, 0 to 100, used when `auto` is off. */
  progress?: number;
  /** Bump to develop the card again. */
  refresh?: number;
  title?: string;
  price?: number;
  onRefresh?: () => void;
};

const c = (n: string) => `maito-darkroom-skeleton-${n}`;
const cx = (...l: (string | false)[]) => l.filter(Boolean).join(" ");
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const money = (n: number) => "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* auto develop: [seconds, progress], with stalls like a real network */
const CURVE: [number, number][] = [[0, 0], [0.5, 0.2], [0.9, 0.27], [1.5, 0.55], [1.9, 0.63], [2.6, 0.9], [3.1, 1]];
const END = CURVE[CURVE.length - 1][0];
const curveAt = (t: number) => {
  for (let i = 1; i < CURVE.length; i++) {
    const [t1, p1] = CURVE[i];
    if (t <= t1) { const [t0, p0] = CURVE[i - 1]; return p0 + (p1 - p0) * ss(0, 1, (t - t0) / (t1 - t0)); }
  }
  return 1;
};

export function DarkroomSkeleton({
  auto = true,
  progress = 62,
  refresh = 0,
  title = "Halo Cap",
  price = 549,
  onRefresh,
}: DarkroomSkeletonProps) {
  const start = auto ? 0 : clamp(progress / 100);
  const [p, setP] = useState(start);
  const [run, setRun] = useState(0);
  const [bath, setBath] = useState(0);
  const [say, setSay] = useState("");
  const pos = useRef(start);
  const lastRefresh = useRef(refresh);
  const wasDone = useRef(start >= 1);

  /* the shown value chases its target from wherever it is, then the loop stops */
  useEffect(() => {
    const goal = clamp(progress / 100);
    if (reduced()) { pos.current = auto ? 1 : goal; setP(pos.current); return; }
    let raf = 0;
    let last = performance.now();
    const t0 = last;
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      const target = auto ? curveAt(t) : goal;
      const k = 1 - Math.exp(-Math.min(0.05, (now - last) / 1000) * 11);
      last = now;
      let v = pos.current + (target - pos.current) * k;
      const settled = (!auto || t >= END) && Math.abs(target - v) < 0.002;
      if (settled) v = target;
      pos.current = v;
      setP(v);
      if (!settled) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [auto, progress, run]);

  const done = p >= 1;
  useEffect(() => {
    if (done && !wasDone.current) { setBath((b) => b + 1); setSay(`${title} loaded`); }
    wasDone.current = done;
  }, [done, title]);

  const again = () => {
    if (auto) setRun((r) => r + 1);
    else setBath((b) => b + 1);
    setSay(`${title} refreshing`);
  };

  useEffect(() => {
    if (refresh === lastRefresh.current) return;
    lastRefresh.current = refresh;
    again();
  }, [refresh]); // eslint-disable-line react-hooks/exhaustive-deps

  const press = () => { if (!done) return; again(); onRefresh?.(); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(); }
  };

  const text = ss(0.6, 0.92, p);
  const cost = ss(0.74, 1, p);

  return (
    <div className="maito-darkroom-skeleton">
      <div
        className={cx(c("card"), done && c("done"))}
        role="button"
        tabIndex={0}
        aria-busy={!done}
        aria-disabled={!done}
        aria-label={`Refresh ${title}`}
        onClick={press}
        onKeyDown={onKey}
      >
        <div key={bath} className={cx(c("body"), bath > 0 && c("pop"))}>
          <div className={c("plate")}>
            <span
              className={c("disc")}
              style={{
                opacity: 0.35 + 0.65 * ss(0.05, 0.5, p),
                transform: `scale(${0.72 + 0.28 * ss(0, 0.7, p)})`,
                filter: `blur(${(18 * (1 - ss(0.2, 0.88, p))).toFixed(2)}px)`,
              }}
            />
          </div>
          <div className={c("text")}>
            <span className={c("slot")}>
              <span className={c("bar")} style={{ opacity: 1 - ss(0.55, 0.8, p) }} />
              <span
                className={c("title")}
                style={{ opacity: text, transform: `translateY(${(5 * (1 - text)).toFixed(2)}px)`, filter: `blur(${(6 * (1 - text)).toFixed(2)}px)` }}
              >
                {title}
              </span>
            </span>
            <span className={cx(c("slot"), c("slot-price"))}>
              <span className={c("bar")} style={{ opacity: 1 - ss(0.7, 0.88, p) }} />
              <span className={c("price")} style={{ opacity: ss(0.72, 0.9, p) }}>{money(price * cost)}</span>
            </span>
          </div>
          {bath > 0 && <span className={c("bath")} aria-hidden="true" />}
        </div>
      </div>
      <span className={c("sr")} aria-live="polite">{say}</span>
    </div>
  );
}
