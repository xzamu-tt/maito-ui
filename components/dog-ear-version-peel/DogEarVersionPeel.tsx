// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./DogEarVersionPeel.css";
import "../../tokens.css";

export interface DogEarVersionPeelProps {
  /** Increment to peel to the previous version. */
  older?: number;
  /** Increment to lay the newer version back on top. */
  newer?: number;
  className?: string;
}

const P = "maito-dog-ear-version-peel";
/* line widths in percent, one list per version */
const VERSIONS: number[][] = [
  [92, 78, 84, 60],
  [92, 78, 66, 60, 50],
  [92, 58, 78, 66, 80],
  [92, 58, 78, 90, 80, 50],
  [92, 58, 78, 90, 64],
];
const V = VERSIONS.length;

function Sheet({ k }: { k: number }) {
  return (
    <div className={`${P}-inner`}>
      <span className={`${P}-ver`}>v{k + 1}</span>
      {VERSIONS[k].map((w, i) => <div key={i} className={`${P}-line`} style={{ width: `${w}%` }} />)}
    </div>
  );
}

interface Pt { x: number; y: number }
interface Spring { k: number; c: number }
type Anim =
  | { kind: "spring"; to: Pt; v: Pt; k: number; c: number; last: number; done?: () => void }
  | { kind: "tween"; from: Pt; to: Pt; t0: number; dur: number; m0: number; m1: number; done?: () => void };

/* one spring per role: return, hover whisper, press commit, page landing, ear pop */
const SNAP: Spring = { k: 420, c: 24 }, HOVER: Spring = { k: 260, c: 22 }, PRESS: Spring = { k: 620, c: 36 }, LAND: Spring = { k: 96, c: 15.3 }, POP: Spring = { k: 300, c: 15 };
const EAR = 28, STEP = 4, AWAY = 2.05;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
function clip(poly: Pt[], M: Pt, n: Pt, sign: number) {
  const f = (q: Pt) => sign * ((q.x - M.x) * n.x + (q.y - M.y) * n.y), out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], fa = f(a), fb = f(b);
    if (fa <= 0) out.push(a);
    if ((fa < 0 && fb > 0) || (fa > 0 && fb < 0)) { const t = fa / (fa - fb); out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }); }
  }
  return out;
}
const poly = (pts: Pt[]) => (pts.length ? `polygon(${pts.map(p => `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`).join(",")})` : "polygon(0 0)");

