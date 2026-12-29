// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import "./DiagonalCompare.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const s = {
  root: "maito-diagonal-compare-root",
  frame: "maito-diagonal-compare-frame",
  scene: "maito-diagonal-compare-scene",
  after: "maito-diagonal-compare-after",
  dot: "maito-diagonal-compare-dot",
  mask: "maito-diagonal-compare-mask",
  pin: "maito-diagonal-compare-pin",
  centered: "maito-diagonal-compare-centered",
  line: "maito-diagonal-compare-line",
  grip: "maito-diagonal-compare-grip",
  halo: "maito-diagonal-compare-halo",
  knob: "maito-diagonal-compare-knob",
  glow: "maito-diagonal-compare-glow",
  drag: "maito-diagonal-compare-drag",
  pulse: "maito-diagonal-compare-pulse",
  sr: "maito-diagonal-compare-sr",
};

export type DiagonalCompareProps = {
  /** Where the cut sits, 0 to 100. 100 shows only the first layer. */
  split?: number;
  /** Angle of the cut in degrees, from -90 to 90. */
  angle?: number;
  className?: string;
};

const MARGIN = 34; /* how close the handle may rest to the frame edge */
const SNAP_BAND = 5; /* release this close to 50 and the cut catches the middle */
const STIFF = 260;
const DAMP = 24;

type Channel = { x: number; vel: number; to: number };
type Api = { setSplit: (v: number) => void; setAngle: (a: number) => void };

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
/* past the limit the handle follows less and less */
const rubber = (d: number) => (d * MARGIN * 0.55) / (MARGIN + 0.55 * Math.abs(d));

