// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef } from "react";
import "./IndexRearranger.css";
import "../../tokens.css";

const p = "maito-index-rearranger-";
const C = Math.sqrt(3) / 2, PITCH = 66, A = 20, W = C * A, H = A / 2, HMAX = 28, HMIN = 8;
/* simulated data: one label per slot, 16 covers the 4 × 4 grid */
export const DEFAULT_TASKS = ["Logo", "Pricing", "Onboarding", "Bug triage", "Release notes", "Billing", "Search", "Dark mode", "Invoices", "Analytics", "Mobile nav", "Emails", "Permissions", "API docs", "Caching", "Webhooks"];
const FEEDBACK = "cubic-bezier(.22,1,.36,1)";

type Engine = { shuffle: () => void; destroy: () => void };
type Flight = { el: HTMLDivElement; x: number; y: number; vx: number; vy: number };

const esc = (t: string) => t.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]!);
const PTS = (arr: number[][]) => arr.map((q) => q.join(",")).join(" ");
const prism = (grad: string) =>
  `<g transform="translate(28 42)">` +
  `<g transform="skewY(30)"><rect class="${p}side ${p}sl" x="${-W}" y="${H - 1}" width="${W}" height="1"/>` +
  `<rect class="${p}side ${p}aur" fill="url(#${grad})" x="${-W}" y="${H - 1}" width="${W}" height="1"/></g>` +
  `<g transform="skewY(-30)"><rect class="${p}side ${p}sr" x="0" y="${H - 1}" width="${W}" height="1"/>` +
  `<rect class="${p}side ${p}aur" fill="url(#${grad})" x="0" y="${H - 1}" width="${W}" height="1"/></g>` +
  `<g class="${p}top"><polygon class="${p}tf" points="${PTS([[0, -H], [W, 0], [0, H], [-W, 0]])}"/>` +
  `<g transform="matrix(${C},.5,${-C},.5,0,0)"><text class="${p}dig ${p}out"></text><text class="${p}dig ${p}in"></text></g></g></g>`;

