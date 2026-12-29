// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./LenticularCompare.css";
import "../../tokens.css";

const P = "maito-lenticular-compare-";
const PLEAT = { fine: 8, medium: 12, wide: 20 } as const;
const RAD = Math.PI / 180;
const STIFF = 130, DAMP = 12.5; // pleat spring: lands with a small overshoot
const LEAN = 20, REACH = 2; // dent under the pointer: degrees at its rim, rim distance in pleats

type Strip = {
  a: number; w: number; m: number; T: number; x: number;
  next: number | null; at: number;
  seen: number; seenM: number; live: boolean | null; on: boolean | null;
};
type Els = { strip: HTMLElement; card: HTMLElement; lit: HTMLElement };

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export interface LenticularCompareProps {
  /** Which version the pleats rest on. */
  side?: "before" | "after";
  /** Width of each pleat. */
  pleat?: "fine" | "medium" | "wide";
  beforeLabel?: string;
  afterLabel?: string;
  /** Image URL for the before face; the label on white when empty. */
  beforeSrc?: string;
  /** Image URL for the after face; the label on the aurora when empty. */
  afterSrc?: string;
}

export function LenticularCompare({
  side = "before",
  pleat = "medium",
  beforeLabel = "Before",
  afterLabel = "After",
  beforeSrc = "",
  afterSrc = "",
}: LenticularCompareProps) {
  const sw = PLEAT[pleat] ?? 12;
  const rootRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [pct, setPct] = useState(side === "after" ? 100 : 0);
  const [flat, setFlat] = useState(false);
  const [said, setSaid] = useState("");
  const st = useRef({
    strips: [] as Strip[], els: [] as Els[], base: side === "after" ? 1 : 0,
    raf: 0, last: 0, reduce: false, vis: true,
    px: null as number | null, mx: 0, t: 0, sayT: 0, shown: -1, w: 0, sw, labels: [beforeLabel, afterLabel],
  });
  st.current.sw = sw;
  st.current.labels = [beforeLabel, afterLabel];
  const n = box.w ? Math.ceil(box.w / sw) : 0;

  // share of pleats on the after side: where they are headed, or what shows right now
  const frac = (now = false) => {
    const S = st.current.strips;
    return S.length ? S.reduce((k, s) => k + ((now ? s.a : (s.next ?? s.T)) >= 90 ? 1 : 0), 0) / S.length : st.current.base;
  };

  const paint = (i: number) => {
    const S = st.current, s = S.strips[i], e = S.els[i];
    if (!s || !e || (s.seen === s.a && s.seenM === s.m)) return;
    s.seen = s.a;
    s.seenM = s.m;
    const r = s.a * RAD, c = Math.cos(r), sn = Math.sin(r);
    const live = s.a !== 0 && s.a !== 180, on = c < 0;
    if (on !== s.on) { s.on = on; e.strip.classList.toggle(`${P}on`, on); }
    if (live !== s.live) {
      s.live = live;
      e.strip.classList.toggle(`${P}live`, live);
      if (!live) e.card.style.transform = "";
    }
    if (!live) return;
    // the face narrows as it turns; a soft light crosses it, stronger while it moves
    e.card.style.transform = `scaleX(${Math.max(0.0001, Math.abs(c)).toFixed(4)})`;
    e.lit.style.transform = `scaleX(${(sn < 0 ? -c : c).toFixed(4)})`;
    e.lit.style.opacity = Math.min(1, Math.abs(sn) * (0.45 + 0.55 * s.m)).toFixed(3);
  };

  const meta = () => {
    const S = st.current, p = Math.round(frac(true) * 100);
    if (p === S.shown) return;
    S.shown = p;
    setPct(p);
    window.clearTimeout(S.sayT);
    S.sayT = window.setTimeout(() => {
      const [b, a] = S.labels;
      setSaid(p >= 100 ? a : p <= 0 ? b : `${p}% ${a}`);
    }, 400);
  };

  const tick = (now: number) => {
    const S = st.current, dt = Math.min(0.034, (now - S.last) / 1000);
    S.last = now;
    let busy = false;
    const still = S.reduce || !S.vis, dent = S.px != null && !still;
    for (let i = 0; i < S.strips.length; i++) {
      const s = S.strips[i];
      if (s.next != null && (still || now >= s.at)) { s.T = s.next; s.next = null; }
      if (s.next != null) busy = true;
      let dest = s.T;
      if (still) { s.a = dest; s.w = s.m = 0; }
      else {
        if (dent) {
          const q = (s.x - (S.px as number)) / S.sw / REACH, lean = LEAN * q * Math.exp(0.5 - (q * q) / 2);
          if (Math.abs(lean) > 0.4) dest += lean;
        }
        s.w += (STIFF * (dest - s.a) - DAMP * s.w) * dt;
        s.a += s.w * dt;
        const mv = clamp01(Math.abs(s.w) / 380);
        s.m += (mv - s.m) * Math.min(1, dt * (mv > s.m ? 30 : 7));
        if (Math.abs(dest - s.a) < 0.15 && Math.abs(s.w) < 1.5) { s.a = dest; s.w = 0; if (s.m < 0.02) s.m = 0; }
        if (s.a !== dest || s.m) busy = true;
      }
      paint(i);
    }
    meta();
    S.raf = busy && S.vis ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    const S = st.current;
    if (!S.raf) { S.last = performance.now(); S.raf = requestAnimationFrame(tick); }
    meta();
  };
  const aim = (i: number, T: number, delay = 0) => {
    const s = st.current.strips[i];
    if (!s) return;
    if (delay <= 0 || st.current.reduce) { s.T = T; s.next = null; }
    else { s.next = T; s.at = performance.now() + delay; }
  };
  const wave = (T: number, fromX: number, stepMs: number) => {
    const S = st.current;
    S.strips.forEach((s, i) => aim(i, T, (Math.abs(s.x - fromX) / S.sw) * stepMs));
    wake();
  };
  const front = (f: number) => {
    const S = st.current.strips, cut = Math.round(f * S.length), cur = frac() * S.length;
    const step = Math.min(40, 520 / Math.max(1, Math.abs(cut - cur)));
    S.forEach((_, i) => aim(i, i < cut ? 180 : 0, Math.abs(i - cur) * step));
    wake();
  };
  const home = () => wave(st.current.base * 180, st.current.w, 600 / Math.max(1, st.current.strips.length));
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const S = st.current;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { S.reduce = mq.matches; setFlat(mq.matches); };
    const change = () => { sync(); wake(); };
    sync();
    mq.addEventListener("change", change);
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth, h = el.clientHeight;
      setBox((b) => (w === b.w && h === b.h ? b : { w, h }));
    });
    ro.observe(el);
    const io = new IntersectionObserver(([en]) => {
      S.vis = en.isIntersecting;
      if (S.vis) wake();
    });
    io.observe(el);
    return () => {
      mq.removeEventListener("change", change);
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(S.raf);
      S.raf = 0;
      window.clearTimeout(S.sayT);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // rebuild the pleat state when the pleat count changes; each new pleat keeps the side of the old one under it
  useEffect(() => {
    const el = rootRef.current, S = st.current;
    if (!el || !n) return;
    const old = S.strips;
    S.w = box.w;
    S.els = Array.from(el.querySelectorAll<HTMLElement>(`.${P}strip`)).map((strip) => {
      const [, card, lit] = Array.from(strip.children) as HTMLElement[];
      return { strip, card, lit };
    });
    S.strips = Array.from({ length: n }, (_, i) => {
      const x = i * sw, w = Math.min(sw, box.w - x), cx = x + w / 2;
      const o = old.length ? old[Math.min(old.length - 1, Math.floor(cx / (box.w / old.length)))] : null;
      const T = o ? (o.next ?? o.T) : S.base * 180;
      return { a: T, w: 0, m: 0, T, x: cx, next: null, at: 0, seen: NaN, seenM: 0, live: null, on: null };
    });
    S.strips.forEach((_, i) => paint(i));
    S.shown = -1;
    meta();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, sw, box.w, flat]);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const b = side === "after" ? 1 : 0;
    st.current.base = b;
    wave(b * 180, b ? 0 : st.current.w, Math.min(40, 900 / Math.max(1, st.current.strips.length)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [side]);

  const at = (e: PointerEvent) => {
    const S = st.current, r = rootRef.current?.getBoundingClientRect();
    S.mx = (e.clientX - (r?.left ?? 0)) * (r && r.width ? S.w / r.width : 1);
    if (S.px == null) {
      // coming in over a side edge counts from that edge, so the first pleats are swept too
      S.px = S.mx < S.sw * 1.5 ? 0 : S.mx > S.w - S.sw * 1.5 ? S.w : S.mx;
      S.t = e.timeStamp;
      wake();
      return null;
    }
    return S.mx;
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const S = st.current, x = at(e);
    if (x == null || S.px == null) return;
    const dx = x - S.px;
    const lo = Math.min(S.px, x), hi = Math.max(S.px, x), dir = dx > 0 ? 180 : 0;
    const speed = Math.min(1800, (Math.abs(dx) / Math.max(1, e.timeStamp - S.t)) * 1000) / 1200;
    const lag = Math.abs(dx) > S.sw * 3 ? 9 : 0;
    S.t = e.timeStamp;
    for (let i = 0; i < S.strips.length; i++) {
      const s = S.strips[i];
      if (s.x >= lo && s.x <= hi && dx !== 0) aim(i, dir, (lag * Math.abs(s.x - S.px)) / S.sw);
      else if (!S.reduce) {
        // wind: pleats ahead of a fast pointer start to turn before it arrives
        const q = (s.x - x) / S.sw;
        if (q * dx > 0 && Math.abs(q) < 6) s.w += dx * speed * 36 * Math.exp(-Math.abs(q) / 2);
      }
    }
    S.px = x;
    wake();
  };
  const tap = useRef<{ x: number; y: number } | null>(null);
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    tap.current = e.pointerType === "mouse" ? null : { x: e.clientX, y: e.clientY };
    at(e);
    rootRef.current?.classList.add(`${P}press`);
  };
  const onUp = () => rootRef.current?.classList.remove(`${P}press`);
  // a tap with a finger flips every pleat, rippling out from the tap; a sweep turns only what it passes
  const onTap = (e: PointerEvent<HTMLDivElement>) => {
    const d = tap.current;
    tap.current = null;
    onUp();
    if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 10)
      wave(frac() >= 0.5 ? 0 : 180, st.current.mx, Math.min(40, 600 / Math.max(1, st.current.strips.length)));
  };
  const onLeave = (e: PointerEvent<HTMLDivElement>) => {
    onUp();
    st.current.px = null;
    if (e.pointerType === "mouse") home();
    else wake();
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const f = Math.round(frac() * 10) / 10;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") front(Math.min(1, f + 0.1));
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") front(Math.max(0, f - 0.1));
    else if (e.key === "Home") front(0);
    else if (e.key === "End") front(1);
    else if (e.key === "Escape" && frac() !== st.current.base) { home(); e.stopPropagation(); } // only swallow Escape when it resets something
    else return;
    e.preventDefault();
  };

  const strips = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => {
        const x = i * sw;
        return (
          <div key={i} className={`${P}strip`} style={{ left: x, width: Math.min(sw, box.w - x) }}>
            <span className={`${P}spine`} />
            <div className={`${P}card`}>
              {[beforeSrc, afterSrc].map((src, k) => (
                <div
                  key={k}
                  className={`${P}face ${P}img-${k ? "b" : "a"}`}
                  style={{ backgroundImage: src ? `url("${src}")` : undefined, backgroundPosition: `${-x}px 0` }}
                >
                  {src ? null : <span className={`${P}word`} style={{ left: -x }}>{k ? afterLabel : beforeLabel}</span>}
                </div>
              ))}
            </div>
            <span className={`${P}lit`} />
          </div>
        );
      }),
    [n, sw, box.w, beforeSrc, afterSrc, beforeLabel, afterLabel],
  );

  const rest = side === "after" ? 1 : 0, restSrc = rest ? afterSrc : beforeSrc;
  return (
    <div
      ref={rootRef}
      className={`${P}root`}
      style={box.w ? ({ "--lc-bw": `${box.w}px`, "--lc-bh": `${box.h}px` } as CSSProperties) : undefined}
      tabIndex={0}
      role="slider"
      aria-label={`${beforeLabel} and ${afterLabel}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-valuetext={`${pct}% ${afterLabel}`}
      onPointerMove={onMove}
      onPointerDown={onDown}
      onPointerUp={onTap}
      onPointerCancel={onUp}
      onPointerLeave={onLeave}
      onKeyDown={onKey}
    >
      <div className={`${P}base ${P}img-${rest ? "b" : "a"}`} style={restSrc ? { backgroundImage: `url("${restSrc}")` } : undefined} aria-hidden="true">
        {restSrc ? null : <span className={`${P}word`}>{rest ? afterLabel : beforeLabel}</span>}
      </div>
      <div className={`${P}strips`} aria-hidden="true">{strips}</div>
      <p className={`${P}sr`} aria-live="polite">{said}</p>
    </div>
  );
}