export function DogEarVersionPeel({ older = 0, newer = 0, className }: DogEarVersionPeelProps) {
  const [order, setOrder] = useState(() => VERSIONS.map((_, i) => V - 1 - i));
  const [msg, setMsg] = useState("");
  const rootRef = useRef<HTMLElement>(null);
  const sheets = useRef<(HTMLDivElement | null)[]>([]);
  const flapRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const castRef = useRef<HTMLDivElement>(null);
  const cornerRef = useRef<HTMLButtonElement>(null);
  const S = useRef({
    W: 0, H: 0, P: { x: 0, y: 0 } as Pt, V: { x: 0, y: 0 } as Pt,
    phase: "idle" as "idle" | "leave" | "arrive", pending: 0, order, raf: 0,
  }).current;
  S.order = order;
  const after = useRef<(() => void) | null>(null);
  const anim = useRef<Anim | null>(null);

  /* ---- geometry: the fold line is the perpendicular bisector of the corner and the pulled point ---- */
  const C = () => ({ x: S.W, y: 0 });
  const restP = () => ({ x: S.W - EAR, y: EAR });
  const flatP = () => ({ x: S.W - 3, y: 3 });
  const d0 = Math.hypot(EAR, EAR);
  const dMax = () => Math.hypot(S.W, S.H) * 1.05;
  const progress = (p: Pt) => Math.max(0, (Math.hypot(C().x - p.x, C().y - p.y) - d0) / (dMax() - d0));
  const pointAt = (t: number) => {
    const l = Math.hypot(S.W, S.H), u = { x: -S.W / l, y: S.H / l }, d = d0 + t * (dMax() - d0);
    return { x: C().x + u.x * d, y: C().y + u.y * d };
  };
  const home = restP;

  const paint = () => {
    const front = sheets.current[S.order[0]], flap = flapRef.current;
    if (!front || !flap || !S.W) return;
    const c = C();
    let dx = c.x - S.P.x, dy = c.y - S.P.y, len = Math.hypot(dx, dy);
    if (len < .5) { dx = .36; dy = -.36; len = .5; }
    const n = { x: dx / len, y: dy / len }, t = { x: -n.y, y: n.x }, M = { x: c.x - dx / 2, y: c.y - dy / 2 };
    const r = [{ x: 0, y: 0 }, { x: S.W, y: 0 }, { x: S.W, y: S.H }, { x: 0, y: S.H }];
    const keep = clip(r, M, n, 1), lift = poly(clip(r, M, n, -1));
    const p = progress(S.P), lifted = clamp(p * 3), gone = 1 - smooth((p - .95) / .8);
    /* the folded part: the lifted piece mirrored over the crease */
    const k = M.x * n.x + M.y * n.y, a = 1 - 2 * n.x * n.x, b = -2 * n.x * n.y, d = 1 - 2 * n.y * n.y;
    front.style.clipPath = poly(keep);
    flap.style.clipPath = lift;
    flap.style.transform = `matrix(${a},${b},${b},${d},${2 * k * n.x},${2 * k * n.y})`;
    flap.style.opacity = String(gone);
    /* the aurora sits on the crease and reaches the lifted tip; it shows only while the page is lifted */
    const shade = shadeRef.current;
    if (shade) {
      shade.style.transform = `matrix(${t.x},${t.y},${n.x * len / 200},${n.y * len / 200},${M.x - t.x * 700},${M.y - t.y * 700})`;
      shade.style.opacity = String(lifted);
    }
    /* shadow under the flap: wider and softer the higher it lifts */
    const cast = castRef.current;
    if (cast?.parentElement) {
      const off = 2 + 9 * lifted;
      cast.style.clipPath = lift;
      cast.style.transform = `matrix(${a},${b},${b},${d},${2 * k * n.x - n.x * off},${2 * k * n.y - n.y * off})`;
      cast.parentElement.style.filter = `blur(${(2.5 + 8.5 * lifted).toFixed(1)}px)`;
      cast.parentElement.style.opacity = String((.1 + .16 * lifted) * gone);
    }
    /* the stack rises to meet the peel, so nothing jumps when the page is gone */
    const s = smooth((p - .1) / 1.4);
    S.order.forEach((id, depth) => {
      const el = sheets.current[id];
      if (!el) return;
      const o = STEP * clamp(depth - s, 0, 3);
      el.style.transform = o ? `translate(${o.toFixed(2)}px,${o.toFixed(2)}px)` : "";
      el.style.opacity = depth === V - 1 ? String(s) : "";
      if (depth) el.style.clipPath = "";
    });
  };

  /* ---- motion: springs for anything that lands, a velocity-matched glide for the page that leaves ---- */
  const loop = (now: number) => {
    S.raf = 0;
    const a = anim.current;
    let ended = false;
    if (a?.kind === "spring") {
      let dt = clamp((now - a.last) / 1000, 0, .05); a.last = now;
      const v = a.v;
      while (dt > 1e-4) {
        const h = Math.min(dt, .008); dt -= h;
        for (const ax of ["x", "y"] as const) { v[ax] += (a.k * (a.to[ax] - S.P[ax]) - a.c * v[ax]) * h; S.P[ax] += v[ax] * h; }
      }
      if (S.P.x > S.W - 3) { S.P.x = S.W - 3; v.x = Math.min(0, v.x); }
      if (S.P.y < 3) { S.P.y = 3; v.y = Math.max(0, v.y); }
      S.V = v;
      if (Math.hypot(a.to.x - S.P.x, a.to.y - S.P.y) < .2 && Math.hypot(v.x, v.y) < 2) { S.P = { ...a.to }; S.V = { x: 0, y: 0 }; ended = true; }
    } else if (a) {
      const u = clamp((now - a.t0) / a.dur), u2 = u * u, u3 = u2 * u;
      const e = (u3 - 2 * u2 + u) * a.m0 + (3 * u2 - 2 * u3) + (u3 - u2) * a.m1;
      const de = ((3 * u2 - 4 * u + 1) * a.m0 + (6 * u - 6 * u2) + (3 * u2 - 2 * u) * a.m1) / (a.dur / 1000);
      S.P = { x: Math.min(S.W - 3, a.from.x + (a.to.x - a.from.x) * e), y: Math.max(3, a.from.y + (a.to.y - a.from.y) * e) };
      S.V = { x: (a.to.x - a.from.x) * de, y: (a.to.y - a.from.y) * de };
      ended = u >= 1;
    }
    if (ended) anim.current = null;
    paint();
    if (ended) a!.done?.();
    if (anim.current && !S.raf) S.raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!S.raf) S.raf = requestAnimationFrame(loop); };
  const spring = (to: Pt, cfg: Spring, v?: Pt, done?: () => void) => {
    anim.current = { kind: "spring", to, k: cfg.k, c: cfg.c, v: v ? { ...v } : { ...S.V }, last: performance.now(), done };
    kick();
  };
  const glide = (to: Pt, dur: number, m0: number, m1: number, done?: () => void) => {
    anim.current = { kind: "tween", from: { ...S.P }, to, t0: performance.now(), dur, m0, m1, done };
    kick();
  };
  const announce = (k: number) => setMsg(`Showing v${k + 1}`);
  const rotateOlder = (o: number[]) => [...o.slice(1), o[0]];
  const rotateNewer = (o: number[]) => [o[o.length - 1], ...o.slice(0, -1)];
  const pump = () => {
    if (S.phase !== "idle" || !S.pending) return;
    if (S.pending > 0) {
      /* a queued peel starts at speed: the ear of the new page never gets time to rest */
      const to = pointAt(AWAY), dx = to.x - S.P.x, dy = to.y - S.P.y, dist = Math.hypot(dx, dy) || 1;
      S.pending--; leave({ x: dx / dist * 1500, y: dy / dist * 1500 });
    } else { S.pending++; arrive(); }
  };
  const settle = (v?: Pt) => { S.phase = "idle"; spring(home(), SNAP, v, pump); };
  /* the page leaves: it keeps the speed of the hand, then accelerates off the stack */
  const leave = (v: Pt = S.V) => {
    S.phase = "leave";
    const to = pointAt(AWAY), dx = to.x - S.P.x, dy = to.y - S.P.y, dist = Math.hypot(dx, dy) || 1;
    const along = (v.x * dx + v.y * dy) / dist;
    const dur = clamp(dist / Math.max(1700, along * .9), .2, .5) * (S.pending ? .7 : 1);
    glide(to, dur * 1000, clamp(along * dur / dist, -1.2, 2.4), 1.5, () => {
      after.current = () => {
        S.P = flatP(); S.V = { x: 0, y: 0 }; S.phase = "idle"; paint();
        if (S.pending) pump(); else spring(home(), POP);
      };
      const next = rotateOlder(S.order);
      setOrder(next); announce(next[0]);
    });
  };
  /* the newer page comes back: the ear flattens first, then the page sweeps in and lands */
  const arrive = () => {
    S.phase = "arrive";
    const flat = flatP();
    glide(flat, clamp(Math.hypot(flat.x - S.P.x, flat.y - S.P.y) * 4, 60, 170), 0, 0, () => {
      after.current = () => {
        S.P = pointAt(AWAY); paint();
        spring(restP(), LAND, { x: 0, y: 0 }, () => { S.phase = "idle"; pump(); });
      };
      const next = rotateNewer(S.order);
      setOrder(next); announce(next[0]);
    });
  };
  /* reduced motion: the final state, no travel */
  const swap = (rot: (o: number[]) => number[]) => {
    after.current = () => { S.P = home(); paint(); };
    const next = rot(S.order);
    setOrder(next); announce(next[0]);
  };
  /* dir 1 = older, -1 = newer. A request against a page in flight turns it around instead of waiting. */
  const request = (dir: 1 | -1) => {
    if (drag.current) return;
    if (reduced()) { swap(dir > 0 ? rotateOlder : rotateNewer); return; }
    if (S.phase === "idle") { S.pending = 0; if (dir > 0) leave(); else arrive(); }
    else if (S.phase === "leave") { if (dir > 0) S.pending = Math.min(3, S.pending + 1); else { S.pending = 0; settle(); } }
    else if (dir < 0) S.pending = Math.max(-3, S.pending - 1);
    else { S.pending = 0; leave(); }
  };
  useLayoutEffect(() => {
    const fn = after.current;
    after.current = null;
    if (fn) fn(); else paint();
  }, [order]);

  useEffect(() => {
    const root = rootRef.current!, stage = root.querySelector(`.${P}-stage`)!;
    const measure = () => {
      const s = sheets.current[0];
      if (!s || s.offsetWidth === S.W) return;
      S.W = s.offsetWidth; S.H = s.offsetHeight;
      if (cornerRef.current) cornerRef.current.style.left = S.W - 48 + "px";
      if (S.phase === "idle" && !drag.current) { anim.current = null; S.V = { x: 0, y: 0 }; S.P = home(); }
      paint();
    };
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    measure();
    return () => { ro.disconnect(); anim.current = null; cancelAnimationFrame(S.raf); S.raf = 0; };
  }, []);

  const prevOlder = useRef(older), prevNewer = useRef(newer);
  useEffect(() => { if (older !== prevOlder.current) { prevOlder.current = older; request(1); } }, [older]);
  useEffect(() => { if (newer !== prevNewer.current) { prevNewer.current = newer; request(-1); } }, [newer]);

  /* ---- pointer: the ear leans toward the cursor, sinks on press, then follows the finger ---- */
  const drag = useRef<{ start: Pt; off: Pt; hist: (Pt & { t: number })[]; active: boolean } | null>(null);
  const swallow = useRef(false);
  /* finger or pen anywhere on the page: swipe left for the older version, right for the newer one */
  const swipe = useRef<Pt | null>(null);
  const local = (e: PointerEvent) => { const r = sheets.current[S.order[0]]!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const calm = () => !drag.current && S.phase === "idle" && !reduced();
  const lean = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse" || !calm()) return;
    const L = local(e);
    spring({ x: S.W - 36 + clamp((L.x - (S.W - 24)) * .3, -7, 5), y: 36 + clamp((L.y - 24) * .3, -5, 7) }, HOVER);
  };
  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (reduced() || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId);
    const L = local(e), caught = S.phase !== "idle";
    drag.current = { start: L, off: { x: S.P.x - L.x, y: S.P.y - L.y }, hist: [{ ...L, t: performance.now() }], active: caught };
    swallow.current = caught;
    if (caught) { S.phase = "idle"; S.pending = 0; anim.current = null; S.V = { x: 0, y: 0 }; }
    else spring({ x: S.W - 46, y: 46 }, PRESS);
  };
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) { lean(e); return; }
    const L = local(e);
    d.hist.push({ ...L, t: performance.now() }); if (d.hist.length > 5) d.hist.shift();
    if (!d.active) {
      if (Math.hypot(L.x - d.start.x, L.y - d.start.y) < 4) return;
      d.active = true; swallow.current = true; anim.current = null; S.V = { x: 0, y: 0 };
      d.off = { x: S.P.x - L.x, y: S.P.y - L.y };
    }
    /* past the corner the paper cannot unfold further: it resists instead of stopping dead */
    const band = (over: number) => (over > 0 ? 10 * (1 - Math.exp(-over / 40)) : over);
    S.P = { x: S.W - 13 + band(L.x + d.off.x - (S.W - 13)), y: 13 - band(13 - (L.y + d.off.y)) };
    paint();
  };
  const onUp = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    if (!d.active) return;
    const a = d.hist[0], b = d.hist[d.hist.length - 1], dt = Math.max(16, b.t - a.t);
    let v = { x: (b.x - a.x) / dt * 1000, y: (b.y - a.y) / dt * 1000 };
    const sp = Math.hypot(v.x, v.y);
    if (performance.now() - b.t > 90) v = { x: 0, y: 0 };
    else if (sp > 4000) v = { x: v.x * 4000 / sp, y: v.y * 4000 / sp };
    if (progress(S.P) > .4 || -v.x + v.y > 900) leave(v); else settle(v);
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); request(1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); request(-1); }
  };

  return (
    <section ref={rootRef} className={[P, className].filter(Boolean).join(" ")} aria-label="Version history">
      <div
        className={`${P}-stage`}
        onPointerDown={e => { swipe.current = e.pointerType === "mouse" || e.target === cornerRef.current ? null : { x: e.clientX, y: e.clientY }; }}
        onPointerUp={e => {
          const a = swipe.current;
          swipe.current = null;
          if (!a) return;
          const dx = e.clientX - a.x;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - a.y) * 1.5) request(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => { swipe.current = null; }}
      >
        {VERSIONS.map((_, k) => {
          const d = order.indexOf(k);
          return (
            <div key={k} ref={el => { sheets.current[k] = el; }} className={`${P}-sheet`} data-depth={d} style={{ zIndex: 10 - d }} aria-hidden={d !== 0}>
              <Sheet k={k} />
            </div>
          );
        })}
        {/* everything that leaves the sheet lives here: it dissolves at the edge of the piece instead of being cut */}
        <div className={`${P}-air`} aria-hidden="true">
          <div className={`${P}-cast`}><div ref={castRef} className={`${P}-glow`} /></div>
          <div ref={flapRef} className={`${P}-flap`}><div ref={shadeRef} className={`${P}-shade`} /></div>
        </div>
        <button
          ref={cornerRef} type="button" className={`${P}-corner`}
          aria-label={`Peel to version ${order[1] + 1}`}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
          onClick={() => { if (!swallow.current) request(1); swallow.current = false; }}
          onPointerEnter={lean}
          onPointerLeave={() => { if (calm()) settle(); }}
          onKeyDown={onKey}
        />
      </div>
      <div className={`${P}-sr`} aria-live="polite">{msg}</div>
    </section>
  );
}
