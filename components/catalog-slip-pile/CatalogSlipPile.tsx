// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./CatalogSlipPile.css";
import "../../tokens.css";

export type CatalogSlipPileProps = {
  tags?: string[];
  /** The one slip that stays tilted */
  featured?: string;
  onFeaturedChange?: (tag: string) => void;
  className?: string;
};

export const DEFAULT_TAGS = ["Design", "Typography", "Paper", "2026", "Print", "Grid", "Archive", "Editorial", "Books", "Identity"];
const PERIOD = 96;
const COLUMN = 66;
const TILT = -7.7;
const GRAVITY = 0.0022;
const BOUNCE = 0.06;
const POINTER_RADIUS = 20;
const PUSH_SPEED = 0.25;
const SWEEP_SPEED = 1.2;
const MAX_ANGLE = 40;
const STAGGER_MS = 45;
const SETTLE_STAGGER_MS = 30;
const REST_MS = 500;
const STIFF = 0.00035;
const DAMP = 0.028;
const DAMP_FEATURED = 0.017;
const KICK = 0.05;

type Body = { el: HTMLElement; x: number; y: number; vx: number; vy: number; a: number; va: number; tx: number; ty: number; ta: number; w: number; h: number; wake: number; rest: boolean };

const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

function gridLines(width: number) {
  const lines: number[] = [];
  for (let k = 0; k * PERIOD < width; k++) lines.push(k * PERIOD, k * PERIOD + COLUMN);
  return lines;
}

function extents(w: number, h: number, deg: number) {
  const r = (Math.abs(deg) * Math.PI) / 180;
  return { w: w * Math.cos(r) + h * Math.sin(r), h: w * Math.sin(r) + h * Math.cos(r) };
}

class Pile {
  bodies = new Map<string, Body>();
  featured = "";
  W = 0;
  H = 0;
  frame = 0;
  last = 0;
  still = 0;
  timer = 0;
  settled = false;
  reduced = false;
  px = NaN;
  py = NaN;
  pt = 0;

  resize(w: number, h: number) {
    if (w === this.W && h === this.H) return;
    this.W = w;
    this.H = h;
    for (const b of this.bodies.values()) b.x = clamp(b.x, 0, Math.max(0, w - b.w));
    if (this.bodies.size) this.settled || this.reduced ? this.settle() : this.wake();
  }

  sync(tags: string[], els: Map<string, HTMLElement>, featured: string) {
    for (const key of [...this.bodies.keys()]) if (!tags.includes(key)) this.bodies.delete(key);
    const first = this.bodies.size === 0;
    const lines = gridLines(this.W);
    const now = performance.now();
    let cursor = 0;
    let fresh = 0;
    for (const tag of tags) {
      const el = els.get(tag);
      if (!el) continue;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const known = this.bodies.get(tag);
      if (known) {
        Object.assign(known, { el, w, h });
        continue;
      }
      let x = rand(0, Math.max(0, this.W - w));
      if (first) {
        x = lines.find((l) => l >= cursor && l + w <= this.W) ?? 0;
        cursor = x + w + 8;
        x = clamp(x + (this.reduced ? 0 : rand(-16, 16)), 0, Math.max(0, this.W - w));
      }
      this.bodies.set(tag, { el, x, y: -h - 8, vx: 0, vy: 0, a: rand(-25, 25), va: rand(-0.05, 0.05), tx: x, ty: 0, ta: 0, w, h, wake: now + fresh++ * STAGGER_MS, rest: false });
      el.style.opacity = "1";
    }
    const changed = featured !== this.featured;
    this.featured = featured;
    if (this.reduced || (!fresh && (this.settled || changed))) {
      this.settle();
      // Anticipation: the newly featured slip first rocks against its tilt.
      const b = this.bodies.get(featured);
      if (changed && b && !this.reduced) b.va += KICK;
    } else this.wake();
  }

  wake() {
    if (this.reduced) return;
    clearTimeout(this.timer);
    this.settled = false;
    this.still = 0;
    this.start();
  }

