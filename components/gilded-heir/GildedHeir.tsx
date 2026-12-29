// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef } from "react";
import "./GildedHeir.css";
import "../../tokens.css";

const NS = "http://www.w3.org/2000/svg";
const EASE = "cubic-bezier(.22,1,.36,1)";
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/* past a limit the frame only follows a third of the way */
const band = (v: number, lo: number, hi: number) => (v < lo ? lo - (lo - v) * 0.35 : v > hi ? hi + (v - hi) * 0.35 : v);

/* placeholder pictures: [x, head y, head radius] for each person, on a 100 x 100 field */
export const DEFAULT_LABELS = ["Portrait", "With her son", "With the baby", "The team", "Whole family"];
const PHOTOS: { label: string; people: [number, number, number][] }[] = [
  { label: "Portrait", people: [[50, 40, 14]] },
  { label: "With her son", people: [[38, 40, 11], [66, 52, 8]] },
  { label: "With the baby", people: [[44, 38, 12], [64, 60, 6]] },
  { label: "The team", people: [[27, 48, 8], [50, 40, 10], [73, 48, 8]] },
  { label: "Whole family", people: [[20, 52, 6], [39, 42, 8], [61, 42, 8], [80, 52, 6]] },
];

type Tf = { x: number; y: number; s: number; r: number };
type Phase = "rest" | "wind" | "fetch" | "home";

export interface GildedHeirProps {
  plaque?: string;
  /** Names of the five pictures, read by screen readers; the cover comes first. */
  labels?: string[];
}