export function DiagonalCompare({ split = 50, angle = 45, className }: DiagonalCompareProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const gripRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLSpanElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const glyphRef = useRef<SVGSVGElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);

  const start = useRef({ split, angle });
  const api = useRef<Api | null>(null);

  useLayoutEffect(() => {
    const frame = frameRef.current!;
    const knob = knobRef.current!;
    const halo = haloRef.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const size = { w: 0, h: 0 };

    const mk = (x: number): Channel => ({ x, vel: 0, to: x });
    /* v = split, g = handle position along the cut, a = angle, ox/oy = rubber-band offset */
    const ch = { v: mk(clamp(start.current.split, 0, 100)), g: mk(0), a: mk(clamp(start.current.angle, -90, 90)), ox: mk(0), oy: mk(0) };
    const all = [ch.v, ch.g, ch.a, ch.ox, ch.oy];

    const geom = (v: number, a: number) => {
      const r = (a * Math.PI) / 180, cs = Math.cos(r), sn = Math.sin(r);
      const L = size.w * Math.abs(cs) + size.h * Math.abs(sn);
      const t = L * (v / 100 - 0.5);
      return { cs, sn, L, sx: cs * t, sy: sn * t, dx: sn, dy: -cs };
    };
    type G = ReturnType<typeof geom>;

    /* handle point on the cut line, kept inside the frame */
    const handleAt = (Gm: G, g: number) => {
      const bx = size.w / 2 - MARGIN, by = size.h / 2 - MARGIN;
      let lo = -Infinity, hi = Infinity;
      for (const [sv, d, b] of [[Gm.sx, Gm.dx, bx], [Gm.sy, Gm.dy, by]]) {
        if (Math.abs(d) < 1e-6) {
          if (Math.abs(sv) > b) { lo = Infinity; hi = -Infinity; }
        } else {
          const k1 = (-b - sv) / d, k2 = (b - sv) / d;
          lo = Math.max(lo, Math.min(k1, k2));
          hi = Math.min(hi, Math.max(k1, k2));
        }
      }
      const k = lo <= hi ? clamp(g, lo, hi) : (lo + hi) / 2;
      return { k, x: clamp(Gm.sx + Gm.dx * k, -bx, bx), y: clamp(Gm.sy + Gm.dy * k, -by, by) };
    };

    const paint = () => {
      if (!size.w) return;
      const a = ch.a.x, Gm = geom(ch.v.x, a), rot = 90 + a;
      maskRef.current!.style.transform = `translate(${Gm.sx}px, ${Gm.sy}px) rotate(${rot}deg)`;
      pinRef.current!.style.transform = `rotate(${-rot}deg) translate(${-Gm.sx}px, ${-Gm.sy}px)`;
      lineRef.current!.style.transform = `translate(${Gm.sx}px, ${Gm.sy}px) rotate(${a}deg)`;
      const H = handleAt(Gm, ch.g.x);
      gripRef.current!.style.transform = `translate(${H.x + ch.ox.x}px, ${H.y + ch.oy.x}px)`;
      glyphRef.current!.style.transform = `rotate(${a}deg)`;
    };

    /* motion: one spring per channel; the loop stops when every channel rests */
    let raf = 0, last = 0, pulseAtRest = false;
    const rest = () => {
      if (!pulseAtRest) return;
      pulseAtRest = false;
      if (reduce.matches) return;
      halo.classList.remove(s.pulse);
      void halo.offsetWidth;
      halo.classList.add(s.pulse);
    };
    const tick = (now: number) => {
      const dt = Math.min(0.032, Math.max(0, (now - last) / 1000));
      last = now;
      const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
      let live = false;
      for (const c of all) {
        for (let i = 0; i < n; i++) {
          c.vel += (STIFF * (c.to - c.x) - DAMP * c.vel) * h;
          c.x += c.vel * h;
        }
        if (Math.abs(c.to - c.x) < 0.02 && Math.abs(c.vel) < 0.5) { c.x = c.to; c.vel = 0; }
        else live = true;
      }
      paint();
      if (live) raf = requestAnimationFrame(tick);
      else { raf = 0; rest(); }
    };
    const run = () => {
      if (reduce.matches) {
        cancelAnimationFrame(raf);
        raf = 0;
        for (const c of all) { c.x = c.to; c.vel = 0; }
        paint();
        rest();
      } else if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const announce = () => {
      const v = Math.round(ch.v.to);
      knob.setAttribute("aria-valuenow", String(v));
      knob.setAttribute("aria-valuetext", `${v}%`);
    };

    /* pointer: the cut moves by the pointer's own travel, 1:1 */
    type Drag = { id: number; at: { x: number; y: number }; onKnob: boolean; moved: boolean; back: { v: number; g: number }; off: { x: number; y: number }; t: number; vv: number; vg: number };
    let drag: Drag | null = null;
    const pointer = (e: PointerEvent) => {
      const r = frame.getBoundingClientRect();
      return { x: e.clientX - r.left - size.w / 2, y: e.clientY - r.top - size.h / 2 };
    };
    const onDown = (e: PointerEvent) => {
      if (e.button || drag) return;
      const q = pointer(e);
      const H = handleAt(geom(ch.v.x, ch.a.x), ch.g.x);
      drag = {
        id: e.pointerId,
        at: q, onKnob: knob.contains(e.target as Node), moved: false,
        back: { v: ch.v.to, g: ch.g.to },
        off: { x: q.x - H.x - ch.ox.x, y: q.y - H.y - ch.oy.x },
        t: e.timeStamp, vv: 0, vg: 0,
      };
      /* catch the cut where it is, even mid-flight */
      for (const c of [ch.v, ch.g, ch.ox, ch.oy]) { c.to = c.x; c.vel = 0; }
      halo.classList.remove(s.pulse);
      pulseAtRest = false;
      frame.classList.add(s.drag);
      frame.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const q = pointer(e);
      if (Math.hypot(q.x - drag.at.x, q.y - drag.at.y) > 6) drag.moved = true;
      if (!drag.moved) return;
      const P = { x: q.x - drag.off.x, y: q.y - drag.off.y };
      const a = ch.a.x, Gm = geom(50, a);
      const v = clamp(100 * ((P.x * Gm.cs + P.y * Gm.sn) / Gm.L + 0.5), 0, 100);
      const H = handleAt(geom(v, a), P.x * Gm.dx + P.y * Gm.dy);
      const dt = (e.timeStamp - drag.t) / 1000;
      if (dt > 0) {
        drag.vv = 0.5 * drag.vv + 0.5 * ((v - ch.v.x) / dt);
        drag.vg = 0.5 * drag.vg + 0.5 * ((H.k - ch.g.x) / dt);
        drag.t = e.timeStamp;
      }
      ch.v.x = ch.v.to = v;
      ch.g.x = ch.g.to = H.k;
      ch.ox.x = ch.ox.to = rubber(P.x - H.x);
      ch.oy.x = ch.oy.to = rubber(P.y - H.y);
      paint();
    };
    const endDrag = (stamp: number, cancel: boolean) => {
      const d = drag!;
      drag = null;
      frame.classList.remove(s.drag);
      const still = cancel || stamp - d.t > 80;
      const vv = still ? 0 : clamp(d.vv, -600, 600), vg = still ? 0 : clamp(d.vg, -2400, 2400);
      /* keep the release velocity and let it carry the cut a little further */
      let target = cancel ? d.back.v : clamp(ch.v.x + vv * 0.14, 0, 100);
      /* a tap on the frame sends the cut to that point */
      const tapped = !cancel && !d.moved && !d.onKnob;
      if (tapped) {
        const Gm = geom(50, ch.a.x);
        target = clamp(100 * ((d.at.x * Gm.cs + d.at.y * Gm.sn) / Gm.L + 0.5), 0, 100);
      }
      const caught = !cancel && target !== 50 && Math.abs(target - 50) < SNAP_BAND;
      if (caught) target = 50;
      ch.v.to = target;
      ch.v.vel = vv;
      const Gt = geom(target, ch.a.to);
      ch.g.to = handleAt(Gt, cancel ? d.back.g : tapped ? d.at.x * Gt.dx + d.at.y * Gt.dy : ch.g.x + vg * 0.14).k;
      ch.g.vel = vg;
      ch.ox.to = ch.oy.to = 0;
      pulseAtRest = caught;
      announce();
      liveRef.current!.textContent = caught ? "Centered" : `${Math.round(target)}%`;
      run();
    };
    const onUp = (e: PointerEvent) => { if (drag && e.pointerId === drag.id) endDrag(e.timeStamp, false); };
    const onCancel = (e: PointerEvent) => { if (drag && e.pointerId === drag.id) endDrag(e.timeStamp, true); };

    /* keyboard */
    const onKey = (e: KeyboardEvent) => {
      const step = e.shiftKey ? 20 : 5;
      let v = ch.v.to;
      switch (e.key) {
        case "ArrowRight": case "ArrowUp": v += step; break;
        case "ArrowLeft": case "ArrowDown": v -= step; break;
        case "Home": v = 0; break;
        case "End": v = 100; break;
        case "Escape": if (drag) { e.preventDefault(); endDrag(e.timeStamp, true); } return;
        default: return;
      }
      e.preventDefault();
      if (drag) return;
      ch.v.to = clamp(v, 0, 100);
      announce();
      run();
    };
    const onPulseEnd = () => halo.classList.remove(s.pulse);

    frame.addEventListener("pointerdown", onDown);
    frame.addEventListener("pointermove", onMove);
    frame.addEventListener("pointerup", onUp);
    frame.addEventListener("pointercancel", onCancel);
    knob.addEventListener("keydown", onKey);
    halo.addEventListener("animationend", onPulseEnd);

    const ro = new ResizeObserver(() => {
      const r = frame.getBoundingClientRect();
      size.w = r.width;
      size.h = r.height;
      frame.style.setProperty("--dc-w", `${r.width}px`);
      frame.style.setProperty("--dc-h", `${r.height}px`);
      frame.style.setProperty("--dc-d", `${Math.ceil(Math.hypot(r.width, r.height)) + 2}px`);
      paint();
    });
    ro.observe(frame);

    api.current = {
      setSplit: (v) => { if (drag) return; ch.v.to = clamp(v, 0, 100); announce(); run(); },
      setAngle: (a) => { ch.a.to = clamp(a, -90, 90); run(); },
    };
    announce();

    return () => {
      api.current = null;
      cancelAnimationFrame(raf);
      ro.disconnect();
      frame.removeEventListener("pointerdown", onDown);
      frame.removeEventListener("pointermove", onMove);
      frame.removeEventListener("pointerup", onUp);
      frame.removeEventListener("pointercancel", onCancel);
      knob.removeEventListener("keydown", onKey);
      halo.removeEventListener("animationend", onPulseEnd);
    };
  }, []);

  /* props -> engine, skipping the first run */
  const prev = useRef({ split, angle });
  useEffect(() => {
    const p = prev.current;
    if (angle !== p.angle) api.current?.setAngle(angle);
    if (split !== p.split) api.current?.setSplit(split);
    prev.current = { split, angle };
  }, [split, angle]);

  return (
    <div className={className ? `${s.root} ${className}` : s.root}>
      <div className={s.frame} ref={frameRef}>
        <div className={s.scene}><span className={s.dot} /></div>
        <div className={s.mask} ref={maskRef}>
          <div className={s.pin} ref={pinRef}>
            <div className={s.centered}>
              <div className={`${s.scene} ${s.after}`}><span className={s.dot} /></div>
            </div>
          </div>
        </div>
        <div className={s.line} ref={lineRef} />
        <div className={s.grip} ref={gripRef}>
          <span className={s.halo} ref={haloRef} />
          <div className={s.knob} ref={knobRef} role="slider" tabIndex={0} aria-label="Compare split" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.min(100, Math.max(0, split)))}>
            <span className={s.glow} />
            <svg ref={glyphRef} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 12h16" /><path d="M8 8l-4 4 4 4" /><path d="M16 8l4 4-4 4" />
            </svg>
          </div>
        </div>
      </div>
      <div className={s.sr} ref={liveRef} aria-live="polite" />
    </div>
  );
}
