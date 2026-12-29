// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import "./VoidLens.css";
import "../../tokens.css";

export interface VoidLensProps {
  /** Diameter of the lens in pixels. */
  lens?: number;
  /** Called with the names of the selected records. */
  onSelect?: (names: string[]) => void;
  className?: string;
}

type Rec = { name: string; city: string; orders: number; x: number; y: number };

/* simulated clients, generated from a fixed seed, sorted by name */
const N = 3214;
function makeRecords(): Rec[] {
  let a = 36;
  const R = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const FIRST = "Ada Aiko Alba Amara Ana Andrés Anouk Bea Bruno Camila Carmen Dante Diego Elena Emil Farah Felix Gael Greta Hana Hugo Ines Iris Ivo Jade Joan Jonas Julia Kai Kenji Lara Leo Lina Luca Lucía Mara Mateo Mila Nadia Nico Noa Omar Otto Pablo Pia Quinn Rafa Rosa Ruth Sami Sara Sofía Teo Tomás Uma Vera Wren Xavi Yara Zoe".split(" ");
  const LAST = "Abe Alves Arce Bauer Beltrán Berg Campos Costa Cruz Dahl Díaz Duarte Ekström Flores Fuentes García Gil Hale Haas Ibarra Ito Jansen Kato Kim Lang León Lund Marín Meyer Mora Nagy Novak Ortiz Park Paredes Pérez Quiroga Reyes Rojas Sato Silva Sousa Tanaka Torres Ueda Varga Vidal Weber Yilmaz Zamora".split(" ");
  const CITY = "Monterrey Lisbon Osaka Bogotá Berlin Lima Austin Oslo Seoul Porto Quito Lyon Nairobi Denver Turin Mérida Busan Leeds Cusco Ghent".split(" ");
  return Array.from({ length: N }, () => {
    const name = FIRST[R() * FIRST.length | 0] + " " + LAST[R() * LAST.length | 0], city = CITY[R() * CITY.length | 0];
    return { name, city, orders: 1 + Math.floor(Math.pow(R(), 2.4) * 90), x: 0, y: 0 };
  }).sort((p, q) => p.name.localeCompare(q.name, "en") || p.city.localeCompare(q.city, "en"));
}

const ROW = 20;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
/* past a limit the lens follows at half speed and never goes further than 20px */
const band = (v: number, lo: number, hi: number) => {
  const o = v < lo ? lo - v : v > hi ? v - hi : 0, r = 20 * (1 - 1 / (o / 40 + 1));
  return v < lo ? lo - r : v > hi ? hi + r : v;
};

