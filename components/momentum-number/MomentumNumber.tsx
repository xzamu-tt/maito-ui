// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./MomentumNumber.css";
import "../../tokens.css";

type Format = "count" | "money" | "compact";

export interface MomentumNumberProps {
  /** The number shown now. Each change rolls to the new reading. */
  value?: number;
  /** Bump this counter to bring in the next simulated reading. */
  next?: number;
  /** How the number is written. */
  format?: Format;
  className?: string;
}

/** Simulated changes used by a press and by `next`, in order. */
const DRIFT = [0.072, -0.041, 0.118, 0.006, -0.087, 0.153, 0.034, -0.022, -0.064, 0.091];
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
/** Spring of the hop: stiffness and damping, in px and seconds. */
const STIFF = 220;
const DAMP = 14;
const LIVE_MS = 520;

const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const short = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const clean = (n: number) => Math.max(0, Math.round(n));

function write(v: number, format: Format) {
  if (format === "compact") return short.format(v);
  return (format === "money" ? "$" : "") + whole.format(v);
}

export function MomentumNumber({ value = 12450, next = 0, format = "count", className }: MomentumNumberProps) {
  const [shown, setShown] = useState(() => clean(value));
  const [live, setLive] = useState(false);
  const [said, setSaid] = useState("");

  const now = useRef(shown);
  const step = useRef(0);
  const lastValue = useRef(value);
  const lastNext = useRef(next);
  const body = useRef<HTMLSpanElement>(null);
  const hop = useRef({ y: 0, v: 0, t: 0, raf: 0, kick: 0, calm: 0 });

  /* The hop is a spring that only receives pushes, so a new reading adds to the motion in flight. */
  const tick = (t: number) => {
    const h = hop.current;
    const dt = Math.min(0.033, (t - h.t) / 1000 || 0.016);
    h.t = t;
    h.v += (-STIFF * h.y - DAMP * h.v) * dt;
    h.y += h.v * dt;
    const el = body.current;
    const still = !h.kick && Math.abs(h.y) < 0.05 && Math.abs(h.v) < 1;
    if (still) {
      h.y = 0;
      h.v = 0;
      h.raf = 0;
      if (el) el.style.transform = "";
      return;
    }
    const stretch = Math.min(0.08, Math.abs(h.v) / 4000);
    if (el) el.style.transform = `translateY(${h.y.toFixed(2)}px) scale(${1 - stretch / 2}, ${1 + stretch})`;
    h.raf = requestAnimationFrame(tick);
  };

  const push = (make: (from: number) => number) => {
    const from = now.current;
    const to = clean(make(from));
    if (to === from) return;
    now.current = to;
    setShown(to);

    const change = ((to - from) / Math.max(1, from)) * 100;
    const way = Math.round(change) === 0 ? "flat" : change > 0 ? "up" : "down";
    setSaid(`${write(to, format)}, ${way} ${Math.abs(Math.round(change))}%`);

    const h = hop.current;
    window.clearTimeout(h.calm);
    setLive(true);
    h.calm = window.setTimeout(() => setLive(false), LIVE_MS);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    /* Up is negative y. First a small move the other way, then the hop itself. */
    const dir = change >= 0 ? -1 : 1;
    const force = 140 + Math.min(Math.abs(change), 15) * 20;
    h.v -= dir * 60;
    window.clearTimeout(h.kick);
    h.kick = window.setTimeout(() => {
      h.kick = 0;
      h.v += dir * force;
    }, 90);
    if (!h.raf) {
      h.t = performance.now();
      h.raf = requestAnimationFrame(tick);
    }
  };

  const drift = () => {
    const d = DRIFT[step.current % DRIFT.length];
    step.current += 1;
    push((from) => Math.round((from * (1 + d)) / 10) * 10);
  };

  useEffect(() => {
    if (value === lastValue.current) return;
    lastValue.current = value;
    push(() => value);
  }, [value]);

  useEffect(() => {
    if (next === lastNext.current) return;
    lastNext.current = next;
    drift();
  }, [next]);

  useEffect(
    () => () => {
      const h = hop.current;
      cancelAnimationFrame(h.raf);
      window.clearTimeout(h.kick);
      window.clearTimeout(h.calm);
    },
    [],
  );

  const text = write(shown, format);
  const chars = Array.from(text);
  const cls = ["maito-momentum-number", live && "maito-momentum-number-is-live", className].filter(Boolean).join(" ");

  return (
    <div className={cls}>
      <button type="button" className="maito-momentum-number-button" aria-label={`${text}, next reading`} onClick={drift}>
        <span className="maito-momentum-number-glow" aria-hidden="true" />
        <span ref={body} className="maito-momentum-number-body" aria-hidden="true">
          {chars.map((c, i) => {
            const place = chars.length - 1 - i;
            if (c < "0" || c > "9") {
              return (
                <span key={`s${place}`} className="maito-momentum-number-mark">
                  {c}
                </span>
              );
            }
            return (
              <span key={`d${place}`} className="maito-momentum-number-col">
                <span
                  className="maito-momentum-number-strip"
                  style={{ transform: `translateY(${-Number(c) * 10}%)`, "--i": `${Math.min(place, 7) * 35}ms` } as CSSProperties}
                >
                  {DIGITS.map((d) => (
                    <span key={d} className="maito-momentum-number-digit">
                      {d}
                    </span>
                  ))}
                </span>
              </span>
            );
          })}
        </span>
      </button>
      <span className="maito-momentum-number-sr" aria-live="polite">
        {said}
      </span>
    </div>
  );
}
