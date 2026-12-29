// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef } from "react";
import "./SensesSearch.css";
import "../../tokens.css";

const p = "maito-senses-search-";

/* Lemma engine: splits a heavy glyph into thick strokes and edges, so ink can be poured stroke by stroke.
   Sprites are alpha masks; the engine tints the finished frame with the piece's tokens. */
const FAMILY = "Inter, system-ui, sans-serif";
type Sprite = { c: HTMLCanvasElement; x: number; y: number; w: number; h: number; cx: number };
type Glyph = { P: number; pad: number; base: number; thin: Sprite; outline: Sprite; strokes: Sprite[] };
type Letter = { ch: string; G: Glyph; x: number | null; tx: number; born: number; ink: number[]; target: number[]; start: number[]; key: number[]; drive: ((s: number) => number) | null; die?: number };
const glyphFont = (px: number) => `600 ${px}px ${FAMILY}`;
const glyphCache = new Map<string, Glyph>();
let measurer: CanvasRenderingContext2D | null = null;
const meas = () => (measurer ??= document.createElement("canvas").getContext("2d")!);
const isReduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease4 = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));
const fontsReady = () => (typeof document !== "undefined" && document.fonts ? document.fonts.load(glyphFont(100)).then(() => undefined, () => undefined) : Promise.resolve());

function chamfer(d: Float32Array, w: number, h: number) {
  const D = Math.SQRT2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; let v = d[i]; if (!v) continue;
    if (x > 0) v = Math.min(v, d[i - 1] + 1);
    if (y > 0) {
      v = Math.min(v, d[i - w] + 1);
      if (x > 0) v = Math.min(v, d[i - w - 1] + D);
      if (x < w - 1) v = Math.min(v, d[i - w + 1] + D);
    }
    d[i] = v;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x; let v = d[i]; if (!v) continue;
    if (x < w - 1) v = Math.min(v, d[i + 1] + 1);
    if (y < h - 1) {
      v = Math.min(v, d[i + w] + 1);
      if (x < w - 1) v = Math.min(v, d[i + w + 1] + D);
      if (x > 0) v = Math.min(v, d[i + w - 1] + D);
    }
    d[i] = v;
  }
}

function spriteFrom(w: number, pick: (i: number) => number, box: { x0: number; y0: number; x1: number; y1: number }): Sprite {
  const c = document.createElement("canvas");
  c.width = Math.max(1, box.x1 - box.x0 + 1); c.height = Math.max(1, box.y1 - box.y0 + 1);
  const g = c.getContext("2d")!, out = g.createImageData(c.width, c.height);
  for (let y = box.y0; y <= box.y1; y++) for (let x = box.x0; x <= box.x1; x++) {
    const a = pick(y * w + x); if (!a) continue;
    const o = ((y - box.y0) * c.width + (x - box.x0)) * 4;
    out.data[o + 3] = a;
  }
  g.putImageData(out, 0, 0);
  return { c, x: box.x0, y: box.y0, w: c.width, h: c.height, cx: (box.x0 + box.x1) / 2 };
}

