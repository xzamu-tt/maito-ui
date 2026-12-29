// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./WheatpasteFeed.css";
import "../../tokens.css";

const s = {
  root: "maito-wheatpaste-feed-root",
  stack: "maito-wheatpaste-feed-stack",
  card: "maito-wheatpaste-feed-card",
  under: "maito-wheatpaste-feed-under",
  fly: "maito-wheatpaste-feed-fly",
  sheet: "maito-wheatpaste-feed-sheet",
  detail: "maito-wheatpaste-feed-detail",
  title: "maito-wheatpaste-feed-title",
  lift: "maito-wheatpaste-feed-lift",
  liftOn: "maito-wheatpaste-feed-lift-on",
  liftHot: "maito-wheatpaste-feed-lift-hot",
  flap: "maito-wheatpaste-feed-flap",
  aurora: "maito-wheatpaste-feed-aurora",
  sr: "maito-wheatpaste-feed-sr",
};

export type PosterSource = {
  title: string;
  /** One or two words above the title. */
  detail: string;
};

export type WheatpasteFeedProps = {
  /** Announcements, shown one at a time, in order. */
  posters?: PosterSource[];
  /** Increment to peel off the top card. */
  tear?: number;
  ariaLabel?: string;
  className?: string;
};

export const DEFAULT_POSTERS: PosterSource[] = [
  { title: "Dark mode is here", detail: "v4.2" },
  { title: "API v3 beta", detail: "Docs" },
  { title: "New pricing", detail: "Plans" },
  { title: "Office closed Friday", detail: "HQ" },
  { title: "Team offsite", detail: "Trip" },
  { title: "Status all green", detail: "99.9%" },
];

type V = [number, number];
type Fly = { seq: number; x: number; y: number; rot: number };
type Parts = { root?: HTMLDivElement | null; sheet?: HTMLDivElement | null; lift?: HTMLDivElement | null; flap?: HTMLDivElement | null };

const HOME: V = [1, 0];
const REST = 22, HOVER = 32, GRAB = 64, K = 240, DAMP = 20, FAR = 4000;
/* a peel always points into the card */
const inward = (c: V, r: number): V => [c[0] ? -r : r, c[1] ? -r : r];
const half = (M: V, n: V) => {
  const t: V = [-n[1] * FAR, n[0] * FAR], f: V = [n[0] * FAR, n[1] * FAR];
  const p: V[] = [[M[0] + t[0], M[1] + t[1]], [M[0] - t[0], M[1] - t[1]], [M[0] - t[0] + f[0], M[1] - t[1] + f[1]], [M[0] + t[0] + f[0], M[1] + t[1] + f[1]]];
  return `polygon(${p.map(q => q[0].toFixed(1) + "px " + q[1].toFixed(1) + "px").join(",")})`;
};