export function VoidLens({
  lens = 220,
  onSelect,
  className,
}: VoidLensProps) {
  const uid = useId();
  const recs = useMemo(makeRecords, []);
  const [center, setCenter] = useState(1607);
  const [lensD, setLensD] = useState(lens);
  const [sel, setSel] = useState<Set<number>>(() => new Set());
  const [fresh, setFresh] = useState(-1);
  const [pressed, setPressed] = useState(false);
  const [ready, setReady] = useState(false);
  const [say, setSay] = useState("");

  const rootRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<HTMLDivElement>(null);

  const eng = useRef({
    W: 0, H: 0, p: 8, cols: 1, ox: 0, d: lens,
    x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0,   /* lens position spring */
    s: 0.92, vs: 0, st: 1,                    /* lens scale spring */
    roll: 0, vroll: 0,                        /* row offset spring */
    dragging: false, raf: 0, last: 0, reduce: false, laid: false,
    center: 1607, sel, lens, ink: "#111111", accent: "#111111",
  });
  const e0 = eng.current;
  e0.sel = sel; e0.lens = lens;

  const aim = (k: number) => {
    const e = eng.current, r = recs[k], rad = e.d / 2;
    e.tx = clamp(r.x, rad, e.W - rad); e.ty = clamp(r.y, rad, e.H - rad);
  };
  const layout = () => {
    const e = eng.current, field = fieldRef.current, cv = cvRef.current;
    if (!field || !cv) return;
    const W = field.clientWidth, target = clamp(W * 0.7, 340, 520);
    const p = Math.sqrt(W * target / N), cols = Math.floor(W / p), H = Math.ceil(Math.ceil(N / cols) * p);
    e.W = W; e.H = H; e.p = p; e.cols = cols; e.ox = (W - cols * p) / 2;
    const dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.height = field.style.height = `${H}px`;
    recs.forEach((r, k) => { r.x = e.ox + (k % cols + 0.5) * p; r.y = (Math.floor(k / cols) + 0.5) * p; });
    e.d = clamp(e.lens, 140, Math.max(140, Math.min(W, H) * 0.8));
    setLensD(e.d);
    aim(e.center);
    e.x = e.tx; e.y = e.ty; e.vx = e.vy = 0;
    e.laid = true;
  };
  const nearest = (x: number, y: number) => {
    const e = eng.current, rows = Math.ceil(N / e.cols);
    const k = clamp(Math.floor(y / e.p), 0, rows - 1) * e.cols + clamp(Math.floor((x - e.ox) / e.p), 0, e.cols - 1);
    return Math.min(N - 1, k);
  };

  const frame = (now: number) => {
    const e = eng.current, cv = cvRef.current;
    e.raf = 0;
    if (!cv || !e.laid) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dt = e.last ? Math.min(0.032, (now - e.last) / 1000) : 0.016;
    e.last = now;
    let busy = e.dragging;
    if (e.reduce) { if (!e.dragging) { e.x = e.tx; e.y = e.ty; } e.s = e.st; e.roll = 0; e.vx = e.vy = e.vs = e.vroll = 0; }
    else {
      if (!e.dragging) {
        e.vx += (180 * (e.tx - e.x) - 19 * e.vx) * dt; e.x += e.vx * dt;
        e.vy += (180 * (e.ty - e.y) - 19 * e.vy) * dt; e.y += e.vy * dt;
        if (Math.hypot(e.tx - e.x, e.ty - e.y) < 0.1 && Math.hypot(e.vx, e.vy) < 2) { e.x = e.tx; e.y = e.ty; e.vx = e.vy = 0; } else busy = true;
      }
      e.vs += (320 * (e.st - e.s) - 18 * e.vs) * dt; e.s += e.vs * dt;
      if (Math.abs(e.st - e.s) < 0.0005 && Math.abs(e.vs) < 0.005) { e.s = e.st; e.vs = 0; } else busy = true;
      e.vroll += (260 * -e.roll - 26 * e.vroll) * dt; e.roll += e.vroll * dt;
      if (Math.abs(e.roll) < 0.1 && Math.abs(e.vroll) < 2) { e.roll = 0; e.vroll = 0; } else busy = true;
    }
    const le = lensRef.current, li = linesRef.current;
    if (le) le.style.transform = `translate(${e.x - e.d / 2}px,${e.y - e.d / 2}px) scale(${e.s})`;
    if (li) li.style.transform = `translateY(${e.roll}px)`;

    /* dots: the hole follows the lens, and dots near the rim bend outward */
    const rad = e.d / 2 * e.s, ring = rad * 0.8, dpr = cv.width / e.W;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, e.W, e.H);
    for (let pass = 0; pass < 2; pass++) {
      ctx.fillStyle = pass ? e.accent : e.ink;
      ctx.beginPath();
      for (let k = 0; k < N; k++) {
        if (e.sel.has(k) !== !!pass) continue;
        const r = recs[k], dx = r.x - e.x, dy = r.y - e.y, dd = Math.hypot(dx, dy);
        if (dd < rad + 1) continue;
        let x = r.x, y = r.y;
        if (dd < rad + ring) { const b = Math.pow(1 - (dd - rad) / ring, 2) * 7; x += dx / dd * b; y += dy / dd * b; }
        const rr = pass ? 2.2 : 0.85;
        ctx.moveTo(x + rr, y); ctx.arc(x, y, rr, 0, 6.2832);
      }
      ctx.fill();
    }
    if (busy) e.raf = requestAnimationFrame(frame); else e.last = 0;
  };
  const kick = () => { const e = eng.current; if (!e.raf) e.raf = requestAnimationFrame(frame); };

  useEffect(() => {
    const e = eng.current, field = fieldRef.current;
    e.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (rootRef.current) {
      const cs = getComputedStyle(rootRef.current);
      e.ink = cs.getPropertyValue("--vlens-ink").trim() || e.ink;
      e.accent = cs.getPropertyValue("--vlens-accent").trim() || e.accent;
    }
    layout();
    setReady(true);
    kick();
    let rw = field?.clientWidth ?? 0, ro: ResizeObserver | null = null;
    if (field && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => { const w = field.clientWidth; if (w === rw) return; rw = w; layout(); kick(); });
      ro.observe(field);
    }
    return () => { ro?.disconnect(); cancelAnimationFrame(e.raf); e.raf = 0; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* lens size from the prop: the scale spring carries the lens from the old size to the new one */
  useEffect(() => {
    const e = eng.current;
    if (!e.laid) return;
    const d = clamp(lens, 140, Math.max(140, Math.min(e.W, e.H) * 0.8));
    if (d === e.d) return;
    e.s *= e.d / d; e.d = d;
    setLensD(d);
    aim(e.center);
    kick();
  }, [lens]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { kick(); }, [sel]); // eslint-disable-line react-hooks/exhaustive-deps

  /* center a record: the lens springs to it from wherever it is, with the speed it has */
  const go = (k: number) => {
    const e = eng.current;
    if (k !== e.center) {
      e.roll = clamp(e.roll + Math.sign(k - e.center) * ROW, -30, 30);
      e.center = k; setCenter(k); setFresh(-1);
    }
    aim(k);
    kick();
  };
  const toggle = (k: number) => {
    const next = new Set(sel);
    if (next.has(k)) next.delete(k); else next.add(k);
    setSel(next); setFresh(next.has(k) ? k : -1);
    setSay(`${recs[k].name} ${next.has(k) ? "selected" : "unselected"}`);
    onSelect?.(Array.from(next).sort((p, q) => p - q).map(j => recs[j].name));
  };

  const onKey = (ev: KeyboardEvent<HTMLDivElement>) => {
    const k = ev.key, c = eng.current.center, to = (n: number) => go(clamp(c + n, 0, N - 1));
    if (k === "ArrowDown" || k === "ArrowRight") to(1);
    else if (k === "ArrowUp" || k === "ArrowLeft") to(-1);
    else if (k === "PageDown") to(10);
    else if (k === "PageUp") to(-10);
    else if (k === "Home") to(-N);
    else if (k === "End") to(N);
    else if (k === "Enter" || k === " ") toggle(c);
    else return;
    ev.preventDefault();
  };

  /* drag: 1:1 with the pointer, rubber band at the edges, release keeps the speed */
  const drag = useRef<null | { ox: number; oy: number; sx: number; sy: number; px: number; py: number; pt: number; moved: boolean; line: number | null; inside: boolean; touch: boolean }>(null);
  const local = (ev: ReactPointerEvent) => { const b = fieldRef.current!.getBoundingClientRect(); return [ev.clientX - b.left, ev.clientY - b.top]; };
  const onDown = (ev: ReactPointerEvent<HTMLDivElement>) => {
    if (ev.button > 0) return;
    const e = eng.current, [x, y] = local(ev);
    const inside = Math.hypot(x - e.x, y - e.y) < e.d / 2;
    const lineEl = (ev.target as HTMLElement).closest("[data-i]") as HTMLElement | null;
    const touch = ev.pointerType !== "mouse";
    /* a finger picks the closest row, not the 20px line it lands on */
    const line = touch && inside ? clamp(e.center + Math.round((y - e.y) / ROW), 0, N - 1) : lineEl ? Number(lineEl.dataset.i) : null;
    drag.current = { ox: 0, oy: 0, sx: x, sy: y, px: x, py: y, pt: ev.timeStamp, moved: false, line, inside, touch };
    if (inside) { e.st = 0.97; setPressed(true); kick(); }
    ev.currentTarget.setPointerCapture(ev.pointerId);
  };
  const onMove = (ev: ReactPointerEvent<HTMLDivElement>) => {
    const e = eng.current, d = drag.current;
    if (!d) return;
    const [x, y] = local(ev);
    if (!d.moved) {
      if (Math.hypot(x - d.sx, y - d.sy) < (d.touch ? 8 : 4)) return;
      /* a vertical swipe belongs to the page */
      if (d.touch && Math.abs(y - d.sy) > Math.abs(x - d.sx)) return;
      d.moved = true; e.dragging = true; e.vx = e.vy = 0;
      d.ox = e.x - x; d.oy = e.y - y;
      if (!d.inside) { e.st = 0.97; setPressed(true); }
    }
    const dt = Math.max(1, ev.timeStamp - d.pt) / 1000;
    e.vx = e.vx * 0.6 + (x - d.px) / dt * 0.4; e.vy = e.vy * 0.6 + (y - d.py) / dt * 0.4;
    d.px = x; d.py = y; d.pt = ev.timeStamp;
    const rad = e.d / 2;
    e.x = band(x + d.ox, rad, e.W - rad); e.y = band(y + d.oy, rad, e.H - rad);
    const k = nearest(e.x, e.y);
    if (k !== e.center) { e.roll = clamp(e.roll + Math.sign(k - e.center) * ROW, -30, 30); e.center = k; setCenter(k); setFresh(-1); }
    kick();
  };
  const onUp = (ev: ReactPointerEvent<HTMLDivElement>) => {
    const e = eng.current, d = drag.current;
    if (!d) return;
    drag.current = null;
    e.st = 1; setPressed(false);
    if (!d.moved && ev.type === "pointercancel") { kick(); return; }
    if (d.moved) {
      e.dragging = false;
      if (ev.timeStamp - d.pt > 80 || ev.type === "pointercancel") e.vx = e.vy = 0;
      e.vx = clamp(e.vx, -2400, 2400); e.vy = clamp(e.vy, -2400, 2400);
      go(nearest(clamp(e.x + e.vx * 0.1, 0, e.W), clamp(e.y + e.vy * 0.1, 0, e.H)));
    } else if (d.line !== null) { if (d.line === e.center) toggle(d.line); else go(d.line); }
    else if (!d.inside) go(nearest(d.sx, d.sy));
    kick();
  };

  /* rows inside the lens: as many as fit the circle */
  const half = Math.floor((lensD / 2 - 14) / ROW);
  const rows: { k: number; o: number; top: number; max: number }[] = [];
  for (let o = -half; o <= half; o++) {
    const k = center + o;
    if (k < 0 || k >= N) continue;
    const chord = 2 * Math.sqrt(Math.max(0, (lensD / 2) ** 2 - (Math.abs(o) * ROW + 10) ** 2)) - 18;
    if (chord < 40) continue;
    rows.push({ k, o, top: lensD / 2 + o * ROW - 10, max: chord });
  }

  return (
    <div ref={rootRef} className={className ? `maito-void-lens-root ${className}` : "maito-void-lens-root"}>
      <p className="maito-void-lens-now" aria-hidden="true"><b>{recs[center].name}</b><span>{recs[center].city} · {recs[center].orders} {recs[center].orders === 1 ? "order" : "orders"}</span></p>
      <div ref={fieldRef} className="maito-void-lens-f" role="listbox" tabIndex={0} aria-label="Clients" aria-multiselectable="true"
        aria-activedescendant={`${uid}-o${center}`}
        onKeyDown={onKey} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <canvas ref={cvRef} className="maito-void-lens-dots" aria-hidden="true" />
        <div ref={lensRef} className={`maito-void-lens-lens${ready ? " maito-void-lens-ready" : ""}${pressed ? " maito-void-lens-pressed" : ""}`} style={{ width: lensD, height: lensD }}>
          <div className="maito-void-lens-disc">
            <div className="maito-void-lens-clip">
              <div ref={linesRef} className="maito-void-lens-lines">
                {rows.map(({ k, o, top, max }) => {
                  const r = recs[k];
                  return (
                    <div key={k} id={`${uid}-o${k}`} data-i={k} role="option" aria-selected={sel.has(k)}
                      className={`maito-void-lens-o${o ? "" : " maito-void-lens-c"}${k === fresh ? " maito-void-lens-pop" : ""}`}
                      style={{ top, maxWidth: max, opacity: 1 - Math.abs(o) / (half + 1) * 0.6 }}>
                      {r.name}<span className="maito-void-lens-city"> · {r.city}{o ? "" : ` · ${r.orders}`}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="maito-void-lens-bar">
        <button type="button" aria-label="Previous client" onClick={() => go(Math.max(0, center - 1))}>‹</button>
        <button type="button" aria-pressed={sel.has(center)} onClick={() => toggle(center)}>{sel.has(center) ? "Selected ✓" : "Select"}</button>
        <button type="button" aria-label="Next client" onClick={() => go(Math.min(N - 1, center + 1))}>›</button>
      </div>
      <p className="maito-void-lens-sr" aria-live="polite">{say}</p>
    </div>
  );
}
