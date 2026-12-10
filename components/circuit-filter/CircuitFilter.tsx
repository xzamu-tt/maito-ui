// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import "./CircuitFilter.css";
import "../../tokens.css";

const p = "maito-circuit-filter";

/** One chip on the wire. `off` lifts it off the wire, so it stops filtering. */
export type Condition = { id: string; field: string; values: string[]; off?: boolean };

export type CircuitFilterProps = {
  items?: Record<string, string>[];
  value?: Condition[];
  defaultValue?: Condition[];
  onChange?: (next: Condition[]) => void;
  size?: "default" | "compact";
  label?: string;
};

function sampleOrders(count: number) {
  let s = 20261208;
  const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const pick = (opts: string[], w: number[]) => {
    let x = r();
    for (let i = 0; i < opts.length; i++) if ((x -= w[i]) < 0) return opts[i];
    return opts[opts.length - 1];
  };
  return Array.from({ length: count }, () => ({
    status: pick(["Paid", "Pending", "Refunded"], [0.68, 0.24, 0.08]),
    channel: pick(["Web", "App", "Store"], [0.46, 0.38, 0.16]),
    country: pick(["Peru", "Chile", "Mexico", "Spain"], [0.34, 0.22, 0.28, 0.16]),
  }));
}

export const DEFAULT_ITEMS: Record<string, string>[] = sampleOrders(1240);

export const DEFAULT_CONDITIONS: Condition[] = [
  { id: "c1", field: "status", values: ["Paid"] },
  { id: "c2", field: "channel", values: ["App"] },
  { id: "c3", field: "country", values: ["Peru"] },
];

const countOf = (conditions: Condition[], items: Record<string, string>[]) =>
  items.filter((it) => conditions.every((k) => k.off || k.values.includes(String(it[k.field])))).length;

export function CircuitFilter({ items = DEFAULT_ITEMS, value, defaultValue = DEFAULT_CONDITIONS, onChange, size = "default", label = "Filter" }: CircuitFilterProps) {
  const [own, setOwn] = useState<Condition[]>(defaultValue);
  const conditions = value ?? own;
  const count = countOf(conditions, items);

  const [shown, setShown] = useState(count);
  const shownRef = useRef(count);
  const trackRef = useRef<HTMLDivElement>(null);
  const pulseRef = useRef<HTMLSpanElement>(null);
  const resultRef = useRef<HTMLSpanElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);
  const fromRef = useRef<HTMLElement | null>(null);
  const first = useRef(true);

  const toggle = (id: string, el: HTMLElement) => {
    fromRef.current = el;
    const next = conditions.map((k) => (k.id === id ? { ...k, off: !k.off } : k));
    if (value === undefined) setOwn(next);
    onChange?.(next);
  };

  const signature = conditions.map((k) => (k.off ? "" : k.id)).join("|");

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const set = (n: number) => {
      shownRef.current = n;
      setShown(Math.round(n));
    };
    const track = trackRef.current;
    const pulse = pulseRef.current;
    const result = resultRef.current;
    if (!track || !pulse || !result || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      set(count);
      return;
    }
    let raf = 0;
    const roll = () => {
      // The number rolls from wherever it is now, so a new toggle never snaps it.
      const from = shownRef.current;
      const t0 = performance.now();
      const frame = (now: number) => {
        const t = Math.min(1, (now - t0) / 560);
        set(from + (count - from) * (1 - Math.pow(1 - t, 3)));
        if (t < 1) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };
    const box = track.getBoundingClientRect();
    const a = fromRef.current?.getBoundingClientRect();
    const b = result.getBoundingClientRect();
    const x0 = a ? a.left + a.width / 2 - box.left : 0;
    const x1 = b.left + b.width / 2 - box.left - pulse.offsetWidth;
    fromRef.current = null;
    const run = pulse.animate(
      [
        { transform: `translateX(${x0}px) scaleX(.4)`, opacity: 0 },
        { transform: `translateX(${x0 + (x1 - x0) * 0.12}px) scaleX(1)`, opacity: 1, offset: 0.18 },
        { transform: `translateX(${x1}px) scaleX(1)`, opacity: 1, offset: 0.9 },
        { transform: `translateX(${x1}px) scaleX(.4)`, opacity: 0 },
      ],
      { duration: Math.min(620, Math.max(300, (x1 - x0) * 1.7)), easing: "cubic-bezier(.5,0,.2,1)" },
    );
    let hit: Animation[] = [];
    run.onfinish = () => {
      hit = [
        result.animate(
          [
            { transform: "scale(1)" },
            { transform: "scale(.93)", offset: 0.16 },
            { transform: "scale(1.09)", offset: 0.5 },
            { transform: "scale(.99)", offset: 0.76 },
            { transform: "scale(1)" },
          ],
          { duration: 520, easing: "cubic-bezier(.22,1,.36,1)" },
        ),
      ];
      if (glowRef.current) {
        hit.push(
          glowRef.current.animate(
            [
              { opacity: 0, transform: "scale(.9)" },
              { opacity: 1, transform: "scale(1)", offset: 0.25 },
              { opacity: 0, transform: "scale(1.18)" },
            ],
            { duration: 760, easing: "ease-in-out" },
          ),
        );
      }
      roll();
    };
    return () => {
      run.onfinish = null;
      run.cancel();
      hit.forEach((h) => h.cancel());
      cancelAnimationFrame(raf);
    };
  }, [signature, count]);

  return (
    <div className={`${p} ${p}--${size}`} role="group" aria-label={label}>
      <div className={`${p}__track`} ref={trackRef}>
        <span className={`${p}__pulse`} ref={pulseRef} aria-hidden="true" />
        {conditions.map((k) => (
          <button
            key={k.id}
            type="button"
            className={`${p}__chip${k.off ? ` ${p}__chip--off` : ""}`}
            aria-pressed={!k.off}
            onClick={(e) => toggle(k.id, e.currentTarget)}
          >
            <span className={`${p}__dot`} aria-hidden="true" />
            <span className={`${p}__text`}>{k.values.join(" / ")}</span>
          </button>
        ))}
        <span className={`${p}__result`} ref={resultRef}>
          <span className={`${p}__glow`} ref={glowRef} aria-hidden="true" />
          <span className={`${p}__count${count ? "" : ` ${p}__count--zero`}`} aria-hidden="true">
            {shown}
          </span>
          <span className={`${p}__sr`} aria-live="polite">
            {count} results
          </span>
        </span>
      </div>
    </div>
  );
}
