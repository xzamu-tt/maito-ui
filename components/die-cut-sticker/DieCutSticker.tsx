// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import "./DieCutSticker.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const s = {
  root: "maito-die-cut-sticker-root",
  peel: "maito-die-cut-sticker-peel",
  art: "maito-die-cut-sticker-art",
  stick: "maito-die-cut-sticker-stick",
  t: "maito-die-cut-sticker-t",
  edge: "maito-die-cut-sticker-edge",
  bed: "maito-die-cut-sticker-bed",
  ring: "maito-die-cut-sticker-ring",
  cut: "maito-die-cut-sticker-cut",
  face: "maito-die-cut-sticker-face",
  mk: "maito-die-cut-sticker-mk",
  g1: "maito-die-cut-sticker-g1",
  g2: "maito-die-cut-sticker-g2",
  g3: "maito-die-cut-sticker-g3",
  sr: "maito-die-cut-sticker-sr",
};

export type StickerSize = "s" | "m" | "l";

export type DieCutStickerProps = {
  /** Discount in percent shown on the sticker, 5 to 70. */
  discount?: number;
  /** Height of the sticker: small, medium or large. */
  size?: StickerSize;
  /** Counter: every increase sticks the sticker back on after it was peeled off. */
  restick?: number;
  className?: string;
};

const MIN = 5, MAX = 70;
const HEIGHT: Record<StickerSize, number> = { s: 38, m: 54, l: 70 };
const CAP = 29, PAD = 11, H = CAP + PAD * 2;
const clamp = (v: number) => Math.min(MAX, Math.max(MIN, Math.round(v)));

/* shadow per height above the surface; same function list so they interpolate */
const REST = "drop-shadow(0 1px 1px color-mix(in oklch, var(--maito-fg, #111111) 14%, transparent)) drop-shadow(0 8px 10px color-mix(in oklch, var(--maito-fg, #111111) 20%, transparent))";
const TIGHT = "drop-shadow(0 0 1px color-mix(in oklch, var(--maito-fg, #111111) 20%, transparent)) drop-shadow(0 2px 3px color-mix(in oklch, var(--maito-fg, #111111) 24%, transparent))";
const LIFT = "drop-shadow(0 2px 2px color-mix(in oklch, var(--maito-fg, #111111) 8%, transparent)) drop-shadow(0 20px 18px color-mix(in oklch, var(--maito-fg, #111111) 14%, transparent))";
const AWAY = "translateY(-24px) rotate(15deg) scale(1.14)";
const OUT = "cubic-bezier(.22, 1, .36, 1)";