function createGrid(root: HTMLElement, n: number, uid: string, tasks: string[]): Engine {
  const name = (id: number) => tasks[id] ?? DEFAULT_TASKS[id] ?? "";
  const q = <T extends Element>(r: string) => root.querySelector(`[data-r="${r}"]`) as T;
  const reduce = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const grid = q<HTMLDivElement>("grid"), live = q<HTMLElement>("live");
  const count = n * n, MAX = (n - 1) * PITCH;
  let order = [...Array(count).keys()];
  const say = (t: string) => { live.textContent = t; };
  const idOf = (el: HTMLElement) => +el.dataset.id!;
  const cellXY = (i: number) => [(i % n) * PITCH, Math.floor(i / n) * PITCH];
  const heightOf = (pr: number) => HMAX - ((HMAX - HMIN) * pr) / (count - 1);
  const band = (v: number): number => (v < 0 ? -band(-v) : v / (1 + v / 90) * 0.6);
  const rubber = (v: number) => (v < 0 ? band(v) : v > MAX ? MAX + band(v - MAX) : v);
  const els = new Map<number, HTMLDivElement>();
  const flights = new Map<number, Flight>();
  let focusIdx = 0, raf = 0, last = 0;

  grid.innerHTML = "";
  const rows = [...Array(n)].map(() => { const r = document.createElement("div"); r.className = `${p}row`; r.setAttribute("role", "row"); grid.appendChild(r); return r; });

  function move(id: number, to: number) {
    const from = order.indexOf(id);
    to = Math.max(0, Math.min(count - 1, to));
    if (from === to) return false;
    order.splice(from, 1); order.splice(to, 0, id);
    paint(to);
    return true;
  }
  function shuffle() {
    for (let i = count - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    paint(0, true);
    say("Shuffled");
  }

  function itemEl(id: number) {
    let el = els.get(id);
    if (el) return el;
    el = document.createElement("div");
    el.className = `${p}item`; el.id = `${uid}-${id}`;
    el.setAttribute("role", "gridcell"); el.tabIndex = -1;
    el.innerHTML = `<div class="${p}lift"><svg viewBox="0 0 56 52" aria-hidden="true">${prism(`${uid}-g`)}</svg><div class="${p}lbl">${esc(name(id))}</div></div>`;
    el.dataset.id = String(id);
    wire(el);
    grid.appendChild(el); els.set(id, el);
    return el;
  }

  /* numbers roll along the top face, up when the rank improves */
  function roll(el: HTMLElement, next: string, delay: number) {
    const dIn = el.querySelector(`.${p}in`) as SVGTextElement, dOut = el.querySelector(`.${p}out`) as SVGTextElement;
    const prev = dIn.textContent ?? "";
    if (prev === next) return;
    dIn.textContent = next;
    if (reduce || !prev || !dIn.animate) return;
    const dir = +next < +prev ? 1 : -1, opt = { duration: 300, delay, easing: FEEDBACK, fill: "backwards" as const };
    dOut.textContent = prev;
    dIn.animate([{ opacity: 0, transform: `translateY(${dir * 9}px)` }, { opacity: 1, transform: "none" }], opt);
    dOut.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateY(${dir * -9}px)` }], opt);
  }

  function paint(origin = 0, hop = false) {
    const ox = origin % n, oy = Math.floor(origin / n);
    order.forEach((id, i) => {
      const el = itemEl(id), [x, y] = cellXY(i);
      const dist = Math.abs((i % n) - ox) + Math.abs(Math.floor(i / n) - oy);
      const moved = el.dataset.cell !== undefined && el.dataset.cell !== String(i);
      const delay = reduce ? 0 : hop ? (i * 53) % 220 : dist * 36;
      el.style.setProperty("--ir-dl", delay + "ms");
      el.dataset.cell = String(i);
      if (drag?.id !== id && !flights.has(id)) el.style.transform = `translate(${x}px,${y}px)`;
      el.style.setProperty("--ir-hp", heightOf(i).toFixed(2));
      roll(el, String(i + 1), delay);
      el.setAttribute("aria-label", `${name(id)}, priority ${i + 1}`);
      if (hop && moved && !reduce) { el.classList.remove(`${p}jump`); void el.offsetWidth; el.classList.add(`${p}jump`); }
    });
    rows.forEach((r, ri) => r.setAttribute("aria-owns", order.slice(ri * n, ri * n + n).map((x) => `${uid}-${x}`).join(" ")));
    syncTabs();
  }
  function syncTabs() {
    focusIdx = Math.max(0, Math.min(count - 1, focusIdx));
    for (const [id, el] of els) el.tabIndex = order.indexOf(id) === focusIdx ? 0 : -1;
  }

  /* released blocks keep their velocity and spring into the slot; the loop stops when all rest */
  function tick(now: number) {
    const dt = Math.min(0.032, (now - last) / 1000); last = now;
    for (const [id, f] of flights) {
      const [tx, ty] = cellXY(order.indexOf(id));
      f.vx += (-220 * (f.x - tx) - 22 * f.vx) * dt; f.vy += (-220 * (f.y - ty) - 22 * f.vy) * dt;
      f.x += f.vx * dt; f.y += f.vy * dt;
      if (Math.hypot(f.x - tx, f.y - ty) < 0.3 && Math.hypot(f.vx, f.vy) < 6) {
        flights.delete(id);
        f.el.style.transform = `translate(${tx}px,${ty}px)`;
        f.el.classList.remove(`${p}fly`);
      } else f.el.style.transform = `translate(${f.x.toFixed(2)}px,${f.y.toFixed(2)}px)`;
    }
    raf = flights.size ? requestAnimationFrame(tick) : 0;
  }

  let drag: { id: number; el: HTMLDivElement; from: number; ox: number; oy: number; x: number; y: number; vx: number; vy: number; t: number; moved: boolean; sx: number; sy: number } | null = null;
  let lifted: { id: number; el: HTMLDivElement; from: number } | null = null;
  function wire(el: HTMLDivElement) {
    el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || drag) return;
      const id = idOf(el), r = grid.getBoundingClientRect(), f = flights.get(id);
      const [x, y] = f ? [f.x, f.y] : cellXY(order.indexOf(id));
      flights.delete(id);
      drag = { id, el, from: order.indexOf(id), ox: e.clientX - r.left - x, oy: e.clientY - r.top - y, x, y, vx: 0, vy: 0, t: e.timeStamp, moved: !!f, sx: e.clientX, sy: e.clientY };
      el.classList.add(f ? `${p}held` : `${p}press`);
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener("pointermove", (e) => {
      if (!drag || drag.el !== el) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 4) return;
      if (!drag.moved) { drag.moved = true; el.classList.remove(`${p}press`); el.classList.add(`${p}held`, `${p}fly`); }
      const r = grid.getBoundingClientRect();
      const rx = e.clientX - r.left - drag.ox, ry = e.clientY - r.top - drag.oy;
      const x = rubber(rx), y = rubber(ry), dt = Math.max(1, e.timeStamp - drag.t) / 1000;
      drag.vx = 0.6 * drag.vx + 0.4 * ((x - drag.x) / dt); drag.vy = 0.6 * drag.vy + 0.4 * ((y - drag.y) / dt);
      drag.x = x; drag.y = y; drag.t = e.timeStamp;
      el.style.transform = `translate(${x}px,${y}px)`;
      const cx = Math.max(0, Math.min(n - 1, Math.round(rx / PITCH))), cy = Math.max(0, Math.min(n - 1, Math.round(ry / PITCH)));
      move(drag.id, cy * n + cx);
    });
    const end = (e: PointerEvent) => {
      if (!drag || drag.el !== el) return;
      const d = drag; drag = null;
      el.classList.remove(`${p}press`, `${p}held`);
      if (!d.moved) return;
      const [tx, ty] = cellXY(order.indexOf(d.id));
      if (reduce) { el.classList.remove(`${p}fly`); el.style.transform = `translate(${tx}px,${ty}px)`; }
      else {
        const still = e.timeStamp - d.t > 80, cap = (v: number) => Math.max(-1800, Math.min(1800, still ? 0 : v));
        flights.set(d.id, { el, x: d.x, y: d.y, vx: cap(d.vx), vy: cap(d.vy) });
        if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
      }
      const to = order.indexOf(d.id);
      if (to !== d.from) say(`${name(d.id)}: priority ${d.from + 1} to ${to + 1}`);
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("focus", () => { focusIdx = order.indexOf(idOf(el)); syncTabs(); });
    el.addEventListener("blur", () => { if (lifted && lifted.el === el) drop(true, false); });
  }
  function drop(commit: boolean, refocus = true) {
    const l = lifted!; lifted = null;
    l.el.classList.remove(`${p}held`);
    if (!commit) { move(l.id, l.from); say(`${name(l.id)}: back to priority ${l.from + 1}`); }
    else { const to = order.indexOf(l.id); say(to === l.from ? `${name(l.id)}: priority ${to + 1}` : `${name(l.id)}: priority ${l.from + 1} to ${to + 1}`); }
    focusIdx = order.indexOf(l.id); syncTabs();
    if (refocus) l.el.focus();
  }
  const onKey = (e: KeyboardEvent) => {
    const el = (e.target as HTMLElement).closest(`.${p}item`) as HTMLDivElement | null;
    if (!el) return;
    const id = idOf(el), i = order.indexOf(id);
    const step = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n } as Record<string, number>)[e.key];
    const j = step !== undefined ? i + step : e.key === "Home" ? 0 : e.key === "End" ? count - 1 : -1;
    if (step !== undefined || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      if (j < 0 || j >= count || j === i) return;
      if (lifted) { move(id, j); focusIdx = j; syncTabs(); say(`${name(id)}: priority ${j + 1}`); }
      else { focusIdx = j; syncTabs(); els.get(order[j])?.focus(); }
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (lifted) drop(true);
      else { lifted = { id, el, from: i }; el.classList.add(`${p}held`); say(`${name(id)} lifted, priority ${i + 1}`); }
    } else if (e.key === "Escape" && lifted) {
      e.preventDefault(); drop(false);
    }
  };
  grid.addEventListener("keydown", onKey);
  paint();

  return {
    shuffle,
    destroy() {
      cancelAnimationFrame(raf);
      grid.removeEventListener("keydown", onKey);
      grid.innerHTML = "";
      els.clear(); flights.clear();
    },
  };
}

export type IndexRearrangerProps = {
  /** Grid of 3 × 3 or 4 × 4 slots. */
  size?: "3x3" | "4x4";
  /** Raise by one to shuffle the blocks. */
  shuffle?: number;
  /** Block labels in starting order; 9 for 3 × 3, 16 for 4 × 4. */
  tasks?: string[];
  className?: string;
};

export function IndexRearranger({ size = "3x3", shuffle = 0, tasks = DEFAULT_TASKS, className }: IndexRearrangerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const api = useRef<Engine | null>(null);
  const uid = `${p}${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const n = size === "4x4" ? 4 : 3;
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;
  const tasksKey = tasks.join("\n");
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    api.current = createGrid(el, n, uid, tasksRef.current);
    return () => { api.current?.destroy(); api.current = null; };
  }, [n, uid, tasksKey]);
  const seen = useRef(shuffle);
  useEffect(() => {
    if (shuffle > seen.current) api.current?.shuffle();
    seen.current = shuffle;
  }, [shuffle]);

  return (
    <div ref={rootRef} className={`${p}root${className ? ` ${className}` : ""}`}>
      <svg className={`${p}defs`} width="0" height="0" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className={`${p}g0`} />
            <stop offset=".34" className={`${p}g1`} />
            <stop offset=".7" className={`${p}g2`} />
            <stop offset="1" className={`${p}g3`} />
          </linearGradient>
        </defs>
      </svg>
      <div className={`${p}grid`} data-r="grid" role="grid" aria-label="Priority grid" style={{ width: n * PITCH - 10, height: n * PITCH }} />
      <p className={`${p}sr-only`} aria-live="polite" data-r="live" />
    </div>
  );
}
