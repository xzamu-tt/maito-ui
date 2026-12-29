// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useMemo, useRef } from "react";
import "./PaperOverlapFilter.css";
import "../../tokens.css";

const P = "maito-paper-overlap-filter";

export type PaperOverlapFilterProps = {
  /** How many filter discs are on the stage. */
  filters?: "2" | "3";
  /** Threshold of every filter, 1 (strict) to 3 (loose). Looser filters are bigger discs. */
  level?: number;
  /** Show the count on each overlap. */
  showCounts?: boolean;
  ariaLabel?: string;
  /** Names of the three filters, in order. */
  names?: string[];
  className?: string;
};

export const DEFAULT_NAMES = ["VIP", "Recent", "Nearby"];
const PAIRS: [number, number][] = [[0, 1], [0, 2], [1, 2]];
const RADII = [52, 64, 76];
const fmt = (v: number) => Math.round(v).toLocaleString("en-US");

type Counts = { single: number[]; pair: number[]; all: number };

/* Seeded sample records: the same counts on the server and in the browser. */
function tally(l: number): Counts {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const single = [0, 0, 0], pair = [0, 0, 0];
  let all = 0;
  for (let i = 0; i < 2400; i++) {
    const spend = Math.exp(5.2 + rnd() * 3.6), days = rnd() ** 1.6 * 240, km = rnd() ** 1.3 * 90;
    const m = [spend >= [5000, 2500, 1200][l], days <= [30, 60, 90][l], km <= [10, 25, 50][l]];
    m.forEach((on, k) => on && single[k]++);
    PAIRS.forEach(([a, b], k) => m[a] && m[b] && pair[k]++);
    if (m[0] && m[1] && m[2]) all++;
  }
  return { single, pair, all };
}

function homes(n: number, r: number): [number, number][] {
  if (n === 2) return [[-r - 10, 0], [r + 10, 0], [0, r]];
  const d = r * 1.22;
  return [-90, 150, 30].map((a) => [Math.cos((a * Math.PI) / 180) * d, Math.sin((a * Math.PI) / 180) * d + d / 4] as [number, number]);
}

const place = (x: number, y: number) => `translate(calc(${x.toFixed(1)}px - 50%), calc(${y.toFixed(1)}px - 50%))`;
const clamp = (v: number, b: number) => Math.max(-b, Math.min(b, v));
/* Past a limit the disc follows with fading resistance, up to 14px. */
const band = (v: number, b: number) => {
  const over = Math.abs(v) - b;
  return over <= 0 ? v : Math.sign(v) * (b + 14 * (1 - Math.exp(-over / 40)));
};

type Engine = { sync: (n: number, lv: number, show: boolean, counts: Counts) => void; destroy: () => void };

