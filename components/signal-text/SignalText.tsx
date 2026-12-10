// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import "./SignalText.css";
import "../../tokens.css";

const s = {
  root: "maito-signal-text-root",
  sr: "maito-signal-text-sr",
  stage: "maito-signal-text-stage",
  weave: "maito-signal-text-weave",
  surface: "maito-signal-text-surface",
  s: "maito-signal-text-s",
  dim: "maito-signal-text-dim",
  lit: "maito-signal-text-lit",
  on: "maito-signal-text-on",
  still: "maito-signal-text-still",
  ready: "maito-signal-text-ready",
};

export interface SignalTextProps {
  /** Phrases that rotate; each one is split into words that light up inside the text weave. */
  phrases?: string[];
  /** Action counter: each increase shows the next phrase. */
  next?: number;
  /** Action counter: each increase shows the previous phrase. */
  prev?: number;
  /** Accessible name of the button. */
  label?: string;
  className?: string;
}

export const DEFAULT_PHRASES = ["Made for everyone", "Payments without borders", "Your team in every city"];

const VOCAB = ("Lima Bogota Madrid Tokyo Berlin Lagos Seoul Quito Oslo Lisbon Austin Santiago Monterrey Nairobi Manila " +
  "Spanish English Portuguese Japanese Korean Swahili French German Hindi Arabic " +
  "Invoices Reports Webhooks Roles Alerts Export Calendar Signatures Receipts Refunds Audit Permissions Templates " +
  "Acme Nimbus Orbital Lumen Vertex Kairo Folio North Breeze Falcon Arch Cobalt Amber Beacon " +
  "cards transfers subscriptions inventory payroll taxes customers suppliers orders").split(" ");