function glyph(ch: string, P: number): Glyph {
  const k = ch + "|" + P, hit = glyphCache.get(k);
  if (hit) return hit;
  const pad = Math.ceil(P * 0.12), asc = Math.ceil(P * 1.0), desc = Math.ceil(P * 0.32);
  const m = meas(); m.font = glyphFont(P);
  const adv = m.measureText(ch).width;
  const w = Math.ceil(adv + pad * 2), h = asc + desc + pad, base = asc;
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const g = cv.getContext("2d", { willReadFrequently: true })!;
  g.font = glyphFont(P); g.fillStyle = "#000"; g.textBaseline = "alphabetic";
  g.fillText(ch, pad, base);
  const px = g.getImageData(0, 0, w, h).data, alpha = new Uint8ClampedArray(w * h);
  for (let i = 0; i < w * h; i++) alpha[i] = px[i * 4 + 3];
  const inside = (i: number) => alpha[i] > 24;
  const dt = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) dt[i] = alpha[i] > 127 ? 1e6 : 0;
  chamfer(dt, w, h);
  const coreT = P * 0.032, reach = coreT + 1.5;
  const dc = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) dc[i] = dt[i] > coreT ? 0 : 1e6;
  chamfer(dc, w, h);
  const thick = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) if (inside(i) && dc[i] <= reach) thick[i] = 1;
  const label = new Int32Array(w * h).fill(-1);
  const found: { id: number; box: { x0: number; y0: number; x1: number; y1: number }; n: number }[] = [];
  const stack: number[] = [], minArea = P * P * 0.0025;
  for (let s = 0; s < w * h; s++) {
    if (!thick[s] || label[s] >= 0) continue;
    const id = found.length; label[s] = id; stack.push(s);
    const box = { x0: w, y0: h, x1: 0, y1: 0 }; let n = 0;
    while (stack.length) {
      const i = stack.pop()!; n++;
      const x = i % w, y = (i / w) | 0;
      if (x < box.x0) box.x0 = x; if (x > box.x1) box.x1 = x;
      if (y < box.y0) box.y0 = y; if (y > box.y1) box.y1 = y;
      for (const j of [i - 1, i + 1, i - w, i + w]) {
        if (j < 0 || j >= w * h || !thick[j] || label[j] >= 0) continue;
        if (Math.abs((j % w) - x) > 1) continue;
        label[j] = id; stack.push(j);
      }
    }
    found.push({ id, box, n });
  }
  const strokes: Sprite[] = [];
  for (const s of found) {
    if (s.n < minArea) { for (let i = 0; i < w * h; i++) if (label[i] === s.id) thick[i] = 0; continue; }
    strokes.push(spriteFrom(w, (i) => (label[i] === s.id ? alpha[i] : 0), s.box));
  }
  strokes.sort((a, b) => a.cx - b.cx);
  const full = { x0: 0, y0: 0, x1: w - 1, y1: h - 1 };
  const dThin = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) dThin[i] = inside(i) && !thick[i] ? 0 : 1e6;
  chamfer(dThin, w, h);
  const seam = Math.max(2, P * 0.012), edge = P * 0.022;
  const thin = spriteFrom(w, (i) => (!thick[i] || dThin[i] <= seam ? alpha[i] : 0), full);
  const outline = spriteFrom(w, (i) => (thick[i] && dt[i] <= edge ? alpha[i] : 0), full);
  const G = { P, pad, base, thin, outline, strokes };
  glyphCache.set(k, G);
  return G;
}

function layoutWord(word: string, P: number) {
  const m = meas(); m.font = glyphFont(P);
  const xs: number[] = [];
  for (let i = 0; i < word.length; i++) xs.push(m.measureText(word.slice(0, i)).width);
  return { xs, width: m.measureText(word).width };
}

/* ink a stroke from its top down to fraction f, with a meniscus below the fill line */
function pour(ctx: CanvasRenderingContext2D, s: Sprite, ox: number, oy: number, f: number) {
  if (f <= 0) return;
  if (f >= 1) { ctx.drawImage(s.c, ox + s.x, oy + s.y); return; }
  const fy = s.h * f, bulge = Math.min(s.w * 0.45, s.h * 0.12);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ox + s.x - 1, oy + s.y - 1);
  ctx.lineTo(ox + s.x + s.w + 1, oy + s.y - 1);
  ctx.lineTo(ox + s.x + s.w + 1, oy + s.y + fy);
  ctx.quadraticCurveTo(ox + s.x + s.w / 2, oy + s.y + fy + bulge * 2, ox + s.x - 1, oy + s.y + fy);
  ctx.closePath(); ctx.clip();
  ctx.drawImage(s.c, ox + s.x, oy + s.y);
  ctx.restore();
}

function drawGlyph(ctx: CanvasRenderingContext2D, G: Glyph, x: number, baseline: number, o: { alpha: number; thin: number; outline: number; ink: (s: number) => number }) {
  const ox = x - G.pad, oy = baseline - G.base;
  ctx.globalAlpha = o.alpha * o.thin; ctx.drawImage(G.thin.c, ox, oy);
  ctx.globalAlpha = o.alpha * o.outline; ctx.drawImage(G.outline.c, ox, oy);
  ctx.globalAlpha = o.alpha;
  G.strokes.forEach((s, k) => pour(ctx, s, ox, oy, o.ink(k)));
  ctx.globalAlpha = 1;
}