  start() {
    if (!this.frame) {
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  tick = (t: number) => {
    const dt = Math.min(32, Math.max(1, t - this.last));
    this.last = t;
    if (this.settled) {
      this.spring(dt / 2, t);
      const busy = this.spring(dt / 2, t);
      this.paint();
      if (busy) this.frame = requestAnimationFrame(this.tick);
      else {
        this.frame = 0;
        for (const b of this.bodies.values()) Object.assign(b, { x: b.tx, y: b.ty, a: b.ta, vx: 0, vy: 0, va: 0 });
        this.paint();
      }
      return;
    }
    this.step(dt / 2, t);
    this.step(dt / 2, t);
    this.paint();
    let moving = false;
    for (const b of this.bodies.values()) if (t < b.wake || Math.abs(b.vx) + Math.abs(b.vy) > 0.02 || Math.abs(b.va) > 0.01) moving = true;
    this.still = moving ? 0 : this.still + dt;
    if (this.still > 120) {
      this.frame = 0;
      this.timer = window.setTimeout(() => this.settle(), REST_MS);
      return;
    }
    this.frame = requestAnimationFrame(this.tick);
  };

  spring(dt: number, now: number) {
    let busy = false;
    for (const [tag, b] of this.bodies) {
      if (now < b.wake) {
        busy = true;
        continue;
      }
      b.vx += (-STIFF * (b.x - b.tx) - DAMP * b.vx) * dt;
      b.vy += (-STIFF * (b.y - b.ty) - DAMP * b.vy) * dt;
      b.va += (-STIFF * (b.a - b.ta) - (tag === this.featured ? DAMP_FEATURED : DAMP) * b.va) * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.a += b.va * dt;
      if (Math.abs(b.x - b.tx) + Math.abs(b.y - b.ty) > 0.3 || Math.abs(b.a - b.ta) > 0.05 || Math.abs(b.vx) + Math.abs(b.vy) > 0.004 || Math.abs(b.va) > 0.002) busy = true;
    }
    return busy;
  }

  step(dt: number, now: number) {
    const live = [...this.bodies.values()].filter((b) => now >= b.wake);
    for (const b of live) {
      b.rest = false;
      b.vy += GRAVITY * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.a = clamp(b.a + b.va * dt, -MAX_ANGLE, MAX_ANGLE);
      b.va *= Math.pow(0.996, dt);
      if (b.y + b.h > this.H) this.land(b, this.H - b.h, 0);
      if (b.x < 0 || b.x + b.w > this.W) {
        b.x = clamp(b.x, 0, Math.max(0, this.W - b.w));
        b.vx *= -0.3;
      }
    }
    live.sort((p, q) => q.y + q.h - (p.y + p.h));
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < live.length; i++) {
        for (let j = i + 1; j < live.length; j++) this.collide(live[i], live[j]);
      }
    }
  }

  land(b: Body, y: number, floorVy: number) {
    b.y = y;
    if (b.vy > floorVy) b.vy = floorVy - (b.vy - floorVy) * BOUNCE;
    if (Math.abs(b.vy - floorVy) < 0.03) b.vy = floorVy;
    b.vx *= 0.85;
    b.va *= 0.8;
    b.a *= 0.995;
    b.rest = true;
  }