export function WheatpasteFeed({
  posters = DEFAULT_POSTERS,
  tear = 0,
  ariaLabel = "Announcements",
  className,
}: WheatpasteFeedProps) {
  const uid = useId().replace(/:/g, "");
  const pool = posters.length ? posters : DEFAULT_POSTERS;
  const [seq, setSeq] = useState(0);
  const [flies, setFlies] = useState<Fly[]>([]);
  const [size, setSize] = useState<V>([320, 148]);
  const [live, setLive] = useState("");

  const stackRef = useRef<HTMLDivElement>(null);
  const els = useRef(new Map<number, Parts>());
  const reduce = useRef(false);
  const seqRef = useRef(0);
  const sizeRef = useRef(size);
  const refocus = useRef(false);
  const lastTear = useRef(tear);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  /* c: corner being peeled, d: how far it is pulled from that corner, v: its velocity (px/s) */
  const peel = useRef({ c: HOME, d: [0, 0] as V, v: [0, 0] as V, wantC: HOME, want: inward(HOME, REST), raf: 0, last: 0, auto: 0 });
  const drag = useRef<null | { start: V; d0: V; t: number; finger: boolean; moved: boolean }>(null);
  sizeRef.current = size;

  const draw = () => {
    const e = els.current.get(seqRef.current), p = peel.current, [w, h] = sizeRef.current;
    if (!e?.sheet || !e.lift || !e.flap) return;
    const len = Math.hypot(p.d[0], p.d[1]);
    if (len < 0.5) { e.sheet.style.clipPath = ""; e.lift.classList.remove(s.liftOn); return; }
    const A: V = [p.c[0] * w, p.c[1] * h], n: V = [p.d[0] / len, p.d[1] / len], M: V = [A[0] + p.d[0] / 2, A[1] + p.d[1] / 2];
    e.sheet.style.clipPath = half(M, n);
    /* the flap is the cut-off corner mirrored across the fold line */
    const a = 1 - 2 * n[0] * n[0], b = -2 * n[0] * n[1], dd = 1 - 2 * n[1] * n[1], k = 2 * (M[0] * n[0] + M[1] * n[1]);
    e.flap.style.clipPath = half(M, [-n[0], -n[1]]);
    e.flap.style.transform = `matrix(${a},${b},${b},${dd},${k * n[0]},${k * n[1]})`;
    e.lift.classList.add(s.liftOn);
  };
  const clamp = () => {
    const p = peel.current;
    for (const i of [0, 1] as const) {
      const sign = p.c[i] ? -1 : 1;
      if (p.d[i] * sign < 0) { p.d[i] = 0; if (p.v[i] * sign < 0) p.v[i] = 0; }
    }
  };
  const hot = (on: boolean) => els.current.get(seqRef.current)?.lift?.classList.toggle(s.liftHot, on);

  const tearOff = () => {
    const p = peel.current, cur = seqRef.current, len = Math.hypot(p.d[0], p.d[1]) || 1;
    const item = pool[cur % pool.length], root = els.current.get(cur)?.root;
    cancelAnimationFrame(p.raf); p.raf = 0;
    refocus.current = !!root && document.activeElement === root;
    if (!reduce.current) {
      /* the card leaves along the pull and keeps the speed it had */
      const dist = 240 + Math.min(520, Math.hypot(p.v[0], p.v[1]) * 0.22);
      const fly: Fly = { seq: cur, x: (p.d[0] / len) * dist, y: (p.d[1] / len) * dist, rot: p.d[0] > 0 ? 12 : -12 };
      setFlies(list => [...list, fly]);
      const t = setTimeout(() => { timers.current.delete(t); setFlies(list => list.filter(f => f.seq !== cur)); }, 600);
      timers.current.add(t);
    }
    Object.assign(p, { c: HOME, d: [0, 0], v: [0, 0], wantC: HOME, want: inward(HOME, REST), auto: 0 });
    seqRef.current = cur + 1;
    setSeq(cur + 1);
    setLive("Dismissed: " + item.title);
  };

  const tick = (now: number) => {
    const p = peel.current, [w, h] = sizeRef.current;
    const dt = Math.min(32, now - p.last) / 1000;
    p.last = now;
    let target: V = p.wantC !== p.c ? [0, 0] : p.want;
    /* keyboard / prop tear: tuck the corner in first, then pull it across */
    if (p.auto) target = now - p.auto < 130 ? inward(p.c, 4) : [(p.c[0] ? -1 : 1) * w * 0.8, (p.c[1] ? -1 : 1) * h * 0.9];
    for (const i of [0, 1] as const) {
      p.v[i] += (K * (target[i] - p.d[i]) - DAMP * p.v[i]) * dt;
      p.d[i] += p.v[i] * dt;
    }
    clamp();
    draw();
    if (p.auto && Math.hypot(p.d[0], p.d[1]) > 0.42 * Math.hypot(w, h)) { tearOff(); return; }
    if (!p.auto && Math.hypot(target[0] - p.d[0], target[1] - p.d[1]) < 0.3 && Math.hypot(p.v[0], p.v[1]) < 6) {
      p.d = [target[0], target[1]]; p.v = [0, 0];
      if (p.wantC !== p.c) p.c = p.wantC;
      else { draw(); p.raf = 0; return; }
    }
    p.raf = requestAnimationFrame(tick);
  };
  const kick = () => {
    const p = peel.current;
    if (reduce.current) {
      if (p.auto) { tearOff(); return; }
      p.c = p.wantC; p.d = [p.want[0], p.want[1]]; p.v = [0, 0]; draw();
      return;
    }
    if (!p.raf) { p.last = performance.now(); p.raf = requestAnimationFrame(tick); }
  };
  const aim = (c: V, r: number) => {
    const p = peel.current;
    if (p.auto || (p.wantC === c && p.want[0] === inward(c, r)[0])) return;
    p.wantC = c; p.want = inward(c, r); kick();
  };
  const autoTear = () => {
    const p = peel.current;
    if (p.auto || drag.current) return;
    p.auto = performance.now(); hot(true); kick();
  };

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = stackRef.current, p = peel.current, pending = timers.current;
    if (!el) return;
    const measure = () => setSize(old => (el.clientWidth === old[0] && el.clientHeight === old[1] ? old : [el.clientWidth, el.clientHeight]));
    const ro = new ResizeObserver(measure);
    ro.observe(el); measure();
    return () => { ro.disconnect(); cancelAnimationFrame(p.raf); p.raf = 0; pending.forEach(clearTimeout); pending.clear(); };
  }, []);

  /* a new top card (or a new size): redraw, and let its corner spring up */
  useEffect(() => {
    if (refocus.current) { refocus.current = false; els.current.get(seq)?.root?.focus({ preventScroll: true }); }
    draw(); kick();
  }, [seq, size]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (tear !== lastTear.current) { lastTear.current = tear; autoTear(); }
  }, [tear]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---- pointer ---- */
  const local = (e: PointerEvent): V => { const r = stackRef.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const corners: V[] = [HOME, [0, 0], [1, 1], [0, 1]];
  const near = (pt: V) => corners.find(c => Math.hypot(pt[0] - c[0] * size[0], pt[1] - c[1] * size[1]) < GRAB) ?? null;

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    const p = peel.current;
    if (e.button || p.auto) return;
    const pt = local(e), finger = e.pointerType !== "mouse";
    /* a finger may start anywhere: the swipe direction picks the corner */
    const c = near(pt) ?? (finger ? HOME : null);
    if (!c) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    cancelAnimationFrame(p.raf); p.raf = 0;
    if (p.c !== c) { p.c = c; p.d = [0, 0]; }
    p.wantC = c; p.v = [0, 0];
    /* the corner continues from where it is: no jump to the pointer */
    drag.current = { start: pt, d0: [p.d[0], p.d[1]], t: performance.now(), finger, moved: false };
    hot(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const p = peel.current, g = drag.current, pt = local(e);
    if (!g) {
      const c = e.pointerType === "mouse" ? near(pt) : null;
      e.currentTarget.style.cursor = c ? "grab" : "";
      if (c) aim(c, HOVER); else aim(HOME, REST);
      return;
    }
    const dx = pt[0] - g.start[0], dy = pt[1] - g.start[1];
    if (g.finger && !g.moved) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      const c = dx < 0 ? HOME : corners[1];
      if (p.c !== c) { p.c = p.wantC = c; p.d = [0, 0]; g.d0 = [0, 0]; }
    }
    g.moved = true;
    const now = performance.now(), dt = Math.max(1, now - g.t) / 1000, old = p.d;
    p.d = [g.d0[0] + dx, g.d0[1] + (g.finger ? Math.max(dy, Math.abs(dx) * 0.25) : dy)];
    p.v = [0.6 * p.v[0] + (0.4 * (p.d[0] - old[0])) / dt, 0.6 * p.v[1] + (0.4 * (p.d[1] - old[1])) / dt];
    g.t = now;
    clamp(); draw();
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const p = peel.current, g = drag.current;
    if (!g) return;
    drag.current = null;
    /* one tap on the curled corner peels the card */
    if (g.finger && !g.moved && e.type === "pointerup" && near(g.start) === HOME) { autoTear(); return; }
    const len = Math.hypot(p.d[0], p.d[1]), flick = p.v[0] * p.d[0] + p.v[1] * p.d[1] > 0 && Math.hypot(p.v[0], p.v[1]) > 900;
    if (len > (g.finger ? 0.3 * size[0] : 0.4 * Math.hypot(size[0], size[1])) || (flick && len > 48)) { tearOff(); return; }
    hot(false);
    p.wantC = HOME; p.want = inward(HOME, REST); kick();
  };
  const onLeave = () => { if (!drag.current) aim(HOME, REST); };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " " || e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); autoTear(); }
  };

  const part = (id: number, name: keyof Parts) => (el: HTMLDivElement | null) => {
    const e = els.current.get(id) ?? {};
    e[name] = el;
    if (el) els.current.set(id, e); else if (name === "root") els.current.delete(id);
  };

  const shown = [...flies.map(f => f.seq), seq, seq + 1];
  return (
    <div className={[s.root, className].filter(Boolean).join(" ")} role="group" aria-label={ariaLabel}>
      <div ref={stackRef} className={s.stack}>
        {shown.map(id => {
          const item = pool[id % pool.length], fly = flies.find(f => f.seq === id), top = id === seq;
          return (
            <div key={id} ref={part(id, "root")}
              className={[s.card, fly ? s.fly : top ? "" : s.under].filter(Boolean).join(" ")}
              style={fly ? { transform: `translate(${fly.x.toFixed(1)}px,${fly.y.toFixed(1)}px) rotate(${fly.rot}deg)` } : undefined}
              {...(top
                ? { role: "button", tabIndex: 0, "aria-describedby": `${uid}-help`, onKeyDown: onKey, onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp, onPointerLeave: onLeave }
                : { "aria-hidden": true })}>
              <div ref={part(id, "sheet")} className={s.sheet}>
                <span className={s.detail}>{item.detail}</span>
                <span className={s.title}>{item.title}</span>
              </div>
              <div ref={part(id, "lift")} className={s.lift}>
                <div ref={part(id, "flap")} className={s.flap}><div className={s.aurora} /></div>
              </div>
            </div>
          );
        })}
      </div>
      <p id={`${uid}-help`} className={s.sr}>Swipe sideways, tap the corner or press Enter to dismiss.</p>
      <p className={s.sr} aria-live="polite">{live}</p>
    </div>
  );
}
