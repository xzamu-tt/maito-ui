// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./RuleCallout.css";
import "../../tokens.css";

export type RuleCalloutScene = "file" | "spend" | "pass";

export interface RuleCalloutProps {
  /** Which sample rule to enforce: an upload size, a spending amount or a password length. */
  scene?: RuleCalloutScene;
  /** Number of ticks asked for, 0 to 40. The rule holds the value at its limit. */
  level?: number;
  /** The rule behind each scene: label, unit, tick count, value per tick, limit tick and side. */
  scenes?: Record<RuleCalloutScene, RuleCalloutRule>;
  className?: string;
}

/* side 1: the value may not pass the limit; side -1: it may not fall under it */
export type RuleCalloutRule = { label: string; unit: string; ticks: number; step: number; limit: number; side: 1 | -1 };

export const DEFAULT_SCENES: Record<RuleCalloutScene, RuleCalloutRule> = {
  file: { label: "Upload size", unit: "MB", ticks: 40, step: 1, limit: 25, side: 1 },
  spend: { label: "Expense amount", unit: "USD", ticks: 40, step: 15, limit: 30, side: 1 },
  pass: { label: "Password length", unit: "chars", ticks: 24, step: 1, limit: 10, side: -1 },
};

const P = "maito-rule-callout";
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
type Vars = CSSProperties & Record<`--${string}`, string | number>;

/* springs, in ticks: a tight one that follows the pointer, a loose one that returns to the limit */
const FOLLOW = { k: 900, c: 60 };
const RETURN = { k: 220, c: 20 };
const STRETCH = 10; // the furthest the value can be pulled past the limit

export function RuleCallout({ scene = "file", level = 31, scenes = DEFAULT_SCENES, className }: RuleCalloutProps) {
  return <Slider key={scene} rule={scenes[scene] ?? DEFAULT_SCENES[scene] ?? DEFAULT_SCENES.file} level={level} className={className} />;
}

