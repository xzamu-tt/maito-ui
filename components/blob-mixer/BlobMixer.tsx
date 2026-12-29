// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useReducer, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./BlobMixer.css";
import "../../tokens.css";

export type BlobMixerItem = {
  name: string;
  /** Relative share; shares are normalized to add up to 100%. */
  share: number;
};

export type BlobMixerProps = {
  items?: BlobMixerItem[];
  /** How many of the items to show (2 to 4). */
  count?: number;
  /** Show shares as percent or as an amount of the total. */
  unit?: "percent" | "amount";
  /** Total budget used by the amount unit. */
  total?: number;
  currency?: string;
  /** Called with the rounded percent of each item after a change. */
  onChange?: (split: { name: string; percent: number }[]) => void;
  ariaLabel?: string;
  className?: string;
};

export const DEFAULT_BLOB_ITEMS: BlobMixerItem[] = [
  { name: "Ads", share: 34 },
  { name: "Events", share: 28 },
  { name: "Tools", share: 22 },
  { name: "Travel", share: 16 },
];

const W = 400, H = 320, CX = W / 2, CY = H / 2, AREA = W * H * 0.34, GAP = 6, PAD = 4;
const MIN = 0.05, MAX = 0.7;
const ANGLES = [-2.4, -0.5, 1.2, 2.6];
/* share spring (underdamped: overshoot then rest), press spring, packing forces */
const KA = 170, CA = 15, KP = 520, CP = 26, KC_X = 16, KC_Y = 30, KO = 420, KW = 300, CV = 13;