/* letters that survive a change of word */
function lcsPairs(a: string, b: string) {
  const n = a.length, m = b.length, T = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = a[i] === b[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const out: [number, number][] = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { out.push([i, j]); i++; j++; }
    else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++;
  }
  return out;
}

/* A word drawn on a canvas. Survivors slide, newcomers rise out of the paper, leavers drain their ink. */
class Lemma {
  cv: HTMLCanvasElement; ctx: CanvasRenderingContext2D;
  letters: Letter[] = []; dying: Letter[] = []; word = "";
  thin = 1; outline = 0.6; alpha = 1;
  fillMs = 500; drainMs = 260; riseMs = 600;
  px = 0; P = 0; base = 0; width = 0;
  constructor(canvas: HTMLCanvasElement, px: number) { this.cv = canvas; this.ctx = canvas.getContext("2d")!; this.resize(px); }
  get dpr() { return Math.min(2, window.devicePixelRatio || 1); }
  resize(px: number) {
    this.px = Math.round(px);
    const d = this.dpr, W = this.cv.clientWidth || (this.cv.parentNode as HTMLElement).clientWidth;
    this.P = this.px * d;
    this.cv.width = Math.round(W * d);
    this.cv.height = Math.round(this.px * 1.32 * d);
    this.cv.style.height = this.px * 1.32 + "px";
    this.base = Math.round(this.px * d);
    for (const L of this.letters) L.G = glyph(L.ch, this.P);
    this.place(true);
  }
  place(snap: boolean) {
    const lay = layoutWord(this.word, this.P);
    this.width = lay.width / this.dpr;
    this.letters.forEach((L, i) => { L.tx = lay.xs[i]; if (snap || L.x == null) L.x = L.tx; });
  }
  newLetter(ch: string, now: number, delay: number): Letter {
    const G = glyph(ch, this.P);
    return { ch, G, x: null, tx: 0, born: now + delay, ink: G.strokes.map(() => 0), target: G.strokes.map(() => 0), start: G.strokes.map(() => 0), key: G.strokes.map(() => Math.random()), drive: null };
  }
  setWord(word: string, now = performance.now(), stagger = 0) {
    const prev = this.letters, pairs = lcsPairs(this.word, word), keep = new Map(pairs.map(([i, j]) => [j, i]));
    const kept = new Set(pairs.map((q) => q[0]));
    prev.forEach((L, i) => { if (!kept.has(i)) { L.die = now; this.dying.push(L); } });
    let added = 0;
    this.letters = [...word].map((ch, j) => (keep.has(j) ? prev[keep.get(j)!] : this.newLetter(ch, now, added++ * stagger)));
    this.word = word;
    this.place(false);
    return this.letters;
  }
  strokes() { const s: { L: Letter; i: number; k: number }[] = []; this.letters.forEach((L, i) => L.G.strokes.forEach((_, k) => s.push({ L, i, k }))); return s; }
  frame(now: number, dt: number) {
    const { ctx } = this, reduce = isReduced(), d = this.dpr;
    let busy = false;
    ctx.clearRect(0, 0, this.cv.width, this.cv.height);
    const k = reduce ? 1 : 1 - Math.exp(-dt / 90);
    const step = (L: Letter) => {
      if (L.x !== L.tx && L.x != null) { L.x += (L.tx - L.x) * k; if (Math.abs(L.tx - L.x) < 0.3) L.x = L.tx; else busy = true; }
      L.G.strokes.forEach((_, s) => {
        if (L.drive) { L.ink[s] = L.drive(s); return; }
        const t = L.die != null ? 0 : L.target[s];
        if (now < L.start[s] || L.ink[s] === t) return;
        if (reduce) { L.ink[s] = t; return; }
        const r = dt / (t > L.ink[s] ? this.fillMs : this.drainMs);
        L.ink[s] = t > L.ink[s] ? Math.min(t, L.ink[s] + r) : Math.max(t, L.ink[s] - r);
        busy = true;
      });
    };
    for (const L of this.dying) {
      step(L);
      const a = reduce ? 0 : 1 - ease4((now - L.die! - this.drainMs * 0.7) / 260);
      if (a > 0) busy = true;
      drawGlyph(ctx, L.G, L.x ?? 0, this.base, { alpha: a * this.alpha, thin: this.thin, outline: this.outline, ink: (s) => L.ink[s] });
    }
    this.dying = this.dying.filter((L) => (reduce ? false : now - L.die! < this.drainMs * 0.7 + 280));
    for (const L of this.letters) {
      step(L);
      const t = reduce ? 1 : Math.max(0, Math.min(1, (now - L.born) / this.riseMs));
      if (t < 1) busy = true;
      const e = ease4(t);
      drawGlyph(ctx, L.G, L.x ?? 0, this.base + (1 - e) * 8 * d, { alpha: e * this.alpha, thin: this.thin, outline: this.outline, ink: (s) => L.ink[s] });
    }
    return busy;
  }
}