export function DieCutSticker({
  discount = 30,
  size = "m",
  restick = 0,
  className,
}: DieCutStickerProps) {
  const value = clamp(discount);
  const label = `−${value}%`;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const maskId = `${uid}-shape`, glintId = `${uid}-glint`;
  const [stuck, setStuck] = useState(true);

  const ghost = useRef<SVGSVGElement>(null);
  const art = useRef<SVGSVGElement>(null);
  const face = useRef<SVGTextElement>(null);
  const stick = useRef<HTMLSpanElement>(null);
  const shine = useRef<SVGGElement>(null);
  const live = useRef<HTMLParagraphElement>(null);
  const motion = useRef<Animation | null>(null);
  const glint = useRef<Animation | null>(null);
  const on = useRef(true);
  const vbW = useRef(0);
  const prev = useRef({ value, restick });

  /* first paint estimate; fit() replaces it with the measured width */
  const estW = label.length * 27 + PAD * 2;
  const h = HEIGHT[size];

  /* both layers are sized to the label so the die-cut hugs the text */
  const fit = () => {
    const f = face.current;
    if (!f) return;
    const W = f.getComputedTextLength() + PAD * 2;
    for (const a of [ghost.current, art.current]) {
      if (!a) continue;
      a.setAttribute("viewBox", `${-PAD} ${-CAP - PAD} ${W} ${H}`);
      a.setAttribute("width", String((HEIGHT[size] * W) / H));
    }
    vbW.current = W;
  };

  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const say = (text: string) => { if (live.current) live.current.textContent = text; };

  /* where the sticker is right now: a running move is continued, never restarted */
  const pose = (fresh: Keyframe): Keyframe => {
    const el = stick.current;
    if (!el || motion.current?.playState !== "running") return fresh;
    const cs = getComputedStyle(el);
    return { transform: cs.transform, opacity: cs.opacity, filter: cs.filter };
  };

  const play = (frames: Keyframe[], duration: number) => {
    const el = stick.current;
    if (!el) return;
    motion.current?.cancel();
    motion.current = el.animate(frames, { duration, easing: OUT });
  };

  const stickOn = () => {
    on.current = true;
    setStuck(true);
    glint.current?.cancel();
    if (reduce()) { motion.current?.cancel(); return; }
    const from = pose({ transform: AWAY, opacity: 0, filter: LIFT });
    play(
      [
        { ...from, offset: 0, easing: "cubic-bezier(.3, 0, .6, 1)" },
        /* anticipation: one more breath up before it drops */
        { transform: "translateY(-28px) rotate(16deg) scale(1.17)", opacity: 1, filter: LIFT, offset: 0.16, easing: "cubic-bezier(.6, 0, .9, .5)" },
        /* contact: squashes flat on the surface */
        { transform: "translateY(0) rotate(-1.5deg) scale(.95)", opacity: 1, filter: TIGHT, offset: 0.5 },
        { transform: "translateY(0) rotate(.6deg) scale(1.03)", opacity: 1, filter: REST, offset: 0.76, easing: "ease-in-out" },
        { transform: "none", opacity: 1, filter: REST, offset: 1 },
      ],
      500,
    );
    /* the aurora crosses the cut edge once, as it lands */
    glint.current = shine.current?.animate(
      [{ transform: "translateX(0)" }, { transform: `translateX(${vbW.current + 70}px)` }],
      { duration: 720, delay: 250, easing: "ease-in-out" },
    ) ?? null;
  };

  const peelOff = () => {
    on.current = false;
    setStuck(false);
    glint.current?.cancel();
    if (reduce()) { motion.current?.cancel(); return; }
    const from = pose({ transform: "none", opacity: 1, filter: REST });
    play(
      [
        { ...from, offset: 0 },
        /* anticipation: pressed into the surface before it lets go */
        { transform: "translateY(1px) rotate(-2.5deg) scale(.97)", opacity: 1, filter: TIGHT, offset: 0.24, easing: "cubic-bezier(.34, 1.3, .64, 1)" },
        { transform: "translateY(-15px) rotate(11deg) scale(1.08)", opacity: 1, filter: LIFT, offset: 0.66, easing: "ease-out" },
        { transform: AWAY, opacity: 0, filter: LIFT, offset: 1 },
      ],
      440,
    );
  };

  /* refit whenever the label or the size changes, and once the font is in */
  useLayoutEffect(() => {
    fit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, size]);

  useEffect(() => {
    let dead = false;
    document.fonts?.ready.then(() => { if (!dead) fit(); });
    return () => { dead = true; motion.current?.cancel(); glint.current?.cancel(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* a new discount presses a fresh sticker on; restick brings a peeled one back */
  useEffect(() => {
    const p = prev.current;
    prev.current = { value, restick };
    if (p.value !== value) {
      stickOn();
      say(`${value}% off, stuck on`);
    } else if (p.restick !== restick && !on.current) {
      stickOn();
      say(`${value}% off, stuck on`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, restick]);

  const toggle = () => {
    if (on.current) {
      peelOff();
      say("Sticker peeled off");
    } else {
      stickOn();
      say(`${value}% off, stuck on`);
    }
  };

  return (
    <div className={`${s.root}${className ? " " + className : ""}`}>
      <button
        type="button"
        className={s.peel}
        aria-label={`${value}% off sticker`}
        aria-pressed={stuck}
        onClick={toggle}
        onKeyDown={(e) => {
          if ((e.key === "Delete" || e.key === "Backspace") && on.current) { e.preventDefault(); toggle(); }
        }}
      >
        {/* the bare spot the sticker leaves behind */}
        <svg ref={ghost} className={s.art} aria-hidden="true" height={h} width={(h * estW) / H} viewBox={`${-PAD} ${-CAP - PAD} ${estW} ${H}`}>
          <text className={`${s.t} ${s.edge}`} x="0" y="0">{label}</text>
          <text className={`${s.t} ${s.bed}`} x="0" y="0">{label}</text>
        </svg>
        <span ref={stick} className={s.stick} data-stuck={stuck}>
          <svg ref={art} className={s.art} aria-hidden="true" height={h} width={(h * estW) / H} viewBox={`${-PAD} ${-CAP - PAD} ${estW} ${H}`}>
            <defs>
              <mask id={maskId} maskUnits="userSpaceOnUse" x="-200" y="-200" width="1000" height="400">
                <text className={`${s.t} ${s.mk}`} x="0" y="0">{label}</text>
              </mask>
              <linearGradient id={glintId} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" className={s.g1} stopOpacity="0" />
                <stop offset=".3" className={s.g1} />
                <stop offset=".6" className={s.g2} />
                <stop offset=".85" className={s.g3} />
                <stop offset="1" className={s.g3} stopOpacity="0" />
              </linearGradient>
            </defs>
            <text className={`${s.t} ${s.ring}`} x="0" y="0">{label}</text>
            <text className={`${s.t} ${s.cut}`} x="0" y="0">{label}</text>
            <g mask={`url(#${maskId})`}>
              <g ref={shine}>
                <rect x="-62" y={-CAP - PAD} width="30" height={H} transform="skewX(-20)" fill={`url(#${glintId})`} />
              </g>
            </g>
            <text ref={face} className={`${s.t} ${s.face}`} x="0" y="0">{label}</text>
          </svg>
        </span>
      </button>
      <p className={s.sr} aria-live="polite" ref={live} />
    </div>
  );
}

export default DieCutSticker;