function Slider({ rule, level, className }: { rule: RuleCalloutRule; level: number; className?: string }) {
  const sc = rule;
  const lo = sc.side > 0 ? 0 : sc.limit;
  const hi = sc.side > 0 ? sc.limit : sc.ticks;
  const allow = (t: number) => clamp(Math.round(t), lo, hi);

  const [shown, setShown] = useState(() => allow(level));
  const [pressed, setPressed] = useState(false);
  const [caught, setCaught] = useState(0);
  const [status, setStatus] = useState("");

  const railRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const m = useRef({ x: shown, v: 0, target: shown, raf: 0, last: 0, drag: false, pending: false, still: false, before: shown });
  const seenLevel = useRef(level);

  const paint = () => {
    const { x } = m.current;
    if (railRef.current) railRef.current.style.transform = `translateX(${(x / sc.ticks) * 100}%)`;
    setShown(clamp(Math.round(x), 0, sc.ticks));
  };
  const catchIt = () => {
    m.current.pending = false;
    setCaught(n => n + 1);
    setStatus(`Held at ${sc.limit * sc.step} ${sc.unit}`);
  };
  const frame = (t: number) => {
    const s = m.current;
    const dt = Math.min(0.032, (t - s.last) / 1000 || 0.016);
    s.last = t;
    const sp = s.drag ? FOLLOW : RETURN;
    s.v += (-sp.k * (s.x - s.target) - sp.c * s.v) * dt;
    s.x += s.v * dt;
    if (s.x < 0 || s.x > sc.ticks) { s.x = clamp(s.x, 0, sc.ticks); s.v = 0; }
    if (s.pending && !s.drag && (s.x - s.target) * sc.side <= 0) catchIt();
    if (!s.drag && Math.abs(s.v) < 0.05 && Math.abs(s.x - s.target) < 0.01) {
      s.x = s.target; s.v = 0; s.raf = 0;
      paint();
      return;
    }
    paint();
    s.raf = requestAnimationFrame(frame);
  };
  const run = () => {
    const s = m.current;
    if (s.still) {
      s.x = s.target = allow(s.target); s.v = 0;
      if (s.pending) catchIt();
      paint();
      return;
    }
    if (!s.raf) { s.last = 0; s.raf = requestAnimationFrame(frame); }
  };

  useEffect(() => {
    m.current.still = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(m.current.raf);
  }, []);

  /* ask for a value: inside the rule it goes there, past it the value overshoots and is pulled back */
  const request = (raw: number) => {
    const s = m.current;
    const want = clamp(Math.round(raw), 0, sc.ticks);
    s.target = allow(want);
    if (want !== s.target) { s.pending = true; s.v += sc.side * 26; }
    run();
  };

  useEffect(() => {
    if (level === seenLevel.current) return;
    seenLevel.current = level;
    request(level);
  }, [level]); // eslint-disable-line react-hooks/exhaustive-deps

  /* 1:1 inside the rule, rubber band past the limit */
  const fromPointer = (e: PointerEvent) => {
    const r = trackRef.current!.getBoundingClientRect();
    const raw = clamp((e.clientX - r.left) / r.width, 0, 1) * sc.ticks;
    const d = (raw - sc.limit) * sc.side;
    if (d <= 0) return raw;
    return sc.limit + sc.side * (1 - 1 / ((d * 0.6) / STRETCH + 1)) * STRETCH;
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    m.current.before = m.current.target;
    m.current.drag = true;
    m.current.pending = false;
    m.current.target = fromPointer(e);
    setPressed(true);
    run();
  };
  const onMove = (e: PointerEvent) => {
    if (!m.current.drag) return;
    m.current.target = fromPointer(e);
    run();
  };
  /* the finger turned out to be scrolling the page: put the value back */
  const onCancel = () => {
    const s = m.current;
    if (!s.drag) return;
    s.drag = false;
    setPressed(false);
    s.target = s.before;
    run();
  };
  const onUp = () => {
    const s = m.current;
    if (!s.drag) return;
    s.drag = false;
    setPressed(false);
    const want = s.target;
    s.target = allow(want);
    if ((want - sc.limit) * sc.side > 0.5) s.pending = true;
    run();
  };

  const onKey = (e: KeyboardEvent) => {
    const base = allow(m.current.target);
    const k = ({ ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 } as Record<string, number>)[e.key];
    if (k) { e.preventDefault(); request(base + k); }
    else if (e.key === "Home") { e.preventDefault(); request(0); }
    else if (e.key === "End") { e.preventDefault(); request(sc.ticks); }
  };

  const over = (shown - sc.limit) * sc.side > 0;
  const str = String(shown * sc.step);
  const held = allow(shown) * sc.step;

  return (
    <div className={cx(P, over && `${P}-over`, pressed && `${P}-pressed`, className)} style={{ "--rc-lim": `${(sc.limit / sc.ticks) * 100}%` } as Vars}>
      <div className={`${P}-num`} aria-hidden="true">
        <span className={`${P}-digits`}>
          {[...str].map((ch, n) => (
            <span key={str.length - n} className={`${P}-col`}>
              <span className={`${P}-strip`} style={{ transform: `translateY(${-Number(ch) * 1.1}em)` }}>
                {Array.from({ length: 10 }, (_, d) => <span key={d}>{d}</span>)}
              </span>
            </span>
          ))}
        </span>
        <span className={`${P}-unit`}>{sc.unit}</span>
      </div>

      <div
        ref={trackRef}
        className={`${P}-track`}
        role="slider"
        tabIndex={0}
        aria-label={sc.label}
        aria-valuemin={lo * sc.step}
        aria-valuemax={hi * sc.step}
        aria-valuenow={held}
        aria-valuetext={`${held} ${sc.unit}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
        onKeyDown={onKey}
      >
        {Array.from({ length: sc.ticks }, (_, n) => {
          const zone = (n + 1 - sc.limit) * sc.side > 0 && (sc.side > 0 || n + 1 < sc.limit);
          const on = n + 1 <= shown;
          return <span key={n} className={cx(`${P}-tk`, zone && `${P}-zone`, on && `${P}-on`, on && (sc.side > 0 ? zone : over) && `${P}-hot`)} />;
        })}
        <div ref={railRef} className={`${P}-rail`} style={{ transform: `translateX(${(shown / sc.ticks) * 100}%)` }}>
          <span className={`${P}-thumb`}>
            <span key={caught} className={cx(`${P}-flash`, caught > 0 && `${P}-lit`)} />
          </span>
        </div>
      </div>

      <div className={`${P}-foot`} aria-hidden="true">
        <span className={`${P}-limit`}>
          <span key={caught} className={cx(`${P}-badge`, caught > 0 && `${P}-pop`)}>
            {sc.side > 0 ? "max" : "min"} {sc.limit * sc.step} {sc.unit}
          </span>
        </span>
      </div>
      <div className={`${P}-sr`} role="status" aria-live="polite">{status}</div>
    </div>
  );
}

export default RuleCallout;