export function GildedHeir({ plaque = "Cover", labels = DEFAULT_LABELS }: GildedHeirProps) {
  const labelsRef = useRef(labels);
  labelsRef.current = labels;
  const labelOf = (i: number) => labelsRef.current[i] ?? PHOTOS[i].label;
  const rootRef = useRef<HTMLDivElement>(null);
  const plaqueRef = useRef(plaque);
  plaqueRef.current = plaque;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const $ = <E extends Element>(c: string) => root.querySelector(`.maito-gilded-heir-${c}`) as E;
    const group = $<HTMLDivElement>("group"), hero = $<HTMLDivElement>("hero"), frame = $<HTMLDivElement>("frame");
    const ringA = $<HTMLDivElement>("ring"), ringB = $<HTMLDivElement>("ring-s"), tag = $<HTMLSpanElement>("tag"), live = $<HTMLParagraphElement>("live");
    const slots = Array.from(root.querySelectorAll(".maito-gilded-heir-slot")) as HTMLDivElement[];
    const radios = [hero, ...slots];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* order[0] is the cover, the rest fill the strip; pictures move between the two */
    const order = PHOTOS.map((_, i) => i);
    const phs = PHOTOS.map(p => {
      const el = document.createElement("div");
      el.className = "maito-gilded-heir-ph";
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "maito-gilded-heir-art");
      svg.setAttribute("viewBox", "0 0 100 100");
      svg.setAttribute("aria-hidden", "true");
      let d = "";
      for (const [x, y, r] of p.people) {
        const w = r * 1.7, top = y + r + 3 + w;
        d += `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0ZM${x - w} 88V${top}a${w} ${w} 0 0 1 ${w * 2} 0V88Z`;
      }
      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", d);
      path.setAttribute("fill", "currentColor");
      svg.appendChild(path);
      el.appendChild(svg);
      return el;
    });
    function paint() {
      hero.appendChild(phs[order[0]]);
      hero.setAttribute("aria-label", labelOf(order[0]));
      slots.forEach((s, k) => {
        s.appendChild(phs[order[k + 1]]);
        s.setAttribute("aria-label", labelOf(order[k + 1]));
      });
    }

    /* geometry: the frame rests 4px outside the cover; sT is its scale when it sits on a thumbnail */
    const geo = { w: 1, sT: 0.25 };
    function measure() {
      geo.w = hero.offsetWidth || 1;
      geo.sT = (slots[0].offsetWidth + 8) / (geo.w + 8);
      ringB.style.transform = `translate(-50%,-50%) scale(${(1 / geo.sT).toFixed(4)})`;
      render();
    }
    function slotTf(k: number): Tf {
      const g = group.getBoundingClientRect(), b = slots[k].getBoundingClientRect();
      return { x: b.left + b.width / 2 - g.left - geo.w / 2, y: b.top + b.height / 2 - g.top - geo.w / 2, s: geo.sT, r: 0 };
    }

    const HOME: Tf = { x: 0, y: 0, s: 1, r: 0 };
    const cur: Tf = { ...HOME }, vel: Tf = { x: 0, y: 0, s: 0, r: 0 };
    let tgt: Tf = { ...HOME };
    let phase: Phase = "rest", want = -1, windEnd = 0, raf = 0, last = 0;
    let rider: HTMLDivElement | null = null;
    let held: { px: number; py: number; gx: number; gy: number; lx: number; ly: number; lt: number; vx: number; vy: number; moved: boolean; over: number } | null = null;

    function render() {
      const tf = `translate(${cur.x.toFixed(2)}px,${cur.y.toFixed(2)}px) rotate(${cur.r.toFixed(2)}deg)`;
      frame.style.transform = `${tf} scale(${cur.s.toFixed(4)})`;
      /* the two rings cross-fade so the outline keeps its weight and corner at both sizes */
      const t = clamp((cur.s - geo.sT) / (1 - geo.sT), 0, 1);
      ringA.style.opacity = t.toFixed(3);
      ringB.style.opacity = (1 - t).toFixed(3);
      tag.style.opacity = (t * t).toFixed(3);
      if (rider) rider.style.transform = `${tf} scale(${((cur.s * (geo.w + 8) - 8) / geo.w).toFixed(4)})`;
    }
    function spring(key: keyof Tf, k: number, c: number, dt: number) {
      vel[key] += (-k * (cur[key] - tgt[key]) - c * vel[key]) * dt;
      cur[key] += vel[key] * dt;
    }
    function run() {
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    }
    /* the picture riding in the frame is let go: it finishes its way to the cover alone */
    function dropRider() {
      const p = rider;
      if (!p) return;
      rider = null;
      const a = p.getBoundingClientRect();
      p.style.transform = "";
      p.classList.remove("maito-gilded-heir-riding");
      const b = p.getBoundingClientRect();
      p.animate([{ transform: `translate(${a.left - b.left + (a.width - b.width) / 2}px,${a.top - b.top + (a.height - b.height) / 2}px) scale(${a.width / b.width})` }, { transform: "none" }], { duration: 320, easing: EASE });
    }
    function settleHome() {
      Object.assign(cur, HOME);
      vel.x = vel.y = vel.s = vel.r = 0;
      phase = "rest";
      if (rider) { rider.style.transform = ""; rider.classList.remove("maito-gilded-heir-riding"); rider = null; }
      render();
    }

    /* the swap: the chosen picture rides the frame up, the old cover steps down */
    function commit(k: number) {
      const first = phs.map(p => p.getBoundingClientRect());
      const old = order[0], heir = order[k + 1];
      order[0] = heir;
      order[k + 1] = old;
      if (rider) { rider.style.transform = ""; rider.classList.remove("maito-gilded-heir-riding"); rider = null; }
      phs.forEach(p => p.getAnimations().forEach(a => a.cancel()));
      paint();
      if (!still) {
        rider = phs[heir];
        rider.classList.add("maito-gilded-heir-riding");
        const p = phs[old], a = first[old], b = p.getBoundingClientRect();
        p.animate([{ transform: `translate(${a.left - b.left + (a.width - b.width) / 2}px,${a.top - b.top + (a.height - b.height) / 2}px) scale(${a.width / b.width})` }, { transform: "none" }], { duration: 460, easing: EASE });
        ringA.classList.remove("maito-gilded-heir-lit");
        void ringA.offsetWidth;
        ringA.classList.add("maito-gilded-heir-lit");
      }
      live.textContent = `${labelOf(heir)} is now the ${plaqueRef.current.toLowerCase()}`;
    }

    function tick(now: number) {
      const dt = last ? Math.min(0.032, (now - last) / 1000) : 0.016;
      last = now;
      if (held) {
        const h = held;
        /* 1:1 with the pointer, rubber-banded at the edges of the picker */
        cur.x = band(h.px - h.gx * cur.s, 0, group.clientWidth) - geo.w / 2;
        cur.y = band(h.py - h.gy * cur.s, 0, group.clientHeight) - geo.w / 2;
        h.vx *= 0.9; h.vy *= 0.9;
        vel.x = h.vx; vel.y = h.vy;
        tgt.s = h.moved ? geo.sT * 1.14 : 0.98;
        tgt.r = h.moved ? clamp(-h.vx * 0.006, -7, 7) : 0;
        spring("s", 300, 30, dt);
        spring("r", 180, 20, dt);
      } else {
        if (phase === "wind" && now >= windEnd) phase = "fetch";
        if (phase === "fetch") tgt = slotTf(want);
        spring("x", 260, 24, dt);
        spring("y", 260, 24, dt);
        spring("s", 260, 24, dt);
        spring("r", 180, 20, dt);
        if (phase === "fetch" && Math.hypot(cur.x - tgt.x, cur.y - tgt.y) < 3 && Math.abs(cur.s - tgt.s) < 0.02) {
          commit(want);
          want = -1;
          phase = "home";
          tgt = { ...HOME };
        }
        const done = phase !== "wind" && phase !== "fetch"
          && Math.hypot(cur.x - tgt.x, cur.y - tgt.y) < 0.3 && Math.abs(cur.s - tgt.s) < 0.002 && Math.abs(cur.r - tgt.r) < 0.1
          && Math.hypot(vel.x, vel.y) < 6 && Math.abs(vel.s) < 0.02;
        if (done) { raf = 0; settleHome(); return; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }

    function choose(k: number) {
      if (held) return;
      if (still) { commit(k); settleHome(); return; }
      dropRider();
      want = k;
      if (phase === "rest") {
        /* anticipation: lean back and swell before leaving */
        const to = slotTf(k), d = Math.hypot(to.x, to.y) || 1;
        tgt = { x: (-to.x / d) * 9, y: (-to.y / d) * 9, s: 1.035, r: 0 };
        windEnd = performance.now() + 130;
        phase = "wind";
      } else if (phase === "home") phase = "fetch";
      run();
    }

    /* carrying the frame by hand */
    function overSlot(px: number, py: number) {
      const g = group.getBoundingClientRect();
      let best = -1, bd = 1e9;
      slots.forEach((s, k) => {
        const b = s.getBoundingClientRect(), x = px + g.left, y = py + g.top;
        const d = Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom));
        if (d < 18 && d < bd) { bd = d; best = k; }
      });
      return best;
    }
    const setBeckon = (k: number) => slots.forEach((s, i) => s.classList.toggle("maito-gilded-heir-beckon", i === k));
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || held) return;
      /* a finger carries the frame only by its label, so a swipe on the cover still scrolls the page */
      if (e.pointerType === "touch" && !(e.target as Element).closest(".maito-gilded-heir-tag")) return;
      const g = group.getBoundingClientRect(), px = e.clientX - g.left, py = e.clientY - g.top;
      dropRider();
      want = -1;
      phase = "rest";
      held = { px, py, gx: (px - geo.w / 2 - cur.x) / cur.s, gy: (py - geo.w / 2 - cur.y) / cur.s, lx: px, ly: py, lt: e.timeStamp, vx: 0, vy: 0, moved: false, over: -1 };
      frame.setPointerCapture(e.pointerId);
      frame.classList.add("maito-gilded-heir-held");
      run();
    };
    const onMove = (e: PointerEvent) => {
      const h = held;
      if (!h) return;
      const g = group.getBoundingClientRect(), px = e.clientX - g.left, py = e.clientY - g.top;
      const dt = Math.max(1, e.timeStamp - h.lt) / 1000;
      h.vx = h.vx * 0.6 + ((px - h.lx) / dt) * 0.4;
      h.vy = h.vy * 0.6 + ((py - h.ly) / dt) * 0.4;
      h.lx = px; h.ly = py; h.lt = e.timeStamp;
      if (!h.moved && Math.hypot(px - h.px, py - h.py) > 6) h.moved = true;
      h.px = px; h.py = py;
      const over = h.moved ? overSlot(px, py) : -1;
      if (over !== h.over) { h.over = over; setBeckon(over); }
    };
    const onUp = () => {
      const h = held;
      if (!h) return;
      held = null;
      frame.classList.remove("maito-gilded-heir-held");
      setBeckon(-1);
      vel.x = clamp(h.vx, -2500, 2500);
      vel.y = clamp(h.vy, -2500, 2500);
      if (h.moved && h.over >= 0) {
        if (still) { commit(h.over); settleHome(); return; }
        want = h.over;
        phase = "fetch";
      } else {
        if (still) { settleHome(); return; }
        phase = "home";
        tgt = { ...HOME };
      }
      run();
    };

    /* keyboard: roving radios, Enter or Space gives the frame */
    function focusRadio(i: number) {
      const f = (i + radios.length) % radios.length;
      radios.forEach((r, j) => { r.tabIndex = j === f ? 0 : -1; });
      radios[f].focus({ preventScroll: true });
    }
    const onKey = (e: KeyboardEvent) => {
      const i = radios.indexOf(document.activeElement as HTMLDivElement);
      if (i < 0) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); focusRadio(i + 1); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); focusRadio(i - 1); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (i > 0) choose(i - 1); }
    };
    const clicks = slots.map((s, k) => {
      const fn = () => { focusRadio(k + 1); choose(k); };
      s.addEventListener("click", fn);
      return fn;
    });

    frame.addEventListener("pointerdown", onDown);
    frame.addEventListener("pointermove", onMove);
    frame.addEventListener("pointerup", onUp);
    frame.addEventListener("pointercancel", onUp);
    group.addEventListener("keydown", onKey);
    paint();
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(hero);

    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      frame.removeEventListener("pointerdown", onDown);
      frame.removeEventListener("pointermove", onMove);
      frame.removeEventListener("pointerup", onUp);
      frame.removeEventListener("pointercancel", onUp);
      group.removeEventListener("keydown", onKey);
      slots.forEach((s, k) => { s.removeEventListener("click", clicks[k]); s.classList.remove("maito-gilded-heir-beckon"); });
      phs.forEach(p => p.remove());
      frame.classList.remove("maito-gilded-heir-held");
      ringA.classList.remove("maito-gilded-heir-lit");
      for (const el of [frame, ringA, ringB, tag]) { el.style.transform = ""; el.style.opacity = ""; }
    };
  }, []);

  const cls = (c: string) => `maito-gilded-heir-${c}`;
  return (
    <div ref={rootRef} className={cls("root")}>
      <div className={cls("group")} role="radiogroup" aria-label="Cover photo">
        <div className={cls("hero")} role="radio" aria-checked="true" tabIndex={0} />
        <div className={cls("strip")}>
          {[0, 1, 2, 3].map(k => <div key={k} className={cls("slot")} role="radio" aria-checked="false" tabIndex={-1} />)}
        </div>
        <div className={cls("frame")} aria-hidden="true">
          <div className={cls("ring")} />
          <div className={cls("ring-s")} />
          <span className={cls("tag")}>{plaque}</span>
        </div>
      </div>
      <p className={cls("live")} aria-live="polite" />
    </div>
  );
}