function mount(root: HTMLDivElement, names: { current: string[] }): Engine {
  const all = <T extends Element>(s: string) => Array.from(root.querySelectorAll<T>(`.${P}-${s}`));
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const d = [0, 1, 2].map(() => ({ x: 0, y: 0, vx: 0, vy: 0, tx: null as number | null, ty: 0, c: 26 }));
  const nums = new Map<Element, { cur: number; to: number }>();
  const met = [false, false, false];
  let metAll = false, n = 0, r = 64, base = 64, W = 0, H = 0, show = true, placed = false;
  let counts: Counts = { single: [0, 0, 0], pair: [0, 0, 0], all: 0 };
  let discs: HTMLElement[] = [], tags: HTMLElement[] = [], geos: SVGElement[] = [], pills: HTMLElement[] = [], tagNums: HTMLElement[] = [];
  let live: HTMLElement | null = null;
  let drag = -1, downX = 0, downY = 0, fromX = 0, fromY = 0, moved = false, offX = 0, offY = 0, lastT = 0, raf = 0, last = 0;

  const roll = (el: Element | null | undefined, to: number) => {
    if (!el) return;
    const s = nums.get(el) ?? { cur: Number((el.textContent || "0").replace(/,/g, "")) || 0, to: 0 };
    s.to = to;
    if (reduce()) { s.cur = to; el.textContent = fmt(to); }
    nums.set(el, s);
  };
  const say = (text: string) => { if (live) live.textContent = text; };

  const paint = () => {
    for (let i = 0; i < n; i++) {
      const tf = place(d[i].x, d[i].y);
      if (discs[i]) discs[i].style.transform = tf;
      if (tags[i]) tags[i].style.transform = tf;
    }
    geos.forEach((g) => {
      const p = d[Number(g.dataset.i)];
      g.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
      g.setAttribute("r", r.toFixed(1));
    });
    const cx = (d[0].x + d[1].x + d[2].x) / 3, cy = (d[0].y + d[1].y + d[2].y) / 3;
    let every = n === 3;
    PAIRS.forEach(([a, b], k) => {
      const on = b < n && Math.hypot(d[a].x - d[b].x, d[a].y - d[b].y) < 2 * r - 2;
      if (!on) every = false;
      if (on !== met[k]) {
        met[k] = on;
        roll(pills[k]?.firstElementChild, on ? counts.pair[k] : 0);
        if (on) {
          say(`${names.current[a]} and ${names.current[b]}: ${fmt(counts.pair[k])} match`);
          const other = drag === a ? b : drag === b ? a : -1;
          const face = other >= 0 ? (discs[other]?.firstElementChild as HTMLElement | null) : null;
          if (face && !reduce()) {
            /* the touched disc gives way a little, then comes back */
            const dx = d[other].x - d[drag].x, dy = d[other].y - d[drag].y, len = Math.hypot(dx, dy) || 1;
            face.style.setProperty("--pof-nx", `${((dx / len) * 5).toFixed(1)}px`);
            face.style.setProperty("--pof-ny", `${((dy / len) * 5).toFixed(1)}px`);
            face.classList.remove(`${P}-is-give`);
            void face.offsetWidth;
            face.classList.add(`${P}-is-give`);
          }
        }
      }
    });
    every = every && d.every((p) => Math.hypot(p.x - cx, p.y - cy) < r - 2);
    if (every !== metAll) {
      metAll = every;
      roll(pills[3]?.firstElementChild, every ? counts.all : 0);
      if (every) say(`All three: ${fmt(counts.all)} match`);
    }
    PAIRS.forEach(([a, b], k) => {
      const el = pills[k];
      if (!el) return;
      el.style.transform = place((d[a].x + d[b].x) / 2, (d[a].y + d[b].y) / 2);
      el.classList.toggle(`${P}-is-on`, show && met[k] && !metAll);
    });
    if (pills[3]) {
      pills[3].style.transform = place(cx, cy);
      pills[3].classList.toggle(`${P}-is-on`, show && metAll);
    }
  };

  const limits = () => [Math.max(0, W / 2 - r - 16), Math.max(0, H / 2 - r - 16)];

  const frame = (t: number) => {
    const dt = Math.min(0.032, (t - last) / 1000) || 0.016;
    last = t;
    let busy = false;
    const [bx, by] = limits();
    for (let i = 0; i < n; i++) {
      const p = d[i];
      if (i === drag) continue;
      if (p.tx !== null) {
        p.vx += (170 * (p.tx - p.x) - p.c * p.vx) * dt;
        p.vy += (170 * (p.ty - p.y) - p.c * p.vy) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (Math.hypot(p.tx - p.x, p.ty - p.y) < 0.3 && Math.hypot(p.vx, p.vy) < 6) {
          p.x = p.tx; p.y = p.ty; p.vx = p.vy = 0; p.tx = null;
        } else busy = true;
        continue;
      }
      const ox = p.x - clamp(p.x, bx), oy = p.y - clamp(p.y, by), speed = Math.hypot(p.vx, p.vy);
      if (!ox && !oy && speed < 6) { p.vx = p.vy = 0; continue; }
      if (Math.abs(ox) < 0.4 && Math.abs(oy) < 0.4 && speed < 8) {
        p.x = clamp(p.x, bx); p.y = clamp(p.y, by); p.vx = p.vy = 0;
        continue;
      }
      /* glide with friction; a wall pulls the disc back like a spring */
      p.vx += (ox ? -220 * ox - 30 * p.vx : 0) * dt;
      p.vy += (oy ? -220 * oy - 30 * p.vy : 0) * dt;
      const f = Math.exp(-4 * dt);
      p.vx *= f; p.vy *= f;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      busy = true;
    }
    paint();
    const k = 1 - Math.exp(-dt * 9);
    nums.forEach((s, el) => {
      if (s.cur === s.to) return;
      s.cur += (s.to - s.cur) * k;
      if (Math.abs(s.to - s.cur) < 0.5) s.cur = s.to; else busy = true;
      el.textContent = fmt(s.cur);
    });
    raf = busy ? requestAnimationFrame(frame) : 0;
  };
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  const measure = () => {
    W = root.clientWidth; H = root.clientHeight;
    r = Math.min(base, W / 4.4);
    root.style.setProperty("--pof-d", `${(2 * r).toFixed(1)}px`);
  };
  const send = (i: number, x: number, y: number, c: number) => {
    const [bx, by] = limits(), p = d[i];
    if (reduce()) { p.x = clamp(x, bx); p.y = clamp(y, by); p.vx = p.vy = 0; p.tx = null; paint(); return; }
    p.tx = clamp(x, bx); p.ty = clamp(y, by); p.c = c;
    kick();
  };
  const indexOf = (e: Event) => {
    const el = (e.target as Element).closest?.(`.${P}-disc`) as HTMLElement | null;
    return el ? discs.indexOf(el) : -1;
  };

  const down = (e: PointerEvent) => {
    const i = indexOf(e);
    if (i < 0 || drag >= 0 || e.button > 0) return;
    const box = root.getBoundingClientRect(), p = d[i];
    drag = i;
    downX = e.clientX; downY = e.clientY; fromX = p.x; fromY = p.y; moved = false;
    p.tx = null; p.vx = p.vy = 0;
    offX = e.clientX - box.left - W / 2 - p.x;
    offY = e.clientY - box.top - H / 2 - p.y;
    lastT = e.timeStamp;
    discs[i].setPointerCapture(e.pointerId);
    discs[i].classList.add(`${P}-is-held`);
  };
  const move = (e: PointerEvent) => {
    if (drag < 0) return;
    if (!moved && Math.hypot(e.clientX - downX, e.clientY - downY) < 8) return;
    moved = true;
    const box = root.getBoundingClientRect(), p = d[drag], [bx, by] = limits();
    const x = band(e.clientX - box.left - W / 2 - offX, bx), y = band(e.clientY - box.top - H / 2 - offY, by);
    const dt = Math.max(1, e.timeStamp - lastT) / 1000;
    p.vx = p.vx * 0.5 + ((x - p.x) / dt) * 0.5;
    p.vy = p.vy * 0.5 + ((y - p.y) / dt) * 0.5;
    p.x = x; p.y = y;
    lastT = e.timeStamp;
    paint();
    kick();
  };
  const up = (e: PointerEvent) => {
    if (drag < 0) return;
    const p = d[drag], [bx, by] = limits();
    discs[drag].classList.remove(`${P}-is-held`);
    if (reduce() || e.timeStamp - lastT > 90) p.vx = p.vy = 0;
    if (reduce()) { p.x = clamp(p.x, bx); p.y = clamp(p.y, by); }
    const i = drag;
    if (e.type === "pointercancel") {
      /* the page took the gesture to scroll: the disc stays where it was */
      p.x = fromX; p.y = fromY; p.vx = p.vy = 0;
    }
    const speed = Math.hypot(p.vx, p.vy);
    if (speed > 2200) { p.vx *= 2200 / speed; p.vy *= 2200 / speed; }
    drag = -1;
    if (!moved && e.type === "pointerup") toggle(i);
    paint();
    kick();
  };
  /* one tap or key: join the other discs, or go back home when already joined */
  const toggle = (i: number) => {
    const p = d[i], others = [0, 1, 2].filter((j) => j < n && j !== i);
    const joined = PAIRS.every(([x, y], k) => (x !== i && y !== i) || y >= n || met[k]);
    if (joined) { const h = homes(n, r)[i]; send(i, h[0], h[1], 17); return; }
    const cx = others.reduce((s, j) => s + d[j].x, 0) / others.length, cy = others.reduce((s, j) => s + d[j].y, 0) / others.length;
    const dx = p.x - cx, dy = p.y - cy, len = Math.hypot(dx, dy);
    const off = others.length > 1 ? r * 0.3 : r * 0.8;
    send(i, cx + (len ? dx / len : 1) * off, cy + (len ? dy / len : 0) * off, 17);
  };
  const key = (e: KeyboardEvent) => {
    const i = indexOf(e);
    if (i < 0) return;
    const p = d[i], step = e.shiftKey ? 36 : 12;
    const arrows: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const a = arrows[e.key];
    if (a) {
      e.preventDefault();
      send(i, (p.tx ?? p.x) + a[0], (p.tx !== null ? p.ty : p.y) + a[1], 26);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      toggle(i);
    }
  };

  root.addEventListener("pointerdown", down);
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerup", up);
  root.addEventListener("pointercancel", up);
  root.addEventListener("keydown", key);
  const give = (e: AnimationEvent) => (e.target as Element).classList.remove(`${P}-is-give`);
  root.addEventListener("animationend", give);
  const ro = new ResizeObserver(() => { measure(); paint(); kick(); });
  ro.observe(root);

  return {
    sync(nextN, lv, nextShow, nextCounts) {
      const fresh = nextN !== n;
      n = nextN; base = RADII[lv]; show = nextShow; counts = nextCounts;
      discs = all("disc"); tags = all("tag"); geos = all<SVGElement>("geo"); pills = all("pill"); tagNums = all("tag-num");
      live = root.querySelector(`.${P}-live`);
      measure();
      if (fresh) {
        homes(n, r).forEach((h, i) => {
          if (placed && i < n) send(i, h[0], h[1], 17);
          else { d[i].x = h[0]; d[i].y = h[1]; d[i].vx = d[i].vy = 0; d[i].tx = null; }
        });
        placed = true;
      }
      tagNums.forEach((el, i) => roll(el, counts.single[i]));
      PAIRS.forEach((_, k) => met[k] && roll(pills[k]?.firstElementChild, counts.pair[k]));
      if (metAll) roll(pills[3]?.firstElementChild, counts.all);
      paint();
      kick();
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerup", up);
      root.removeEventListener("pointercancel", up);
      root.removeEventListener("keydown", key);
      root.removeEventListener("animationend", give);
    },
  };
}