type Res = { count: number; confidence: number; top: string | null };
type SensesEngine = { type: (w: string) => void; clear: () => void; setSize: (s: string) => void; setPlaceholder: (w: string) => void; destroy: () => void };

/** The searchable entries. */
export const DEFAULT_ITEMS = [
  "Quarterly report", "Report template", "Research notes", "Music licensing", "Client proposal", "Pricing sheet", "Clients 2026",
  "Ana Reyes", "Marco Ruiz", "Priya Natarajan", "Musa Okafor", "Renata Paz",
  "Review meeting", "Report due", "Pricing call",
  "Reply to Ana", "Rename file", "Request access", "Print",
];
/** Queries typed in turn when `sample` is raised. */
export const DEFAULT_SAMPLES = ["report", "ana", "music", "pricing", "res"];

type Score = { v: number; exact: boolean; word: number };
function score(q: string, t: string): Score | null {
  const s = t.toLowerCase(), i = s.indexOf(q);
  if (!q || i < 0) return null;
  const end = s.indexOf(" ", i + q.length), word = (end < 0 ? s.length : end) - s.lastIndexOf(" ", i) - 1;
  if (s.split(/\s+/).includes(q)) return { v: 1, exact: true, word };
  return { v: i === 0 || s[i - 1] === " " ? 1 : 0.7, exact: false, word };
}
function search(q: string, index: string[]): Res {
  const hits = index.map((t) => ({ t, s: score(q, t) })).filter((h): h is { t: string; s: Score } => !!h.s)
    .sort((a, b) => (b.s.exact ? 1 : 0) - (a.s.exact ? 1 : 0) || b.s.v - a.s.v).slice(0, 6);
  const exact = hits.some((h) => h.s.exact);
  const cover = hits.length ? Math.max(...hits.map((h) => h.s.v * Math.min(1, q.length / h.s.word))) : 0;
  const confidence = !hits.length ? 0 : exact ? 1 : Math.min(0.9, cover * 0.85 + Math.min(hits.length, 4) * 0.03);
  return { count: hits.length, confidence, top: hits[0]?.t ?? null };
}
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function createSenses(root: HTMLElement, size0: string, ph0: string, items: () => string[]): SensesEngine {
  const q = <T extends Element>(r: string) => root.querySelector(`[data-r="${r}"]`) as T;
  const cv = q<HTMLCanvasElement>("lemma"), input = q<HTMLInputElement>("q"), live = q<HTMLElement>("live");
  const store = { q: "", res: search("", items()), size: size0, ph: ph0 };
  let lemma: Lemma | null = null, last = performance.now(), raf = 0, typing = 0, dead = false;
  /* aurora sweep (0 = ink, 1 = aurora) and the commit spring on the word's scale */
  let sweep = 0, scale = 1, vel = 0;
  const css = getComputedStyle(root);
  /* resolve var() and color-mix() to a plain color the canvas can parse, cached per raw value */
  const resolved = new Map<string, string>();
  const tok = (n: string, fb: string) => {
    const raw = css.getPropertyValue(`--ss-${n}`).trim();
    if (!raw) return fb;
    let v = resolved.get(raw);
    if (v === undefined) { cv.style.color = `var(--ss-${n})`; v = getComputedStyle(cv).color || fb; cv.style.color = ""; resolved.set(raw, v); }
    return v;
  };

  function targetPx() {
    const W = root.clientWidth - 48;
    const base = store.size === "small" ? Math.min(56, Math.max(40, W * 0.12)) : Math.min(104, Math.max(48, W * 0.16));
    const w = layoutWord(store.q || store.ph, base).width;
    return Math.max(28, Math.floor(w > W ? (base * W) / w : base));
  }
  function inkPlan() {
    const now = performance.now(), all = lemma!.strokes(), placeholder = !store.q;
    lemma!.thin = placeholder ? 0.36 : 1;
    lemma!.outline = placeholder ? 0.2 : 0.55;
    const n = Math.round(store.res.confidence * all.length);
    all.sort((a, b) => b.L.target[b.k] - a.L.target[a.k] || a.L.key[a.k] - b.L.key[b.k]);
    let rank = 0;
    all.forEach((s, i) => {
      const t = i < n ? 1 : 0;
      if (s.L.target[s.k] !== t) { s.L.target[s.k] = t; s.L.start[s.k] = now + (t ? 40 * rank++ : 0); }
    });
  }
  function renderLemma() {
    if (!lemma) return;
    const px = targetPx();
    if (px !== lemma.px) lemma.resize(px);
    lemma.setWord(store.q || store.ph);
    inkPlan(); kick();
  }
  function setQuery(raw: string) {
    const qq = raw.toLowerCase().replace(/\s+/g, " ").replace(/^\s/, "");
    store.q = qq; store.res = search(qq.trim(), items());
    if (input.value !== qq) input.value = qq;
    renderLemma();
    const { count } = store.res;
    live.textContent = !qq ? "" : count ? `${count} match${count > 1 ? "es" : ""}` : "No matches";
  }
  function typeOut(w: string) {
    clearInterval(typing);
    if (isReduced()) { setQuery(w); return; }
    let i = store.q.length && w.startsWith(store.q) ? store.q.length : 0;
    if (!i) setQuery("");
    if (i >= w.length) return;
    typing = window.setInterval(() => { i++; setQuery(w.slice(0, i)); if (i >= w.length) clearInterval(typing); }, 70);
  }
  /* Enter commits: the word dips, writes the rest of itself, fills with ink and turns aurora */
  function commit() {
    const t = store.res.top;
    if (!t) return;
    const s = t.toLowerCase(), qq = store.q.trim();
    if (!isReduced()) vel -= 0.7;
    typeOut(s.split(" ").find((w) => w.includes(qq)) || s.split(" ")[0]);
    live.textContent = "Matched " + t;
    kick();
  }

  const onInput = () => { clearInterval(typing); setQuery(input.value); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter") { e.preventDefault(); commit(); }
    else if (e.key === "Escape") { e.preventDefault(); clearInterval(typing); setQuery(""); }
  };

  /* the caret is drawn steady while focused; nothing moves at rest */
  function tick(now: number) {
    if (dead || !lemma) return;
    const dt = Math.min(64, now - last); last = now;
    const reduce = isReduced(), { ctx } = lemma, d = lemma.dpr;
    let busy = lemma.frame(now, dt);
    if (document.activeElement === input) {
      const x = (store.q ? lemma.width + lemma.px * 0.04 : 0) * d;
      ctx.fillRect(Math.round(x), lemma.base - lemma.px * 0.78 * d, Math.max(1, 1.5 * d), lemma.px * 0.96 * d);
    }
    /* tint the frame: ink, then the aurora sweeps in from the left while the match is exact */
    const goal = store.q && store.res.confidence >= 1 ? 1 : 0;
    if (sweep !== goal) {
      sweep = reduce ? goal : goal > sweep ? Math.min(1, sweep + dt / 760) : Math.max(0, sweep - dt / 280);
      if (sweep !== goal) busy = true;
    }
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = tok("ink", "#111111");
    ctx.fillRect(0, 0, cv.width, cv.height);
    if (sweep > 0) {
      const W = Math.max(1, lemma.width * d), e = easeInOut(sweep) * (W + lemma.px * 0.1 * d);
      const g = ctx.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, tok("orchid", "#111111")); g.addColorStop(0.5, tok("accent", "#111111")); g.addColorStop(1, tok("indigo", "#111111"));
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, e, cv.height);
      if (sweep < 1) {
        const b = lemma.px * 0.16 * d;
        ctx.globalAlpha = 1 - sweep;
        ctx.fillStyle = tok("haze", "#dadada");
        ctx.fillRect(e - b, 0, b, cv.height);
        ctx.globalAlpha = 1;
      }
    }
    ctx.globalCompositeOperation = "source-over";
    /* commit spring: an impulse dips the word, the spring overshoots and comes to rest */
    if (reduce) { scale = 1; vel = 0; }
    else if (vel !== 0 || scale !== 1) {
      const h = dt / 1000;
      vel += (-210 * (scale - 1) - 15 * vel) * h;
      scale += vel * h;
      if (Math.abs(scale - 1) < 0.0005 && Math.abs(vel) < 0.005) { scale = 1; vel = 0; } else busy = true;
    }
    cv.style.transform = scale === 1 ? "" : `scale(${scale.toFixed(4)})`;
    raf = busy ? requestAnimationFrame(tick) : 0;
  }
  function kick() { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  input.addEventListener("input", onInput);
  input.addEventListener("keydown", onKey);
  input.addEventListener("focus", kick);
  input.addEventListener("blur", kick);
  let ro: ResizeObserver | null = null;

  fontsReady().then(() => {
    if (dead) return;
    lemma = new Lemma(cv, targetPx());
    setQuery("");
    ro = new ResizeObserver(() => { if (!lemma) return; const px = targetPx(); if (px !== lemma.px || Math.round(cv.clientWidth * lemma.dpr) !== cv.width) { lemma.resize(px); kick(); } });
    ro.observe(root);
  });

  return {
    type: (w) => typeOut(w),
    clear: () => { clearInterval(typing); setQuery(""); },
    setSize: (s) => { store.size = s; renderLemma(); },
    setPlaceholder: (w) => { store.ph = w || "search"; if (!store.q) renderLemma(); },
    destroy() {
      dead = true; cancelAnimationFrame(raf); clearInterval(typing); ro?.disconnect();
      input.removeEventListener("input", onInput);
      input.removeEventListener("keydown", onKey);
      input.removeEventListener("focus", kick);
      input.removeEventListener("blur", kick);
    },
  };
}

