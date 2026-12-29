// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./HugCarousel.css";
import "../../tokens.css";

export interface HugItem {
  title: string;
  value?: string;
  unit?: string;
}

export interface HugCarouselProps {
  /** Cards to show. Defaults to eight sample plans. */
  items?: HugItem[];
  /** How many of the cards to show, 2 to 8. */
  count?: number;
  /** Controlled active card. */
  index?: number;
  defaultIndex?: number;
  onChange?: (index: number) => void;
  size?: "regular" | "hero";
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
}

const s = {
  root: "maito-hug-carousel",
  stage: "maito-hug-carousel-stage",
  pos: "maito-hug-carousel-pos",
  card: "maito-hug-carousel-card",
  title: "maito-hug-carousel-title",
  value: "maito-hug-carousel-value",
  unit: "maito-hug-carousel-unit",
  glow: "maito-hug-carousel-glow",
  sr: "maito-hug-carousel-sr",
};

export const PLANS: HugItem[] = [
  { title: "Starter", value: "$0", unit: "/mo" },
  { title: "Solo", value: "$9", unit: "/mo" },
  { title: "Team", value: "$24", unit: "/mo" },
  { title: "Studio", value: "$59", unit: "/mo" },
  { title: "Campus", value: "$120", unit: "/mo" },
  { title: "Enterprise", value: "Custom" },
  { title: "Nonprofit", value: "$4", unit: "/mo" },
  { title: "Archive", value: "$2", unit: "/mo" },
];

/* slot shape by depth 0..3: x in card widths, y in px, lean in deg, scale */
const SLOT_X = [0, 0.78, 1.42, 1.9];
const SLOT_Y = [0, 10, 18, 22];
const SLOT_R = [0, 4, 6, 7];
const SLOT_S = [1, 0.88, 0.76, 0.7];
const STIFF = 180;
const DAMP = 22;

const mod = (v: number, n: number) => ((v % n) + n) % n;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const mix = (arr: number[], a: number) => {
  const lo = Math.min(Math.floor(a), arr.length - 1);
  const hi = Math.min(lo + 1, arr.length - 1);
  return arr[lo] + (arr[hi] - arr[lo]) * (a - lo);
};

/** Signed distance of card i from position p on the ring, plus how close it is to the wrap seam. */
function ring(i: number, p: number, n: number) {
  const hi = Math.floor(n / 2) + 0.5;
  const d = hi - mod(hi - (i - p), n);
  return { d, seam: clamp01(Math.min(hi - d, d - (hi - n)) / 0.5) };
}

/** Styles of one card at ring distance d while the row moves at v cards per second. */
function look(i: number, p: number, v: number, n: number) {
  const { d, seam } = ring(i, p, n);
  const abs = Math.abs(d);
  const a = Math.min(abs, 3);
  const sign = Math.sign(d);
  const part = sign * Math.min(abs, 1) * Math.min(14, Math.abs(v) * 5);
  return {
    transform: `translateX(calc(var(--hc-w) * ${(sign * mix(SLOT_X, a)).toFixed(4)} + ${part.toFixed(2)}px)) translateY(${mix(SLOT_Y, a).toFixed(2)}px) rotate(${(sign * mix(SLOT_R, a)).toFixed(3)}deg) scale(${mix(SLOT_S, a).toFixed(4)})`,
    opacity: (clamp01((2.75 - abs) / 0.5) * seam).toFixed(3),
    zIndex: String(10 - Math.round(abs)),
    on: clamp01(1 - abs * 2).toFixed(3),
    dim: (Math.min(a, 2) * 0.05).toFixed(3),
  };
}

