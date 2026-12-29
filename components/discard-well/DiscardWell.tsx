// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import "./DiscardWell.css";
import "../../tokens.css";

export type WellFile = { name: string; size: string };
export type DiscardWellVariant = "well" | "inline";

export interface DiscardWellProps {
  files?: WellFile[];
  /** A large well under the file, or a small inline one. */
  variant?: DiscardWellVariant;
  /** Increase this number to bring every file back. */
  restore?: number;
  ariaLabel?: string;
  className?: string;
}

export const DEFAULT_FILES: WellFile[] = [
  { name: "Proposal_v3.pdf", size: "2.4 MB" },
  { name: "Q4-budget.xlsx", size: "860 KB" },
  { name: "offsite.jpg", size: "3.1 MB" },
  { name: "call-notes.md", size: "12 KB" },
  { name: "logo-final.svg", size: "48 KB" },
  { name: "invoice-0412.pdf", size: "210 KB" },
];

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const band = (v: number, min: number, max: number) => (v < min ? min + (v - min) * 0.3 : v > max ? max + (v - max) * 0.3 : v);

type Mode = "rest" | "drag" | "spring" | "swallow";
type Bins = { queue: number[]; bin: number[]; prev: number };

export function DiscardWell({
  files = DEFAULT_FILES,
  variant = "well",
  restore = 0,
  ariaLabel = "Discard well",
  className,
}: DiscardWellProps) {
  const [st, setSt] = useState<Bins>(() => ({ queue: files.map((_, i) => i), bin: [], prev: 0 }));
  const [say, setSay] = useState("");
  const slotRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLButtonElement>(null);
  const wellRef = useRef<HTMLButtonElement>(null);
  const auroraRef = useRef<HTMLSpanElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const stRef = useRef(st);
  stRef.current = st;

  const eng = useRef({
    mode: "rest" as Mode, x: 0, y: 0, s: 1, vx: 0, vy: 0, vs: 0, tx: 0, ty: 0, ts: 1,
    p: 0, over: false, raf: 0, last: 0, reduce: false, enter: "drop" as "drop" | "emerge", skipClick: false, refocus: false,
    ptr: null as null | { id: number; sx: number; sy: number; ox: number; oy: number; moved: boolean; lift: number; lx: number; ly: number; lt: number; minX: number; maxX: number; minY: number; maxY: number },
  });

  /* centre of the well, measured from the file's resting place */
  const wellOffset = () => {
    const a = slotRef.current?.getBoundingClientRect(), b = wellRef.current?.getBoundingClientRect();
    if (!a || !b) return [0, 0, 0];
    return [b.left + b.width / 2 - a.left - a.width / 2, b.top + b.height / 2 - a.top - a.height / 2, b.width];
  };
  const reach = () => {
    const e = eng.current, [wx, wy, d] = wellOffset(), dist = Math.hypot(e.x - wx, e.y - wy), hit = Math.max(d * 0.6, 44);
    e.over = dist < hit;
    return clamp(1 - (dist - hit) / 140, 0, 1);
  };

  const gulp = (inward: boolean) => {
    if (eng.current.reduce) return;
    const a = inward ? [1, 0.93, 1.05, 1] : [1, 1.05, 0.97, 1];
    wellRef.current?.animate(a.map((v, i) => ({ transform: `scale(${v})`, offset: [0, 0.3, 0.66, 1][i] })), { duration: 480, easing: "cubic-bezier(.22,1,.36,1)" });
    if (inward) auroraRef.current?.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 820, easing: "ease-in-out" });
  };

  const commit = () => {
    const e = eng.current, s = stRef.current, i = s.queue[0];
    e.mode = "spring"; e.enter = "drop";
    if (i === undefined) return;
    e.refocus = s.queue.length === 1 && document.activeElement === chipRef.current;
    setSt({ queue: s.queue.slice(1), bin: [...s.bin, i], prev: s.bin.length });
    setSay(`${files[i]?.name ?? "File"} discarded.`);
    gulp(true);
  };

  const frame = (now: number) => {
    const e = eng.current, chip = chipRef.current;
    e.raf = 0;
    const dt = clamp((now - e.last) / 1000, 0.001, 0.032);
    e.last = now;
    let busy = false;
    if (e.mode === "spring" || e.mode === "swallow") {
      const k = e.mode === "swallow" ? 420 : 260, c = e.mode === "swallow" ? 40 : 20;
      if (e.reduce) { e.x = e.tx; e.y = e.ty; e.s = e.ts; e.vx = e.vy = e.vs = 0; }
      else {
        e.vx += (k * (e.tx - e.x) - c * e.vx) * dt; e.x += e.vx * dt;
        e.vy += (k * (e.ty - e.y) - c * e.vy) * dt; e.y += e.vy * dt;
        e.vs += (k * (e.ts - e.s) - c * e.vs) * dt; e.s = Math.max(0, e.s + e.vs * dt);
      }
      const far = Math.hypot(e.tx - e.x, e.ty - e.y), fast = Math.hypot(e.vx, e.vy);
      if (e.mode === "swallow") {
        if (far < 8 && e.s < 0.3) commit(); else busy = true;
      } else if (far < 0.3 && fast < 4 && Math.abs(e.ts - e.s) < 0.004 && Math.abs(e.vs) < 0.05) {
        e.x = e.tx; e.y = e.ty; e.s = e.ts; e.vx = e.vy = e.vs = 0; e.mode = "rest";
      } else busy = true;
    }
    const pt = e.mode === "drag" ? reach() : e.mode === "swallow" ? 1 : 0;
    if (e.mode === "drag") e.s = 1 - 0.22 * pt;
    e.p = e.reduce ? pt : e.p + (pt - e.p) * (1 - Math.exp(-dt * 14));
    if (Math.abs(pt - e.p) > 0.004) busy = true; else e.p = pt;
    wellRef.current?.style.setProperty("--dw-p", e.p.toFixed(3));
    if (chip) {
      const rest = e.mode === "rest";
      chip.style.transform = rest ? "" : `translate3d(${e.x.toFixed(2)}px,${e.y.toFixed(2)}px,0) scale(${e.s.toFixed(3)})`;
      chip.style.opacity = rest ? "" : clamp((e.s - 0.2) / 0.35, 0, 1).toFixed(3);
    }
    if (busy) e.raf = requestAnimationFrame(frame);
  };
  const kick = () => { const e = eng.current; if (!e.raf) { e.last = performance.now() - 16; e.raf = requestAnimationFrame(frame); } };

  useEffect(() => {
    const e = eng.current;
    e.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => { cancelAnimationFrame(e.raf); e.raf = 0; };
  }, []);

  /* a new file takes the place: it drops in, or climbs back out of the well */
  const head = st.queue[0];
  const firstHead = useRef(true);
  useEffect(() => {
    if (firstHead.current) { firstHead.current = false; return; }
    const e = eng.current;
    if (head === undefined) { if (e.refocus) wellRef.current?.focus(); e.refocus = false; return; }
    if (e.enter === "emerge") { const [wx, wy] = wellOffset(); e.x = wx; e.y = wy; e.s = 0.2; }
    else { e.x = 0; e.y = -12; e.s = 0.6; }
    e.vx = e.vy = e.vs = 0; e.tx = 0; e.ty = 0; e.ts = 1; e.mode = "spring"; e.ptr = null;
    kick();
  }, [head]); // eslint-disable-line react-hooks/exhaustive-deps

  const firstRestore = useRef(true);
  useEffect(() => {
    if (firstRestore.current) { firstRestore.current = false; return; }
    const s = stRef.current;
    if (!s.bin.length) return;
    eng.current.enter = "emerge";
    setSt({ queue: [...s.queue, ...s.bin].sort((a, b) => a - b), bin: [], prev: s.bin.length });
    setSay("All files restored.");
    gulp(false);
  }, [restore]); // eslint-disable-line react-hooks/exhaustive-deps

  const swallow = () => {
    const e = eng.current, [wx, wy] = wellOffset();
    if (stRef.current.queue[0] === undefined) return;
    e.tx = wx; e.ty = wy; e.ts = 0.12; e.mode = "swallow";
    kick();
  };
  const release = () => { const e = eng.current; e.tx = 0; e.ty = 0; e.ts = 1; e.mode = "spring"; kick(); };

  const recover = () => {
    const e = eng.current, s = stRef.current, i = s.bin[s.bin.length - 1];
    if (i === undefined || e.mode === "drag") return;
    e.enter = "emerge";
    setSt({ queue: [i, ...s.queue], bin: s.bin.slice(0, -1), prev: s.bin.length });
    setSay(`${files[i]?.name ?? "File"} restored.`);
    gulp(false);
  };

  const onDown = (ev: ReactPointerEvent<HTMLButtonElement>) => {
    if (ev.button) return;
    const e = eng.current, r = rootRef.current?.getBoundingClientRect(), a = slotRef.current?.getBoundingClientRect();
    if (!r || !a) return;
    e.ptr = { id: ev.pointerId, sx: ev.clientX, sy: ev.clientY, ox: e.x, oy: e.y, moved: false, lift: ev.pointerType === "mouse" ? 0 : 44, lx: e.x, ly: e.y, lt: ev.timeStamp,
      minX: r.left - a.left, maxX: r.right - a.right, minY: r.top - a.top, maxY: r.bottom - a.bottom };
    ev.currentTarget.setPointerCapture(ev.pointerId);
  };
  const onMove = (ev: ReactPointerEvent<HTMLButtonElement>) => {
    const e = eng.current, p = e.ptr;
    if (!p || ev.pointerId !== p.id) return;
    const dx = ev.clientX - p.sx, dy = ev.clientY - p.sy;
    if (!p.moved) { if (Math.hypot(dx, dy) < 4) return; p.moved = true; e.mode = "drag"; }
    e.x = band(p.ox + dx, p.minX, p.maxX);
    /* under a finger the file rides above the touch point so its name stays readable */
    e.y = band(p.oy + dy - p.lift, p.minY, p.maxY);
    const dt = Math.max(1, ev.timeStamp - p.lt) / 1000;
    e.vx = clamp(0.6 * ((e.x - p.lx) / dt) + 0.4 * e.vx, -2400, 2400);
    e.vy = clamp(0.6 * ((e.y - p.ly) / dt) + 0.4 * e.vy, -2400, 2400);
    p.lx = e.x; p.ly = e.y; p.lt = ev.timeStamp;
    reach();
    kick();
  };
  const onUp = (ev: ReactPointerEvent<HTMLButtonElement>) => {
    const e = eng.current, p = e.ptr;
    if (!p || ev.pointerId !== p.id) return;
    e.ptr = null;
    if (!p.moved) return;
    e.skipClick = true;
    window.setTimeout(() => { e.skipClick = false; }, 0);
    if (ev.type === "pointerup" && e.over) swallow(); else release();
  };
  const onClick = () => { const e = eng.current; if (e.skipClick) { e.skipClick = false; return; } swallow(); };
  const onKey = (ev: KeyboardEvent<HTMLButtonElement>) => {
    if (ev.key === "Delete" || ev.key === "Backspace") { ev.preventDefault(); swallow(); }
  };

  const n = st.bin.length, f = head === undefined ? undefined : files[head];
  const step = 360 / Math.max(n, 12);

  return (
    <div ref={rootRef} role="group" aria-label={ariaLabel} className={["maito-discard-well-root", variant === "inline" ? "maito-discard-well-inline" : "", className ?? ""].filter(Boolean).join(" ")}>
      <div ref={slotRef} className="maito-discard-well-slot">
        <button
          ref={chipRef}
          type="button"
          className="maito-discard-well-chip"
          hidden={!f}
          aria-label={`Discard ${f?.name ?? "file"}`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onClick={onClick}
          onKeyDown={onKey}
        >
          <span className="maito-discard-well-face">
            <span className="maito-discard-well-grip" aria-hidden="true" />
            <span className="maito-discard-well-name">{f?.name}</span>
            <span className="maito-discard-well-size">{f?.size}</span>
          </span>
        </button>
      </div>
      <button ref={wellRef} type="button" className="maito-discard-well-well" aria-label={`${n} discarded, restore last`} aria-disabled={n === 0} onClick={recover}>
        <span ref={auroraRef} className="maito-discard-well-aurora" aria-hidden="true" />
        <span className="maito-discard-well-beads" aria-hidden="true">
          {st.bin.map((i, k) => (
            <span key={i} className="maito-discard-well-bead" style={{ "--dw-a": `${(n - 1 - k) * step}deg` } as CSSProperties}>
              <span className={k === n - 1 ? "maito-discard-well-dot maito-discard-well-latest" : "maito-discard-well-dot"} />
            </span>
          ))}
        </span>
        <span className="maito-discard-well-hole" aria-hidden="true" />
        <span className="maito-discard-well-count" data-dir={n >= st.prev ? "up" : "down"} aria-hidden="true">
          {n !== st.prev && <span key={`o${st.prev}-${n}`} className="maito-discard-well-out">{st.prev}</span>}
          <span key={`i${st.prev}-${n}`} className={n !== st.prev ? "maito-discard-well-in" : undefined}>{n}</span>
        </span>
      </button>
      <p className="maito-discard-well-sr" aria-live="polite">{say}</p>
    </div>
  );
}
