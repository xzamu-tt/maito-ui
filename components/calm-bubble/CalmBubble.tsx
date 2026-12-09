// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import "./CalmBubble.css";
import "../../tokens.css";

export type CalmBubbleProps = {
  /** Calm mode on: new notices slide off the bubble and are counted. */
  calm?: boolean;
  /** Counter: each increase drops one notice. */
  notify?: number;
  className?: string;
};

const MAX = 99;
const START = 3;
const INKS = ["var(--cb-accent)", "var(--cb-orchid)", "var(--cb-indigo)"];

/* geometry: the drop rides a circle just outside the ring */
const STAGE_H = 260, CY = 150, R = 73, ICON_Y = -20, DETACH = 1.7, G = 1400;
const outline = (u: number) => {
  const phi = u / R;
  return { dx: R * Math.sin(phi), y: -R * Math.cos(phi), s: Math.sin(phi), c: Math.cos(phi), phi };
};
const jitter = (k: number) => { const x = Math.sin(k * 78.233) * 43758.5; return x - Math.floor(x); };
const plural = (n: number) => `${n} ${n === 1 ? "notice" : "notices"}`;

type Drop = { el: HTMLSpanElement; x: number; y: number; vx: number; vy: number; phase: "fall" | "slide" | "free"; u: number; dir: number; v: number };

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const FEEDBACK = "cubic-bezier(.22,1,.36,1)", SPRING = "cubic-bezier(.34,1.56,.64,1)";

function Digits({ value }: { value: number }) {
  const s = String(value);
  return (
    <>
      {s.split("").map((c, i) => (
        <span key={s.length - i} className="maito-calm-bubble-col">
          <span className="maito-calm-bubble-strip" style={{ transform: `translateY(${-Number(c) * 10}%)` }}>
            {"0123456789".split("").map((d) => <span key={d}>{d}</span>)}
          </span>
        </span>
      ))}
    </>
  );
}

export function CalmBubble({ calm = true, notify = 0, className }: CalmBubbleProps) {
  const [on, setOn] = useState(calm);
  const [held, setHeld] = useState(START);
  const [live, setLive] = useState("");

  const layer = useRef<HTMLDivElement>(null);
  const orb = useRef<HTMLSpanElement>(null);
  const ico = useRef<HTMLSpanElement>(null);
  const drops = useRef<Drop[]>([]);
  const raf = useRef(0);
  const last = useRef(0);
  const onRef = useRef(on);
  onRef.current = on;
  const spawned = useRef(0);
  const prevNotify = useRef(notify);

  useEffect(() => { setOn(calm); }, [calm]);
  useEffect(() => () => {
    cancelAnimationFrame(raf.current);
    drops.current.splice(0).forEach((d) => d.el.remove());
  }, []);

  const hold = () => setHeld((h) => (onRef.current && h < MAX ? h + 1 : h));
  const remove = (d: Drop) => { d.el.remove(); drops.current.splice(drops.current.indexOf(d), 1); };

  const step = (t: number) => {
    const dt = Math.min((t - last.current) / 1000, 0.04);
    last.current = t;
    const calmNow = onRef.current;
    for (const d of drops.current.slice()) {
      if (d.phase === "fall") {
        d.vy += G * dt;
        d.y += d.vy * dt;
        const a = Math.abs(d.x);
        const ys = a < R ? -Math.sqrt(R * R - a * a) : null;
        if (calmNow && ys !== null && d.vy > 0 && d.y >= CY + ys - 4) {
          /* land: the bubble dips, the drop starts to ride the curve */
          d.y = CY + ys;
          d.dir = d.x < 0 ? -1 : 1;
          d.u = R * Math.asin(Math.min(a / R, 1));
          d.v = 80 + d.vy * 0.2;
          d.phase = "slide";
          hold();
          orb.current?.animate?.(
            [
              { transform: "translateY(0) scale(1, 1)", easing: FEEDBACK },
              { transform: "translateY(2px) scale(1.03, .97)", offset: 0.25, easing: SPRING },
              { transform: "translateY(0) scale(1, 1)" },
            ],
            { duration: 480 },
          );
        } else if ((!calmNow || ys === null) && d.y >= CY + ICON_Y) {
          remove(d);
          ico.current?.animate?.(
            [{ transform: "translateY(0)", easing: FEEDBACK }, { transform: "translateY(3px)", offset: 0.3, easing: SPRING }, { transform: "translateY(0)" }],
            { duration: 420 },
          );
          continue;
        }
      } else if (d.phase === "slide") {
        d.v += (160 + 700 * outline(d.u).s) * dt;
        d.u += d.v * dt;
        const p = outline(d.u);
        d.x = d.dir * p.dx;
        d.y = CY + p.y;
        d.vx = d.dir * p.c * d.v;
        d.vy = p.s * d.v;
        if (p.phi >= DETACH || !calmNow) d.phase = "free";
      } else {
        d.vy += G * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.y > STAGE_H + 12) { remove(d); continue; }
      }
      d.el.style.transform = `translate3d(${d.x}px, ${d.y}px, 0) rotate(${Math.atan2(-d.vx, d.vy)}rad)`;
    }
    raf.current = drops.current.length ? requestAnimationFrame(step) : 0;
  };

  const spawn = () => {
    const k = ++spawned.current;
    if (reducedMotion() || !layer.current) { hold(); return; }
    const x = onRef.current
      ? (jitter(k + 5) < 0.5 ? -1 : 1) * (12 + jitter(k + 9) * (R - 22))
      : (jitter(k) - 0.5) * 10;
    const el = document.createElement("span");
    el.className = "maito-calm-bubble-drop";
    el.style.background = INKS[k % INKS.length];
    el.style.transform = `translate3d(${x}px, 12px, 0)`;
    layer.current.appendChild(el);
    /* anticipation: the drop rises a little before gravity takes it */
    drops.current.push({ el, x, y: 12, vx: 0, vy: -130, phase: "fall", u: 0, dir: 1, v: 0 });
    if (!raf.current) { last.current = performance.now(); raf.current = requestAnimationFrame(step); }
  };

  useEffect(() => {
    if (notify === prevNotify.current) return;
    prevNotify.current = notify;
    spawn();
  }, [notify]);

  const toggle = () => {
    const next = !on;
    setOn(next);
    if (next) setHeld(0);
    setLive(next ? "Calm mode on" : `Calm mode off, ${plural(held)} to read`);
  };

  return (
    <div className={["maito-calm-bubble", on ? "maito-calm-bubble-on" : "", className].filter(Boolean).join(" ")}>
      <button
        type="button"
        className="maito-calm-bubble-node"
        aria-pressed={on}
        aria-label={on ? `Calm on, ${held} waiting` : "Calm off"}
        onClick={toggle}
        onKeyDown={(e) => { if (e.key === "Escape" && on) toggle(); }}
      >
        <span ref={orb} className="maito-calm-bubble-orb" aria-hidden="true">
          <span className="maito-calm-bubble-ring" />
          <span className="maito-calm-bubble-body">
            <span ref={ico} className="maito-calm-bubble-ico">
              <svg className="maito-calm-bubble-bell" viewBox="0 0 24 24"><path d="M10.268 21a2 2 0 0 0 3.464 0" /><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" /></svg>
              <svg className="maito-calm-bubble-moon" viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></svg>
            </span>
            <span className="maito-calm-bubble-num"><Digits value={held} /></span>
          </span>
        </span>
      </button>
      <div className="maito-calm-bubble-layer" ref={layer} aria-hidden="true" />
      <div className="maito-calm-bubble-sr" aria-live="polite">{live}</div>
    </div>
  );
}