export function HugCarousel({
  items: itemsProp,
  count = 6,
  index,
  defaultIndex = 0,
  onChange,
  size = "regular",
  ariaLabel = "Plans",
  className,
  style,
}: HugCarouselProps) {
  const items = itemsProp ?? PLANS.slice(0, Math.max(2, Math.min(PLANS.length, Math.round(count))));
  const n = items.length;
  const [own, setOwn] = useState(defaultIndex);
  const active = n ? mod(index ?? own, n) : 0;
  const [said, setSaid] = useState("");

  const posRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pos = useRef(active);
  const vel = useRef(0);
  const target = useRef(active);
  const raf = useRef(0);
  const last = useRef(0);
  const prevActive = useRef(active);
  const wantFocus = useRef(false);
  const drag = useRef<{ id: number; x: number; p0: number; t: number; moved: boolean } | null>(null);

  const paint = () => {
    posRefs.current.forEach((el, i) => {
      if (!el || i >= n) return;
      const l = look(i, pos.current, vel.current, n);
      el.style.transform = l.transform;
      el.style.opacity = l.opacity;
      el.style.zIndex = l.zIndex;
      el.style.setProperty("--hc-on", l.on);
      el.style.setProperty("--hc-dim", l.dim);
    });
  };

  const rest = () => {
    raf.current = 0;
    vel.current = 0;
    const turns = Math.floor(target.current / n) * n;
    target.current -= turns;
    pos.current = target.current;
    paint();
  };

  const tick = (now: number) => {
    let dt = Math.min(0.032, (now - last.current) / 1000);
    last.current = now;
    while (dt > 0) {
      const h = Math.min(dt, 0.008);
      vel.current += (STIFF * (target.current - pos.current) - DAMP * vel.current) * h;
      pos.current += vel.current * h;
      dt -= h;
    }
    if (Math.abs(vel.current) < 0.02 && Math.abs(target.current - pos.current) < 0.002) return rest();
    paint();
    raf.current = requestAnimationFrame(tick);
  };

  const start = () => {
    if (!n || raf.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return rest();
    last.current = performance.now();
    raf.current = requestAnimationFrame(tick);
  };

  /** Move to an unwrapped slot. kick adds the small counter-move before the travel. */
  const go = (dest: number, kick = false, focus = false) => {
    if (!n) return;
    const next = mod(dest, n);
    if (kick && dest !== target.current) vel.current -= Math.sign(dest - target.current) * 2.2;
    wantFocus.current = focus;
    if (index == null) {
      target.current = dest;
      setOwn(next);
    }
    if (next !== active) onChange?.(next);
    start();
  };

  useLayoutEffect(() => {
    if (n && mod(target.current, n) !== active) {
      target.current += ring(active, target.current, n).d;
      target.current = Math.round(target.current);
      start();
    }
    paint();
  });

  useEffect(() => {
    if (prevActive.current === active) return;
    prevActive.current = active;
    const it = items[active];
    if (it) setSaid(`${active + 1} of ${n}: ${it.title}${it.value ? `, ${it.value}${it.unit ?? ""}` : ""}`);
    if (wantFocus.current) posRefs.current[active]?.focus();
    wantFocus.current = false;
  }, [active, items, n]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const step = () => (posRefs.current[0]?.offsetWidth ?? 220) * SLOT_X[1];

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || n < 2) return;
    drag.current = { id: e.pointerId, x: e.clientX, p0: pos.current, t: performance.now(), moved: false };
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const dg = drag.current;
    if (!dg || dg.id !== e.pointerId) return;
    const now = performance.now();
    if (!dg.moved) {
      if (Math.abs(e.clientX - dg.x) < 6) return;
      dg.moved = true;
      dg.x = e.clientX;
      dg.p0 = pos.current;
      dg.t = now;
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    const p = dg.p0 - (e.clientX - dg.x) / step();
    const v = ((p - pos.current) / Math.max(1, now - dg.t)) * 1000;
    vel.current = Math.max(-12, Math.min(12, vel.current * 0.4 + v * 0.6));
    pos.current = p;
    dg.t = now;
    paint();
  };

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const dg = drag.current;
    if (!dg || dg.id !== e.pointerId) return;
    drag.current = null;
    if (dg.moved) {
      if (performance.now() - dg.t > 80) vel.current = 0;
      const near = Math.round(pos.current);
      go(Math.max(near - 3, Math.min(near + 3, Math.round(pos.current + vel.current * 0.16))));
      return;
    }
    if (e.type === "pointercancel") return; /* the page took the swipe to scroll */
    const hit = (e.target as HTMLElement).closest<HTMLElement>("[data-slot]");
    if (hit) go(target.current + Math.round(ring(Number(hit.dataset.slot), target.current, n).d), true);
  };

  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    const t = target.current;
    const map: Record<string, number> = { ArrowRight: t + 1, ArrowLeft: t - 1, Home: t - mod(t, n), End: t - mod(t, n) + n - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    go(map[e.key], true, true);
  };

  return (
    <section
      className={[s.root, className].filter(Boolean).join(" ")}
      style={style}
      data-size={size}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onKeyDown={onKey}
    >
      <div className={s.stage} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        {items.map((it, i) => {
          const l = look(i, pos.current, 0, n);
          const isActive = i === active;
          return (
            <div
              key={i}
              ref={(el) => { posRefs.current[i] = el; }}
              className={s.pos}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
              aria-hidden={isActive ? undefined : true}
              tabIndex={isActive ? 0 : -1}
              data-slot={i}
              style={{ transform: l.transform, opacity: l.opacity, zIndex: l.zIndex, "--hc-on": l.on, "--hc-dim": l.dim } as CSSProperties}
            >
              <div className={s.card}>
                <p className={s.title}>{it.title}</p>
                {it.value && (
                  <p className={s.value}>
                    {it.value}
                    {it.unit && <span className={s.unit}>{it.unit}</span>}
                  </p>
                )}
                <span className={s.glow} aria-hidden="true" />
              </div>
            </div>
          );
        })}
      </div>
      <div className={s.sr} aria-live="polite">{said}</div>
    </section>
  );
}

export default HugCarousel;