  collide(p: Body, q: Body) {
    const ox = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x);
    const oy = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y);
    if (ox <= 0 || oy <= 0) return;
    if (oy < ox) {
      const [upper, lower] = p.y + p.h / 2 < q.y + q.h / 2 ? [p, q] : [q, p];
      if (lower.rest) this.land(upper, upper.y - oy, lower.vy);
      else {
        upper.y -= oy / 2;
        lower.y += oy / 2;
        upper.vy = lower.vy = (upper.vy + lower.vy) / 2;
      }
    } else {
      const dir = p.x + p.w / 2 < q.x + q.w / 2 ? -1 : 1;
      p.x += (dir * ox) / 2;
      q.x -= (dir * ox) / 2;
      const v = (p.vx + q.vx) / 2;
      p.vx = q.vx = v;
    }
  }

  paint() {
    for (const b of this.bodies.values()) b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) rotate(${b.a}deg)`;
  }

  settle() {
    clearTimeout(this.timer);
    const now = performance.now();
    let n = 0;
    const lines = gridLines(this.W);
    const placed: { l: number; r: number; top: number }[] = [];
    const order = [...this.bodies.entries()].sort(([, p], [, q]) => q.y + q.h - (p.y + p.h));
    for (const [tag, b] of order) {
      const angle = tag === this.featured ? TILT : 0;
      const box = extents(b.w, b.h, angle);
      const fits = lines.filter((l) => l + b.w <= this.W).sort((p, q) => Math.abs(p - b.x) - Math.abs(q - b.x));
      const spot = (x: number) => {
        const l = x + b.w / 2 - box.w / 2;
        const r = l + box.w;
        let floor = this.H;
        for (const s of placed) if (l < s.r - 0.5 && r > s.l + 0.5) floor = Math.min(floor, s.top);
        return { x, l, r, floor };
      };
      const spots = (fits.length ? fits : [0]).map(spot);
      const { x, l, r, floor } = spots.find((s) => s.floor - box.h >= 0) ?? spots.reduce((p, q) => (q.floor > p.floor ? q : p));
      const ty = floor - box.h / 2 - b.h / 2;
      placed.push({ l, r, top: floor - box.h });
      if (this.reduced) Object.assign(b, { x, y: ty, a: angle, vx: 0, vy: 0, va: 0 });
      const moves = Math.abs(b.x - x) + Math.abs(b.y - ty) > 0.5 || Math.abs(b.a - angle) > 0.1;
      // Stagger only when the pile comes to rest, not when a settle is retargeted.
      Object.assign(b, { tx: x, ty, ta: angle, rest: false, wake: this.settled || !moves ? Math.min(b.wake, now) : now + n++ * SETTLE_STAGGER_MS });
    }
    this.settled = true;
    if (this.reduced) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.paint();
    } else this.start();
  }

  pointer(x: number, y: number, t: number) {
    const dt = t - this.pt;
    const dx = x - this.px;
    const dy = y - this.py;
    const speed = dt > 0 ? Math.hypot(dx, dy) / dt : 0;
    this.px = x;
    this.py = y;
    this.pt = t;
    if (this.reduced || !(speed > PUSH_SPEED)) return;
    const len = Math.hypot(dx, dy) || 1;
    let hit = false;
    for (const b of this.bodies.values()) {
      const nx0 = clamp(x, b.x, b.x + b.w) - x;
      const ny0 = clamp(y, b.y, b.y + b.h) - y;
      const d = Math.hypot(nx0, ny0);
      if (d > POINTER_RADIUS) continue;
      hit = true;
      const cxv = b.x + b.w / 2 - x;
      const cyv = b.y + b.h / 2 - y;
      const n = d > 0 ? [nx0 / d, ny0 / d] : [cxv / (Math.hypot(cxv, cyv) || 1), cyv / (Math.hypot(cxv, cyv) || 1)];
      if (speed > SWEEP_SPEED) {
        const k = Math.min(speed, 3) * 0.5;
        b.vx += (n[0] + dx / len) * k;
        b.vy += (n[1] + dy / len) * k - 0.3;
        b.va += rand(-0.5, 0.5);
      } else {
        b.x += n[0] * (POINTER_RADIUS - d) * 0.6;
        b.vx += n[0] * 0.08;
        if (n[1] < 0) b.vy += n[1] * 0.08;
        b.va += n[0] * 0.02;
      }
    }
    if (hit) this.wake();
  }

  leave() {
    this.px = this.py = NaN;
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    clearTimeout(this.timer);
    this.frame = 0;
  }
}

export function CatalogSlipPile({ tags = DEFAULT_TAGS, featured = "Typography", onFeaturedChange, className = "" }: CatalogSlipPileProps) {
  const [own, setOwn] = useState(featured);
  const [seed, setSeed] = useState(featured);
  if (seed !== featured) {
    setSeed(featured);
    setOwn(featured);
  }
  const [said, setSaid] = useState("");
  const table = useRef<HTMLDivElement>(null);
  const items = useRef(new Map<string, HTMLLIElement>());
  const pile = useRef<Pile | null>(null);
  pile.current ??= new Pile();
  const key = tags.join("\u0000");

  useLayoutEffect(() => {
    const p = pile.current!;
    const el = table.current!;
    p.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    p.W = el.clientWidth;
    p.H = el.clientHeight;
    p.sync(tags, items.current, own);
  }, [key, own]);

  useEffect(() => {
    const p = pile.current!;
    const el = table.current!;
    const ro = new ResizeObserver(() => p.resize(el.clientWidth, el.clientHeight));
    ro.observe(el);
    document.fonts?.ready.then(() => p.sync([...p.bodies.keys()], items.current, p.featured));
    return () => {
      ro.disconnect();
      p.destroy();
    };
  }, []);

  const choose = (tag: string) => {
    setOwn(tag);
    onFeaturedChange?.(tag);
    setSaid(`Featured: ${tag}`);
  };

  return (
    <div
      ref={table}
      className={cx("maito-catalog-slip-pile", className)}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        pile.current!.pointer(e.clientX - r.left, e.clientY - r.top, e.timeStamp);
      }}
      onPointerLeave={() => pile.current!.leave()}
    >
      <ul className="maito-catalog-slip-pile-list" role="list" aria-label="Tags">
        {tags.map((tag) => (
          <li
            key={tag}
            ref={(el) => {
              if (el) items.current.set(tag, el);
              else items.current.delete(tag);
            }}
            className={cx("maito-catalog-slip-pile-item", tag === own && "maito-catalog-slip-pile-featured")}
          >
            <button type="button" className="maito-catalog-slip-pile-slip" aria-pressed={tag === own} onClick={() => choose(tag)}>
              {tag}
            </button>
          </li>
        ))}
      </ul>
      <span className="maito-catalog-slip-pile-sr" aria-live="polite">{said}</span>
    </div>
  );
}

export default CatalogSlipPile;
