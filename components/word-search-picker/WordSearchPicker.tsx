// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./WordSearchPicker.css";
import "../../tokens.css";

const NOISE = "UNMJQ8TAZHN1XFYJ9";
const SAMPLE = "Mexico, Malta, Morocco, Norway, Peru, Portugal, Japan, Kenya";
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const title = (s: string) => s[0] + s.slice(1).toLowerCase();
const clean = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, "");
const cls = (n: string) => `maito-word-search-picker-${n}`;
type Vars = CSSProperties & Record<`--${string}`, string>;
/* one ring per row: its two edges in cell units, each on its own spring */
type Ring = { lo: number; hi: number; vlo: number; vhi: number; tlo: number; thi: number; damp: number; live: boolean };

export interface WordSearchPickerProps {
  mode?: "multi" | "single";
  options?: string;
  cols?: number;
  label?: string;
}

export function WordSearchPicker({ mode = "multi", options = "Mexico, Malta, Morocco, Norway, Peru, Portugal, Japan, Kenya", cols = 10, label = "Countries" }: WordSearchPickerProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const width = Math.max(6, Math.min(14, Math.round(cols)));
  const rows = useMemo(() => {
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const names = (options || SAMPLE).split(",").map(clean).filter(Boolean).map(n => n.slice(0, width)).slice(0, 10);
    return names.map(name => ({ name, cells: Array.from({ length: width }, (_, c) => (c < name.length ? name[c] : NOISE[Math.floor(rnd() * NOISE.length)])) }));
  }, [options, width]);

  const [chosen, setChosen] = useState<number[]>([]);
  const [tracing, setTracing] = useState(-1);
  const [focus, setFocus] = useState(0);
  const [live, setLive] = useState("");
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ringRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const rings = useRef<Ring[]>([]);
  const raf = useRef(0);
  const last = useRef(0);
  const drag = useRef<{ r: number; c0: number; x0: number; x: number; t: number; v: number; moved: boolean } | null>(null);
  const multi = mode === "multi";

  const ring = (i: number) => (rings.current[i] ??= { lo: 0, hi: 1, vlo: 0, vhi: 0, tlo: 0, thi: 1, damp: 20, live: false });
  const paint = (i: number) => {
    const el = ringRefs.current[i], s = rings.current[i];
    if (!el || !s) return;
    const w = Math.max(0.05, s.hi - s.lo);
    (el.children[0] as HTMLElement).style.transform = `translateX(${s.lo * 100}%) scaleX(${w})`;
    (el.children[1] as HTMLElement).style.transform = `translateX(${s.lo * 100}%)`;
    (el.children[2] as HTMLElement).style.transform = `translateX(${(s.lo + w) * 100}%)`;
  };
  const tick = (now: number) => {
    const dt = Math.min(0.032, (now - last.current) / 1000 || 0.016);
    last.current = now;
    let busy = false;
    rings.current.forEach((s, i) => {
      if (!s || !s.live) return;
      s.vlo += (-260 * (s.lo - s.tlo) - s.damp * s.vlo) * dt; s.lo += s.vlo * dt;
      s.vhi += (-260 * (s.hi - s.thi) - s.damp * s.vhi) * dt; s.hi += s.vhi * dt;
      if (Math.abs(s.lo - s.tlo) + Math.abs(s.hi - s.thi) < 0.004 && Math.abs(s.vlo) + Math.abs(s.vhi) < 0.05) {
        s.lo = s.tlo; s.hi = s.thi; s.vlo = s.vhi = 0; s.live = false;
      } else busy = true;
      paint(i);
    });
    raf.current = busy ? requestAnimationFrame(tick) : 0;
  };
  /* send a ring to new edges; it leaves from wherever it is, with the speed it has */
  const send = (i: number, tlo: number, thi: number, damp: number) => {
    const s = ring(i);
    s.tlo = tlo; s.thi = thi; s.damp = damp;
    if (reduced()) { s.lo = tlo; s.hi = thi; s.vlo = s.vhi = 0; s.live = false; paint(i); return; }
    s.live = true;
    if (!raf.current) { last.current = performance.now(); raf.current = requestAnimationFrame(tick); }
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  useEffect(() => { rings.current = []; setChosen([]); setTracing(-1); setFocus(0); setLive(""); }, [rows]);
  useEffect(() => {
    if (multi) return;
    setChosen(c => { c.slice(0, -1).forEach(i => send(i, 0, 1, 32)); return c.length > 1 ? c.slice(-1) : c; });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [multi]);

  function toggle(i: number) {
    const row = rows[i];
    if (!row) return;
    if (chosen.includes(i)) {
      send(i, 0, 1, 32);
      setChosen(c => c.filter(x => x !== i));
      setLive(`${title(row.name)} removed`);
      return;
    }
    if (!multi) chosen.forEach(x => send(x, 0, 1, 32));
    send(i, 0, row.name.length, 20);
    setChosen(c => (multi ? [...c, i] : [i]));
    setLive(`${title(row.name)} chosen`);
  }

  const at = (r: number, clientX: number) => {
    const b = rowRefs.current[r]?.getBoundingClientRect();
    return b && b.width ? (clientX - b.left) / (b.width / width) : 0;
  };
  /* past either end the trace stretches less and less, never more than a cell */
  const soft = (d: number) => d / (1 + d);
  const band = (x: number) => (x < 0 ? -soft(-x * 0.5) : x > width ? width + soft((x - width) * 0.5) : x);

  const onDown = (e: PointerEvent<HTMLDivElement>, r: number) => {
    if (e.button !== 0) return;
    const x = at(r, e.clientX), c0 = Math.max(0, Math.min(width - 1, Math.floor(x)));
    drag.current = { r, c0, x0: x, x, t: e.timeStamp, v: 0, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    setFocus(r);
    if (chosen.includes(r)) return;
    const s = ring(r);
    s.lo = c0; s.hi = c0 + 1; s.vlo = s.vhi = 0; s.live = false;
    paint(r);
    setTracing(r);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || chosen.includes(d.r)) return;
    const x = band(at(d.r, e.clientX)), dt = (e.timeStamp - d.t) / 1000;
    if (dt > 0) d.v = d.v * 0.4 + ((x - d.x) / dt) * 0.6;
    d.x = x; d.t = e.timeStamp;
    if (Math.abs(x - d.x0) > 0.2) d.moved = true;
    const s = ring(d.r);
    s.lo = Math.min(d.c0, x); s.hi = Math.max(d.c0 + 1, x); s.live = false;
    paint(d.r);
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    setTracing(-1);
    if (chosen.includes(d.r)) { if (!d.moved) toggle(d.r); return; }
    const s = ring(d.r), len = rows[d.r].name.length;
    const v = Math.max(-30, Math.min(30, d.v));
    if (d.moved) { s.vlo = d.x < d.c0 ? v : 0; s.vhi = d.x > d.c0 + 1 ? v : 0; }
    if (!d.moved || (s.lo <= 0.6 && s.hi >= len - 0.6)) toggle(d.r);
    else send(d.r, d.c0, d.c0 + 1, 26);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>, r: number) => {
    const n = rows.length;
    const to = e.key === "ArrowDown" ? (r + 1) % n : e.key === "ArrowUp" ? (r - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to >= 0) { e.preventDefault(); setFocus(to); rowRefs.current[to]?.focus(); return; }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!chosen.includes(r)) { const s = ring(r); if (!s.live) { s.lo = 0; s.hi = 1; paint(r); } }
      toggle(r);
    }
  };

  return (
    <div className={cls("root")}>
      <div id={`${uid}-grid`} className={cls("grid")} role="listbox" aria-label={label} aria-multiselectable={multi}
        style={{ "--wsp-cols": String(width) } as Vars}>
        {rows.map((r, ri) => {
          const on = chosen.includes(ri);
          return (
            <div key={ri} id={`${uid}-opt-${ri}`} ref={el => { rowRefs.current[ri] = el; }}
              className={[cls("row"), on && cls("taken"), (on || tracing === ri) && cls("on")].filter(Boolean).join(" ")}
              role="option" aria-label={title(r.name)} aria-selected={on} tabIndex={focus === ri ? 0 : -1}
              onKeyDown={e => onKey(e, ri)} onFocus={() => setFocus(ri)}
              onPointerDown={e => onDown(e, ri)} onPointerMove={onMove} onPointerUp={onUp}
              onPointerCancel={() => { const d = drag.current; drag.current = null; setTracing(-1); if (d && !chosen.includes(d.r)) send(d.r, d.c0, d.c0 + 1, 26); }}>
              <span className={cls("ring")} ref={el => { ringRefs.current[ri] = el; }} aria-hidden="true">
                <span className={cls("mid")} />
                <span className={cls("end")}><span className={cls("cap-a")} /></span>
                <span className={cls("end")}><span className={cls("cap-b")} /></span>
              </span>
              {r.cells.map((ch, c) => (
                <span key={c} aria-hidden="true" data-ch={ch}
                  className={c < r.name.length ? `${cls("c")} ${cls("w")}` : `${cls("c")} ${cls("n")}`}
                  style={{ "--wsp-i": String(c) } as Vars}>
                  <span className={cls("g")}>{ch}</span>
                </span>
              ))}
            </div>
          );
        })}
      </div>
      <div className={cls("sr")} aria-live="polite">{live}</div>
    </div>
  );
}