const rand = ((seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(7);
const FABRIC = Array.from({ length: 520 }, () => VOCAB[Math.floor(rand() * VOCAB.length)]);

const esc = (w: string) => w.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c as "&"]);
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function SignalText({
  phrases: phrasesProp, next = 0, prev = 0, label = "Next message", className,
}: SignalTextProps) {
  const phrases = (phrasesProp && phrasesProp.length ? phrasesProp : DEFAULT_PHRASES).map((p) => p.split(/\s+/).filter(Boolean));
  const phrasesKey = phrases.map((p) => p.join(" ")).join("|");
  const count = phrases.length;

  const stageRef = useRef<HTMLSpanElement>(null);
  const baseRef = useRef<HTMLSpanElement>(null);
  const signals = useRef<HTMLElement[]>([]);
  const lightTimer = useRef(0);

  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);

  const safeIndex = index % count;
  const live = useRef({ index: safeIndex, phrases });
  live.current = { index: safeIndex, phrases };

  const step = useCallback((d: number) => setIndex((i) => (i + d + count * 1000) % count), [count]);

  /* weave markup: random words with the phrase words slipped in */
  const render = useCallback((spread: number) => {
    const base = baseRef.current;
    if (!base) return;
    const fabric = FABRIC.map((w) => `<span>${esc(w)}</span>`);
    const inserts: { at: number; html: string }[] = [];
    const list = live.current.phrases;
    list.forEach((words, p) => {
      words.forEach((w, k) => {
        const at = Math.floor(spread * (k + (p + 1) / (list.length + 1)) / words.length);
        inserts.push({ at, html: `<span class="${s.s}" data-p="${p}" data-k="${k}" ><span class="${s.dim}">${esc(w)}</span><span class="${s.lit}" data-w="${esc(w)}">${esc(w)}</span></span>` });
      });
    });
    inserts.sort((a, b) => b.at - a.at).forEach(({ at, html }) => fabric.splice(at, 0, html));
    base.innerHTML = fabric.join(" ");
    signals.current = [...base.querySelectorAll<HTMLElement>(`.${s.s}`)];
  }, []);

  const paintSignals = useCallback((idx: number, instant: boolean) => {
    clearTimeout(lightTimer.current);
    const list = signals.current;
    const off = list.filter((n) => n.classList.contains(s.on) && +(n.dataset.p ?? -1) !== idx);
    off.forEach((n) => n.classList.remove(s.on));
    const light = () => list.forEach((n) => {
      n.style.setProperty("--st-d", instant || reduced() ? "0s" : `${+(n.dataset.k ?? 0) * 0.05}s`);
      n.classList.toggle(s.still, instant);
      n.classList.toggle(s.on, +(n.dataset.p ?? -1) === idx);
    });
    if (off.length && !instant && !reduced()) lightTimer.current = window.setTimeout(light, 180);
    else light();
  }, []);

  const layout = useCallback(() => {
    const stage = stageRef.current, base = baseRef.current;
    if (!stage || !base) return;
    const lh = parseFloat(getComputedStyle(base).lineHeight);
    if (!lh || !stage.clientHeight) return;
    const lines = Math.max(1, Math.floor((stage.clientHeight + 1) / lh));
    const h = lines * lh;
    base.style.height = `${h}px`;
    base.style.top = `${(stage.clientHeight - h) / 2}px`;

    render(0);
    let fit = base.children.length;
    for (let i = 0; i < base.children.length; i++) {
      const el = base.children[i] as HTMLElement;
      if (el.offsetTop + el.offsetHeight > h) { fit = i; break; }
    }
    let spread = fit * 0.92;
    for (let tries = 0; tries < 8; tries++) {
      render(Math.floor(spread));
      const last = signals.current.reduce((m, n) => Math.max(m, n.offsetTop + n.offsetHeight), 0);
      if (last <= h + 1) break;
      spread *= 0.9;
    }
    paintSignals(live.current.index, true);
  }, [render, paintSignals]);

  /* lay out again when the phrases change */
  useLayoutEffect(() => { layout(); }, [layout, phrasesKey]);

  /* lay out again when the box resizes */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === "undefined") return;
    let frame = 0, w = 0, h = 0;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width === w && height === h) return;
      w = width; h = height;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(layout);
    });
    ro.observe(stage);
    return () => { ro.disconnect(); cancelAnimationFrame(frame); };
  }, [layout]);

  /* first reveal, once fonts are ready */
  useEffect(() => {
    let dead = false, t = 0;
    const go = () => {
      if (dead) return;
      layout();
      signals.current.forEach((n) => n.classList.remove(s.on));
      setReady(true);
      if (reduced()) paintSignals(live.current.index, true);
      else t = window.setTimeout(() => paintSignals(live.current.index, false), 400);
    };
    if (typeof document !== "undefined" && document.fonts?.ready) document.fonts.ready.then(go);
    else go();
    return () => { dead = true; clearTimeout(t); clearTimeout(lightTimer.current); };
  }, [layout, paintSignals]);

  /* light the words of the current phrase */
  const firstIndex = useRef(true);
  useEffect(() => {
    if (firstIndex.current) { firstIndex.current = false; return; }
    paintSignals(safeIndex, false);
  }, [safeIndex, paintSignals]);

  /* test-panel props */
  const lastNext = useRef(next), lastPrev = useRef(prev);
  useEffect(() => { if (next !== lastNext.current) { lastNext.current = next; step(1); } }, [next, step]);
  useEffect(() => { if (prev !== lastPrev.current) { lastPrev.current = prev; step(-1); } }, [prev, step]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); step(1); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); step(-1); }
  };

  return (
    <div className={[s.root, ready && s.ready, className].filter(Boolean).join(" ")}>
      <span className={s.sr} aria-live="polite">{phrases[safeIndex].join(" ")}</span>
      <button type="button" className={s.surface} aria-label={label} onClick={() => step(1)} onKeyDown={onKey}>
        <span ref={stageRef} className={s.stage} aria-hidden="true">
          <span ref={baseRef} className={s.weave} />
        </span>
      </button>
    </div>
  );
}

export default SignalText;