type Blob = { name: string; x: number; y: number; vx: number; vy: number; s: number; a: number; va: number; p: number; vp: number; held: boolean };
type Model = { blobs: Blob[]; key: string };
type Drag = { touch?: boolean; x0?: number; moved?: boolean; i: number; id: number; ax: number; ay: number; d0: number; r0: number; base: number[]; prevA: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const radius = (share: number) => Math.sqrt((Math.max(share, 0) * AREA) / Math.PI);
const shareOf = (r: number) => (Math.PI * r * r) / AREA;
const commas = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/* Give blob i the share `si`; the others split the rest in proportion to `base`, none below MIN. */
function spread(base: number[], i: number, si: number): number[] {
  const out = base.slice();
  out[i] = si;
  const free = base.map((_, j) => j !== i);
  let rest = 1 - si;
  for (let pass = 0; pass < base.length; pass++) {
    let sum = 0;
    free.forEach((f, j) => { if (f) sum += base[j]; });
    let again = false;
    free.forEach((f, j) => {
      if (!f) return;
      const v = sum > 0 ? (base[j] / sum) * rest : rest;
      if (v < MIN) { out[j] = MIN; free[j] = false; rest -= MIN; again = true; } else out[j] = v;
    });
    if (!again) break;
  }
  return out;
}

/* Whole percents that always add up to 100 (largest remainder). */
function split(shares: number[]): number[] {
  const raw = shares.map(v => v * 100);
  const out = raw.map(Math.floor);
  let left = 100 - out.reduce((a, b) => a + b, 0);
  const order = raw.map((v, j) => [v - Math.floor(v), j]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let k = 0; left > 0 && k < order.length; k++, left--) out[order[k][1]]++;
  return out;
}

function step(blobs: Blob[], dt: number) {
  for (const b of blobs) {
    if (!b.held) {
      b.va += (-KA * (b.a - b.s) - CA * b.va) * dt;
      b.a = Math.max(0.002, b.a + b.va * dt);
    }
    b.vp += (-KP * (b.p - (b.held ? 0.97 : 1)) - CP * b.vp) * dt;
    b.p += b.vp * dt;
  }
  const r = blobs.map(b => radius(b.a));
  const fx = blobs.map(() => 0), fy = blobs.map(() => 0);
  blobs.forEach((b, i) => {
    if (!b.held) { fx[i] -= KC_X * (b.x - CX); fy[i] -= KC_Y * (b.y - CY); }
    const l = PAD - (b.x - r[i]), rt = b.x + r[i] - (W - PAD), t = PAD - (b.y - r[i]), bt = b.y + r[i] - (H - PAD);
    if (l > 0) fx[i] += KW * l;
    if (rt > 0) fx[i] -= KW * rt;
    if (t > 0) fy[i] += KW * t;
    if (bt > 0) fy[i] -= KW * bt;
    for (let j = i + 1; j < blobs.length; j++) {
      const c = blobs[j];
      let dx = c.x - b.x, dy = c.y - b.y;
      let d = Math.hypot(dx, dy);
      if (d < 0.01) { dx = Math.cos(ANGLES[j % 4]); dy = Math.sin(ANGLES[j % 4]); d = 1; }
      const over = r[i] + r[j] + GAP - d;
      if (over <= 0) continue;
      const f = KO * over;
      if (!b.held) { fx[i] -= (f * dx) / d; fy[i] -= (f * dy) / d; }
      if (!c.held) { fx[j] += (f * dx) / d; fy[j] += (f * dy) / d; }
    }
  });
  blobs.forEach((b, i) => {
    b.vx += (fx[i] - CV * b.vx) * dt;
    b.vy += (fy[i] - CV * b.vy) * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
  });
}

const quiet = (blobs: Blob[]) =>
  blobs.every(b => Math.abs(b.a - b.s) < 0.0004 && Math.abs(b.va) < 0.002 && Math.hypot(b.vx, b.vy) < 0.6 && Math.abs(b.p - (b.held ? 0.97 : 1)) < 0.002 && Math.abs(b.vp) < 0.01);

function rest(blobs: Blob[]) {
  for (const b of blobs) { b.a = b.s; b.va = 0; b.p = 1; b.vp = 0; }
  for (let k = 0; k < 900; k++) step(blobs, 1 / 120);
  for (const b of blobs) { b.vx = 0; b.vy = 0; b.a = b.s; b.va = 0; }
}

function build(items: BlobMixerItem[], count: number, prev: Blob[]): Blob[] {
  const list = items.slice(0, clamp(Math.round(count), 2, 4));
  const sum = list.reduce((a, it) => a + Math.max(it.share, 0), 0) || 1;
  let shares = list.map(it => Math.max(it.share, 0) / sum);
  shares.forEach((v, i) => { if (v < MIN || v > MAX) shares = spread(shares, i, clamp(v, MIN, MAX)); });
  return list.map((it, i) => {
    const old = prev[i];
    return {
      name: it.name,
      x: old ? old.x : CX + Math.cos(ANGLES[i % 4]) * 60,
      y: old ? old.y : CY + Math.sin(ANGLES[i % 4]) * 60,
      vx: 0, vy: 0, s: shares[i], a: old ? old.a : 0.002, va: old ? old.va : 0, p: 1, vp: 0, held: false,
    };
  });
}

export function BlobMixer({
  items = DEFAULT_BLOB_ITEMS,
  count = 4,
  unit = "percent",
  total = 12000,
  currency = "$",
  onChange,
  ariaLabel = "Budget split",
  className,
}: BlobMixerProps) {
  const uid = useId().replace(/:/g, "");
  const [, repaint] = useReducer((x: number) => x + 1, 0);
  const [live, setLive] = useState("");
  const [picked, setPicked] = useState(0);
  const key = `${count}|${items.map(it => `${it.name}:${it.share}`).join(",")}`;
  const model = useRef<Model | null>(null);
  if (!model.current) {
    const blobs = build(items, count, []);
    rest(blobs);
    model.current = { blobs, key };
  } else if (model.current.key !== key) {
    model.current = { blobs: build(items, count, model.current.blobs), key };
  }
  const M = model.current;

  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<Drag | null>(null);
  const raf = useRef(0);
  const last = useRef(0);
  const reduce = useRef(false);
  const sig = useRef(split(M.blobs.map(b => b.s)).join());
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const format = (pct: number) => (unit === "amount" ? `${currency}${commas(Math.round((total * pct) / 100))}` : `${pct}%`);
  const formatRef = useRef(format);
  formatRef.current = format;

  const emit = (announce: number) => {
    const blobs = model.current!.blobs;
    const pcts = split(blobs.map(b => b.s));
    const next = pcts.join();
    if (next !== sig.current) {
      sig.current = next;
      onChangeRef.current?.(blobs.map((b, i) => ({ name: b.name, percent: pcts[i] })));
    }
    if (announce >= 0 && blobs[announce]) setLive(`${blobs[announce].name} ${formatRef.current(pcts[announce])}`);
  };

  const kick = () => {
    const blobs = model.current!.blobs;
    if (reduce.current) {
      rest(blobs);
      repaint();
      return;
    }
    if (raf.current) return;
    last.current = 0;
    const tick = (now: number) => {
      const b = model.current!.blobs;
      const dt = last.current ? Math.min((now - last.current) / 1000, 1 / 30) : 1 / 60;
      last.current = now;
      const d = drag.current;
      if (d && b[d.i]) {
        b[d.i].va = b[d.i].va * 0.6 + ((b[d.i].a - d.prevA) / dt) * 0.4;
        d.prevA = b[d.i].a;
      }
      step(b, dt / 2);
      step(b, dt / 2);
      if (quiet(b)) {
        for (const x of b) { if (!x.held) { x.a = x.s; x.va = 0; } x.vx = 0; x.vy = 0; }
        raf.current = 0;
      } else raf.current = requestAnimationFrame(tick);
      repaint();
    };
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { reduce.current = mq.matches; };
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, []);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    drag.current = null;
    sig.current = split(model.current!.blobs.map(b => b.s)).join();
    kick();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const point = (e: PointerEvent) => {
    const box = svgRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - box.left) / box.width) * W, y: ((e.clientY - box.top) / box.height) * H };
  };

  const sel = Math.min(picked, M.blobs.length - 1);
  const nudge = (by: number) => {
    const next = spread(M.blobs.map(b => b.s), sel, clamp((split(M.blobs.map(b => b.s))[sel] + by) / 100, MIN, MAX));
    M.blobs.forEach((x, j) => { x.s = next[j]; });
    emit(sel);
    kick();
    repaint();
  };

  /* a finger picks a blob with a tap and sizes it by sliding sideways anywhere, so it never hides it */
  const touchDown = (e: PointerEvent<SVGSVGElement>) => {
    if (e.pointerType !== "touch" || drag.current) return;
    const hit = (e.target as Element).closest("[data-i]");
    const i = hit ? Number(hit.getAttribute("data-i")) : sel;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { touch: true, x0: e.clientX, moved: false, i, id: e.pointerId, ax: 0, ay: 0, d0: 0, r0: 0, base: M.blobs.map(x => x.s), prevA: M.blobs[i].a };
    setPicked(i);
  };
  const touchMove = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d?.touch || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x0!;
    if (!d.moved && Math.abs(dx) < 8) return;
    d.moved = true;
    M.blobs[d.i].held = true;
    const next = spread(d.base, d.i, clamp(d.base[d.i] + dx / 400, MIN, MAX));
    M.blobs.forEach((x, j) => { x.s = next[j]; });
    M.blobs[d.i].a = next[d.i];
    emit(-1);
    kick();
    repaint();
  };
  const touchEnd = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d?.touch || d.id !== e.pointerId) return;
    release(e.type === "pointercancel");
  };

  const down = (i: number) => (e: PointerEvent<SVGGElement>) => {
    if (e.pointerType === "touch" || e.button !== 0 || drag.current) return;
    const b = M.blobs[i], pt = point(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    b.held = true;
    drag.current = { i, id: e.pointerId, ax: b.x, ay: b.y, d0: Math.hypot(pt.x - b.x, pt.y - b.y), r0: radius(b.a), base: M.blobs.map(x => x.s), prevA: b.a };
    kick();
    repaint();
  };

  const move = (e: PointerEvent<SVGGElement>) => {
    const d = drag.current;
    if (!d || d.touch || d.id !== e.pointerId) return;
    const pt = point(e), b = M.blobs[d.i];
    const lo = radius(MIN), hi = radius(MAX);
    const raw = d.r0 + Math.hypot(pt.x - d.ax, pt.y - d.ay) - d.d0;
    /* the edge follows the pointer 1:1, then rubber-bands past the limits */
    const shown = raw > hi ? hi + (raw - hi) * 0.3 : raw < lo ? Math.max(lo * 0.6, lo + (raw - lo) * 0.3) : raw;
    const next = spread(d.base, d.i, clamp(shareOf(raw > 0 ? raw : 0), MIN, MAX));
    M.blobs.forEach((x, j) => { x.s = next[j]; });
    b.a = reduce.current ? b.s : shareOf(shown);
    emit(-1);
    kick();
  };

  const up = (cancel: boolean) => (e: PointerEvent<SVGGElement>) => {
    const d = drag.current;
    if (!d || d.touch || d.id !== e.pointerId) return;
    release(cancel);
  };

  const release = (cancel: boolean) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    M.blobs[d.i].held = false;
    if (cancel) M.blobs.forEach((x, j) => { x.s = d.base[j]; });
    emit(d.i);
    kick();
    repaint();
  };

  const keys = (i: number) => (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Escape") { if (drag.current) { e.preventDefault(); release(true); } return; }
    const pcts = split(M.blobs.map(b => b.s));
    const big = e.shiftKey ? 10 : 1;
    let to = pcts[i];
    if (e.key === "ArrowRight" || e.key === "ArrowUp") to += big;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") to -= big;
    else if (e.key === "PageUp") to += 10;
    else if (e.key === "PageDown") to -= 10;
    else if (e.key === "Home") to = MIN * 100;
    else if (e.key === "End") to = MAX * 100;
    else return;
    e.preventDefault();
    if (drag.current) return;
    const next = spread(M.blobs.map(b => b.s), i, clamp(to / 100, MIN, MAX));
    M.blobs.forEach((x, j) => { x.s = next[j]; });
    emit(i);
    kick();
    repaint();
  };

  const pcts = split(M.blobs.map(b => b.s));

  return (
    <div className={`maito-blob-mixer-root${className ? ` ${className}` : ""}`} role="group" aria-label={ariaLabel}>
      <svg ref={svgRef} className="maito-blob-mixer-svg" viewBox={`0 0 ${W} ${H}`} onPointerDown={touchDown} onPointerMove={touchMove} onPointerUp={touchEnd} onPointerCancel={touchEnd}>
        <defs>
          <linearGradient id={`${uid}-aurora`} x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0" className="maito-blob-mixer-stop-a" />
            <stop offset="0.42" className="maito-blob-mixer-stop-b" />
            <stop offset="0.8" className="maito-blob-mixer-stop-c" />
            <stop offset="1" className="maito-blob-mixer-stop-d" />
          </linearGradient>
        </defs>
        {M.blobs.map((b, i) => {
          const r = radius(b.a) * b.p;
          const shown = Math.max(0, pcts[i] + Math.round((b.a - b.s) * 100));
          const fs = clamp(r * (unit === "amount" ? 0.34 : 0.42), 12, 30);
          const nameOp = clamp((r - 30) / 8, 0, 1);
          return (
            <g
              key={i}
              className="maito-blob-mixer-blob"
              transform={`translate(${b.x.toFixed(2)} ${b.y.toFixed(2)})`}
              data-i={i}
              data-picked={i === sel ? "" : undefined}
              role="slider"
              tabIndex={0}
              aria-label={b.name}
              aria-valuemin={MIN * 100}
              aria-valuemax={MAX * 100}
              aria-valuenow={pcts[i]}
              aria-valuetext={format(pcts[i])}
              data-held={b.held ? "" : undefined}
              onPointerDown={down(i)}
              onPointerMove={move}
              onPointerUp={up(false)}
              onPointerCancel={up(true)}
              onKeyDown={keys(i)}
            >
              <g className="maito-blob-mixer-body">
                <circle className="maito-blob-mixer-fill" r={r.toFixed(2)} />
                <circle className="maito-blob-mixer-aurora" r={r.toFixed(2)} fill={`url(#${uid}-aurora)`} />
                <circle className="maito-blob-mixer-ring" r={(r + 4).toFixed(2)} />
                <text className="maito-blob-mixer-name" y={(-fs * 0.62).toFixed(2)} fontSize={Math.max(14, fs * 0.42).toFixed(2)} opacity={nameOp.toFixed(2)}>
                  {b.name}
                </text>
                <text className="maito-blob-mixer-value" y={(nameOp * fs * 0.3).toFixed(2)} fontSize={fs.toFixed(2)}>
                  {format(shown)}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
      <div className="maito-blob-mixer-step">
        <button type="button" aria-label="Less" onClick={() => nudge(-5)}>−</button>
        <span aria-hidden="true">{M.blobs[sel].name} <b>{format(pcts[sel])}</b></span>
        <button type="button" aria-label="More" onClick={() => nudge(5)}>+</button>
      </div>
      <span className="maito-blob-mixer-live" aria-live="polite">{live}</span>
    </div>
  );
}

