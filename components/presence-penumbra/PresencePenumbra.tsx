// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import "./PresencePenumbra.css";
import "../../tokens.css";

export type PresencePenumbraSize = "s" | "m" | "l";

export interface PresencePenumbraProps {
  /** Person shown by the avatar. */
  name?: string;
  /** Avatar size. */
  size?: PresencePenumbraSize;
  /** Increase this number to wake the avatar. */
  ping?: number;
  ariaLabel?: string;
  className?: string;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const LIGHT = -Math.PI / 4;
const QUIET = .32;
const LINGER = 4000;
const HOLE = .21;

function density(x: number, w: number) {
  if (x < 0 || x > w) return 0;
  const peak = .15 * w, d = x < peak ? .13 + .42 * (x / peak) : .55 * Math.pow(2, -(x - peak) / (.24 * w));
  return Math.max(d, .07 * (1 - x / w) + .0001);
}

const initials = (n: string) => n.split(" ").map(w => w[0]).join("").slice(0, 2);

export function PresencePenumbra({
  name = "Lucía P",
  size = "m",
  ping = 0,
  ariaLabel = "",
  className,
}: PresencePenumbraProps) {
  const [active, setActive] = useState(false);
  const [say, setSay] = useState("");
  const btnRef = useRef<HTMLButtonElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  /* a = halo amount (spring), heat = aurora mix (eased) */
  const eng = useRef({ a: QUIET, v: 0, to: QUIET, heat: 0, held: false, on: false, raf: 0, last: 0, reduce: false, D: 0, quiet: "", grad: null as CanvasGradient | null, timer: 0 });

  const draw = () => {
    const e = eng.current, cv = cvRef.current;
    if (!cv || !e.D) return;
    const c = cv.getContext("2d");
    if (!c) return;
    const D = e.D, dpr = cv.width / D, cx = D / 2, hole = HOLE * D, ring = D / 2 - hole;
    const a = Math.max(0, e.a), scale = Math.max(.8, Math.min(2, D / 100));
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    c.clearRect(0, 0, D, D);
    if (a < .004) return;
    const ext = .28 + .6 * a, dens = .3 + 1.3 * Math.min(1, a);
    const pitch = 1.7 * scale * (1 + (1 - a) * 1.6);
    const dotR = Math.max(.55, Math.min(pitch * .4, .9 * scale));
    const n = Math.ceil(D / 2 / pitch);
    c.fillStyle = e.quiet;
    c.beginPath();
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const x = i * pitch, y = j * pitch, r = Math.hypot(x, y);
      if (r < hole || r > D / 2 - dotR) continue;
      const d = density(r - hole, ring * ext) * dens * (1 + .3 * Math.cos(Math.atan2(y, x) - LIGHT));
      if (d > BAYER[((j & 3) << 2) | (i & 3)]) { c.moveTo(cx + x + dotR, cx + y); c.arc(cx + x, cx + y, dotR, 0, 6.2832); }
    }
    c.fill();
    if (e.heat > .004 && e.grad) {
      c.globalCompositeOperation = "source-atop";
      c.globalAlpha = Math.min(1, e.heat);
      c.fillStyle = e.grad;
      c.fillRect(0, 0, D, D);
    }
  };

  const frame = (now: number) => {
    const e = eng.current;
    e.raf = 0;
    const dt = Math.min(.032, e.last ? (now - e.last) / 1000 : .016);
    e.last = now;
    const heatTo = e.on ? 1 : 0;
    if (e.reduce) { e.a = e.to; e.v = 0; e.heat = heatTo; }
    else {
      /* arrival: underdamped spring; fade: slow critically damped settle */
      const rising = e.to > QUIET + .01 && !e.held, k = rising ? 190 : e.held ? 320 : 22, c = rising ? 13 : e.held ? 34 : 9.4;
      for (let s = 0; s < 2; s++) {
        e.v += (k * (e.to - e.a) - c * e.v) * (dt / 2);
        e.a += e.v * (dt / 2);
      }
      e.a = Math.max(0, Math.min(1.22, e.a));
      e.heat += (heatTo - e.heat) * Math.min(1, dt * (e.on ? 14 : 3.2));
    }
    draw();
    const still = Math.abs(e.to - e.a) < .0015 && Math.abs(e.v) < .004 && Math.abs(heatTo - e.heat) < .004;
    if (still) { e.a = e.to; e.v = 0; e.heat = heatTo; e.last = 0; draw(); }
    else e.raf = requestAnimationFrame(frame);
  };
  const kick = () => { const e = eng.current; if (!e.raf) e.raf = requestAnimationFrame(frame); };