export function PaperOverlapFilter({
  filters = "3",
  level = 2,
  showCounts = true,
  ariaLabel = "Overlap filter",
  names: NAMES = DEFAULT_NAMES,
  className = "",
}: PaperOverlapFilterProps) {
  const namesRef = useRef(NAMES);
  namesRef.current = NAMES;
  const n = filters === "2" ? 2 : 3;
  const lv = Math.min(2, Math.max(0, Math.round(Number(level) || 2) - 1));
  const counts = useMemo(() => tally(lv), [lv]);
  const uid = useId().replace(/:/g, "");
  const root = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  /* First-render geometry. After mount the engine owns every position. */
  const init = useRef({ r: RADII[lv], at: homes(n, RADII[lv]), single: counts.single }).current;
  const ids = [0, 1, 2].slice(0, n);
  const pairs = PAIRS.filter(([, b]) => b < n);
  const clip = (i: number) => `url(#${uid}-c${i})`;
  const geo = (i: number, extra = "") => ({
    className: `${P}-geo${extra}`,
    "data-i": i,
    r: init.r,
    transform: `translate(${init.at[i][0].toFixed(1)} ${init.at[i][1].toFixed(1)})`,
  });

  useEffect(() => {
    const e = (engine.current = mount(root.current!, namesRef));
    return () => { e.destroy(); engine.current = null; };
  }, []);
  useEffect(() => {
    engine.current?.sync(n, lv, showCounts, counts);
  }, [n, lv, showCounts, counts]);

  return (
    <div
      ref={root}
      className={`${P} ${className}`.trim()}
      role="group"
      aria-label={ariaLabel}
      style={{ ["--pof-d" as string]: `${init.r * 2}px` }}
    >
      {ids.map((i) => (
        <button
          key={i}
          type="button"
          className={`${P}-disc`}
          aria-label={`${NAMES[i]} filter`}
          style={{ transform: place(init.at[i][0], init.at[i][1]) }}
        >
          <span className={`${P}-face`} />
        </button>
      ))}
      <svg className={`${P}-ink`} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" className={`${P}-s1`} />
            <stop offset="0.3" className={`${P}-s2`} />
            <stop offset="0.68" className={`${P}-s3`} />
            <stop offset="1" className={`${P}-s4`} />
          </linearGradient>
          {ids.map((i) => (
            <clipPath key={i} id={`${uid}-c${i}`}>
              <circle {...geo(i)} />
            </clipPath>
          ))}
        </defs>
        {pairs.map(([a, b]) => (
          <g key={`${a}${b}`} clipPath={clip(a)}>
            <circle {...geo(b, ` ${P}-lens`)} fill={`url(#${uid}-g)`} />
          </g>
        ))}
        {n === 3 && (
          <g clipPath={clip(0)}>
            <g clipPath={clip(1)}>
              <circle {...geo(2, ` ${P}-core`)} />
            </g>
          </g>
        )}
      </svg>
      {ids.map((i) => (
        <span key={i} className={`${P}-tag`} aria-hidden="true" style={{ transform: place(init.at[i][0], init.at[i][1]) }}>
          <span className={`${P}-tag-name`}>{NAMES[i]}</span>
          <span className={`${P}-tag-num`}>{fmt(init.single[i])}</span>
        </span>
      ))}
      {[0, 1, 2, 3].map((k) => (
        <span key={k} className={`${P}-pill`} aria-hidden="true">
          <span className={`${P}-pill-face`}>0</span>
        </span>
      ))}
      <span className={`${P}-live`} aria-live="polite" />
    </div>
  );
}
