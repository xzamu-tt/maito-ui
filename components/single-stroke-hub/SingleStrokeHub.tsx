// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import "./SingleStrokeHub.css";
import "../../tokens.css";

const p = "maito-single-stroke-hub";

export type HubLink = {
  id: string;
  label: string;
  rate: number;
};

export type SingleStrokeHubProps = {
  links?: HubLink[];
  shape?: "square" | "wide";
  tiers?: number[];
  unit?: string;
  onSelect?: (id: string | null) => void;
};

export const LINKS: HubLink[] = [
  { id: "auth", label: "Auth", rate: 2400 },
  { id: "bookings", label: "Bookings", rate: 1200 },
  { id: "search", label: "Search", rate: 640 },
  { id: "email", label: "Email", rate: 90 },
  { id: "webhooks", label: "Webhooks", rate: 30 },
  { id: "analytics", label: "Analytics", rate: 260 },
  { id: "ledger", label: "Ledger", rate: 1800 },
];
export const TIERS = [50, 200, 600, 1500];
const BOX = { square: [400, 400], wide: [480, 360] } as const;
const CORE = 26;
const OMEGA = 7.5; // critically damped spring, settles in about 700 ms

type Pt = [number, number];

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function smooth(pts: Pt[]) {
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i - 1] ?? pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] ?? c;
    d += ` C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d;
}

function petal(seed: number, turns: number, cx: number, cy: number, angle: number, len: number) {
  const r = seeded(seed);
  const x0 = CORE * 0.5, d = len - x0;
  const local: Pt[] = [[x0, 0]];
  for (let j = 0; j < turns; j++) {
    const w = (24 - j * 3.6) * (0.94 + r() * 0.12);
    const tilt = (r() - 0.5) * 0.08;
    const lobe: Pt[] = [
      [x0 + 0.35 * d, w], [x0 + 0.78 * d, 0.9 * w], [len - 2, 0.62 * w], [len + 8 + 0.15 * w, 0],
      [len - 2, -0.62 * w], [x0 + 0.78 * d, -0.9 * w], [x0 + 0.35 * d, -w], [x0, 0],
    ];
    for (const [x, y] of lobe) local.push([x * Math.cos(tilt) - y * Math.sin(tilt), x * Math.sin(tilt) + y * Math.cos(tilt)]);
  }
  const c = Math.cos(angle), s = Math.sin(angle);
  return smooth(local.map(([x, y]): Pt => [cx + x * c - y * s, cy + x * s + y * c]));
}

function core(cx: number, cy: number) {
  const r = seeded(3);
  const pts: Pt[] = [];
  for (let k = 0; k <= 24; k++) {
    const u = k / 24, t = -Math.PI / 2 + u * Math.PI * 2.5;
    const m = CORE * (1 + 0.08 * Math.sin(3 * t + r() * 0.4)) * (1 - 0.12 * u);
    pts.push([cx + Math.cos(t) * m * 1.15, cy + Math.sin(t) * m]);
  }
  return smooth(pts);
}

const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K` : `${Math.round(n)}`);