  const measure = () => {
    const e = eng.current, b = btnRef.current, cv = cvRef.current;
    if (!b || !cv) return;
    const D = b.clientWidth, dpr = window.devicePixelRatio || 1, probe = getComputedStyle(cv);
    // resolve var() and color-mix() to a plain color the canvas can parse
    const tok = (n: string, f: string) => { cv.style.color = `var(${n})`; const v = probe.color; cv.style.color = ""; return v || f; };
    e.D = D;
    cv.width = cv.height = Math.round(D * dpr);
    e.quiet = tok("--pp-ink-2", "#6b6b6b");
    const c = cv.getContext("2d");
    if (c) {
      const g = c.createRadialGradient(D / 2, D / 2, HOLE * D, D / 2, D / 2, D / 2);
      g.addColorStop(0, tok("--pp-indigo", "#111111"));
      g.addColorStop(.45, tok("--pp-orchid", "#111111"));
      g.addColorStop(1, tok("--pp-haze", "#dadada"));
      e.grad = g;
    }
  };

  useEffect(() => {
    const e = eng.current;
    e.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    measure();
    draw();
    return () => { cancelAnimationFrame(e.raf); e.raf = 0; clearTimeout(e.timer); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const firstSize = useRef(true);
  useEffect(() => {
    if (firstSize.current) { firstSize.current = false; return; }
    measure();
    draw();
  }, [size]); // eslint-disable-line react-hooks/exhaustive-deps

  const rest = () => {
    const e = eng.current;
    e.on = false; e.to = QUIET;
    setActive(false);
    setSay(`${name} went quiet`);
    kick();
  };
  const wake = () => {
    const e = eng.current;
    /* anticipation: a short inward dip before the halo springs out */
    if (!e.held && !e.reduce) e.v -= 1.6;
    e.held = false; e.on = true; e.to = 1;
    setActive(true);
    setSay(`${name} is active`);
    clearTimeout(e.timer);
    e.timer = window.setTimeout(rest, LINGER);
    kick();
  };
  const hold = () => { const e = eng.current; e.held = true; e.to = e.a * .55; kick(); };
  const letGo = () => { const e = eng.current; if (!e.held) return; e.held = false; e.to = e.on ? 1 : QUIET; kick(); };

  const firstPing = useRef(true);
  useEffect(() => {
    if (firstPing.current) { firstPing.current = false; return; }
    wake();
  }, [ping]); // eslint-disable-line react-hooks/exhaustive-deps

  const cls = ["maito-presence-penumbra", active ? "maito-presence-penumbra-on" : "", className || ""].filter(Boolean).join(" ");
  return (
    <div className={cls} data-size={size}>
      <button
        ref={btnRef}
        type="button"
        className="maito-presence-penumbra-pp"
        aria-label={ariaLabel || `${name}, ${active ? "active" : "quiet"}`}
        onPointerDown={hold}
        onPointerLeave={letGo}
        onPointerCancel={letGo}
        onClick={wake}
      >
        <canvas ref={cvRef} className="maito-presence-penumbra-halo" aria-hidden="true" />
        <span className="maito-presence-penumbra-disc" aria-hidden="true">
          <span className="maito-presence-penumbra-ring" />
          <span className="maito-presence-penumbra-face">{initials(name)}</span>
        </span>
      </button>
      <p className="maito-presence-penumbra-sr" aria-live="polite">{say}</p>
    </div>
  );
}