export type SensesSearchProps = {
  /** Size of the inked word. */
  size?: "large" | "small";
  /** Word shown faintly while the field is empty. */
  placeholder?: string;
  /** Raise by one to type a sample query. */
  sample?: number;
  /** Raise by one to clear the query. */
  clear?: number;
  /** The searchable entries. */
  items?: string[];
  /** Queries typed in turn when `sample` is raised. */
  samples?: string[];
  className?: string;
};

export function SensesSearch({ size = "large", placeholder = "search", sample = 0, clear = 0, items = DEFAULT_ITEMS, samples = DEFAULT_SAMPLES, className }: SensesSearchProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const api = useRef<SensesEngine | null>(null);
  const liveId = useId();
  const init = useRef({ size, placeholder });
  const itemsRef = useRef(items);
  itemsRef.current = items;
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    api.current = createSenses(el, init.current.size, init.current.placeholder.toLowerCase(), () => itemsRef.current);
    return () => { api.current?.destroy(); api.current = null; };
  }, []);
  useEffect(() => { init.current.size = size; api.current?.setSize(size); }, [size]);
  useEffect(() => { init.current.placeholder = placeholder; api.current?.setPlaceholder(placeholder.toLowerCase()); }, [placeholder]);
  const seenS = useRef(sample), seenC = useRef(clear);
  useEffect(() => { if (sample > seenS.current) api.current?.type(samples[(sample - 1) % samples.length]); seenS.current = sample; }, [sample]);
  useEffect(() => { if (clear > seenC.current) api.current?.clear(); seenC.current = clear; }, [clear]);

  return (
    <div ref={rootRef} className={`${p}root${className ? ` ${className}` : ""}`}>
      <canvas className={`${p}lemma`} data-r="lemma" aria-hidden="true" />
      <input className={`${p}input`} data-r="q" type="text" enterKeyHint="search" aria-label="Search" aria-describedby={liveId} autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={22} />
      <p className={`${p}sr`} data-r="live" id={liveId} aria-live="polite" />
    </div>
  );
}