export function SingleStrokeHub({ links = LINKS, shape = "square", tiers = TIERS, unit = "req/min", onSelect }: SingleStrokeHubProps) {
  const [W, H] = BOX[shape];
  const cx = W / 2, cy = H / 2;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  const nodes = useMemo(() => links.map((l, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI * 2) / links.length;
    const x = cx + Math.cos(angle) * W * 0.33, y = cy + Math.sin(angle) * H * 0.33;
    const turns = 1 + tiers.filter((t) => l.rate >= t).length;
    return { ...l, x, y, below: Math.sin(angle) > -0.2, d: petal(i * 101 + 7, turns, cx, cy, angle, Math.hypot(x - cx, y - cy)) };
  }), [links, tiers, W, H, cx, cy]);

  const [selected, setSelected] = useState<string | null>(null);
  const [focusIndex, setFocusIndex] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const strokes = useRef<(SVGPathElement | null)[]>([]);
  const values = useRef<(HTMLSpanElement | null)[]>([]);
  // One spring per petal: pos 0 = plain ink, 1 = aurora stroke fully drawn.
  const springs = useRef<{ pos: number; vel: number }[]>([]);
  const raf = useRef(0);
  const current = nodes.find((n) => n.id === selected);

  const select = (id: string | null) => {
    setSelected(id);
    onSelect?.(id);
  };

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paint = (i: number, pos: number) => {
      const shownPos = Math.min(1, Math.max(0, pos));
      const stroke = strokes.current[i], value = values.current[i];
      if (stroke) {
        stroke.style.strokeDashoffset = `${1.01 * (1 - shownPos)}`;
        stroke.style.opacity = shownPos < 0.004 ? "0" : "1";
      }
      if (value) {
        value.textContent = `${compact(nodes[i].rate * shownPos)} ${unit}`;
        value.style.opacity = `${Math.min(1, shownPos * 2.5)}`;
      }
    };
    let last = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.032, last ? (now - last) / 1000 : 0.016);
      last = now;
      let moving = false;
      nodes.forEach((n, i) => {
        const s = (springs.current[i] ??= { pos: 0, vel: 0 });
        const target = n.id === selected ? 1 : 0;
        if (reduced || (Math.abs(target - s.pos) < 0.001 && Math.abs(s.vel) < 0.01)) {
          s.pos = target;
          s.vel = 0;
        } else {
          s.vel += (OMEGA * OMEGA * (target - s.pos) - 2 * OMEGA * s.vel) * dt;
          s.pos += s.vel * dt;
          moving = true;
        }
        paint(i, s.pos);
      });
      raf.current = moving ? requestAnimationFrame(tick) : 0;
    };
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [selected, nodes, unit]);

  /* a tap on a petal or a name picks the closest node; a tap away from all of them clears */
  const onTap = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest("button")) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H;
    let best = -1, gap = Infinity, turn = Math.PI, petalAt = -1;
    nodes.forEach((n, i) => {
      const d = Math.hypot(n.x - x, n.y - y);
      if (d < gap) { gap = d; best = i; }
      const a = Math.atan2(y - cy, x - cx) - Math.atan2(n.y - cy, n.x - cx);
      const off = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
      const far = Math.hypot(x - cx, y - cy);
      if (off < turn && far > CORE && far < Math.hypot(n.x - cx, n.y - cy)) { turn = off; petalAt = i; }
    });
    const hit = gap < 56 ? best : petalAt;
    if (hit < 0) return select(null);
    setFocusIndex(hit);
    select(selected === nodes[hit].id ? null : nodes[hit].id);
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = nodes.length;
    let to = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") to = (i + 1) % n;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") to = (i - 1 + n) % n;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = n - 1;
    else if (e.key === "Escape") select(null);
    if (to < 0) return;
    e.preventDefault();
    setFocusIndex(to);
    buttons.current[to]?.focus();
  };

  return (
    <div className={p} data-shape={shape} data-selected={current ? "" : undefined} onClick={onTap} style={{ aspectRatio: `${W} / ${H}` }}>
      <svg className={`${p}-art`} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
          {nodes.map((n, i) => (
            <linearGradient key={n.id} id={`${p}-${uid}-${i}`} gradientUnits="userSpaceOnUse" x1={cx} y1={cy} x2={n.x} y2={n.y}>
              <stop className={`${p}-stop-a`} offset="0" />
              <stop className={`${p}-stop-b`} offset="0.22" />
              <stop className={`${p}-stop-c`} offset="0.6" />
              <stop className={`${p}-stop-d`} offset="1" />
            </linearGradient>
          ))}
        </defs>
        <path className={`${p}-core`} d={core(cx, cy)} />
        {nodes.map((n, i) => (
          <g key={n.id} className={`${p}-petal`} data-active={selected === n.id || undefined}>
            <path className={`${p}-line`} d={n.d} />
            <path
              ref={(el) => { strokes.current[i] = el; }}
              className={`${p}-aurora`}
              d={n.d}
              pathLength={1}
              stroke={`url(#${p}-${uid}-${i})`}
            />
          </g>
        ))}
      </svg>
      <div className={`${p}-nodes`} role="group" aria-label="Connections">
        {nodes.map((n, i) => (
          <button
            key={n.id}
            ref={(el) => { buttons.current[i] = el; }}
            type="button"
            className={`${p}-node`}
            data-below={n.below || undefined}
            data-active={selected === n.id || undefined}
            style={{ left: `${(n.x / W) * 100}%`, top: `${(n.y / H) * 100}%` }}
            tabIndex={i === focusIndex ? 0 : -1}
            aria-pressed={selected === n.id}
            aria-label={`${n.label}, ${compact(n.rate)} ${unit}`}
            onFocus={() => setFocusIndex(i)}
            onClick={() => select(selected === n.id ? null : n.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <span className={`${p}-dot`} aria-hidden="true" />
            <span className={`${p}-label`} aria-hidden="true">
              <span className={`${p}-name`}>{n.label}</span>
              <span ref={(el) => { values.current[i] = el; }} className={`${p}-value`}>{compact(n.rate)} {unit}</span>
            </span>
          </button>
        ))}
      </div>
      <div className={`${p}-sr`} aria-live="polite">{current ? `${current.label}, ${compact(current.rate)} ${unit}` : ""}</div>
    </div>
  );
}

export default SingleStrokeHub;
