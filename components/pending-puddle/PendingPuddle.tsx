// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import "./PendingPuddle.css";
import "../../tokens.css";

export type PendingPuddleDensity = "cozy" | "compact";

export interface PendingPuddleProps {
  /** Height of the pill. */
  density?: PendingPuddleDensity;
  /** Moves the clock forward or back, in days, to see the item soften and melt. */
  days?: number;
  /** Text of the pending item. */
  title?: string;
  className?: string;
}

const P = "maito-pending-puddle";
/* the item is three days old when the clock is at zero; a week melts it flat */
const START_AGE = 3, MELT_DAYS = 7;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeInOut = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function ageText(age: number) {
  const d = Math.round(age);
  return d < 1 ? "today" : d + (d === 1 ? " day" : " days");
}

/* every visual value follows the age; `s` is the jelly spring, `p` the press */
function pose(age: number, s = 0, p = 0, glow = 0) {
  const m = clamp(age / MELT_DAYS), soft = clamp((m - .35) / .65);
  const sy = (1 - .56 * soft * soft) * (1 + s) * (1 - .03 * p);
  const sx = (1 + .03 * m) * (1 - s * .45) * (1 - .03 * p);
  const drip = clamp((m - .2) / .3) * (1 - clamp((m - .7) / .25));
  return {
    body: `scale(${sx.toFixed(4)},${sy.toFixed(4)})`,
    shade: (1 - .45 * soft) * (1 - .6 * p),
    tint: m * .75,
    glow,
    text: `translateY(${(50 * (1 - sy)).toFixed(2)}%)`,
    foot: `scale(${(.7 + .3 * soft).toFixed(4)},${(.2 + .8 * soft).toFixed(4)})`,
    footOpacity: clamp((m - .5) / .2),
    drip: `scaleY(${drip.toFixed(4)})`,
  };
}

export function PendingPuddle({ density = "cozy", days = 0, title = "Reply to client", className }: PendingPuddleProps) {
  /* the first clock value draws the server markup; later changes are animated by the loop */
  const [days0] = useState(days);
  const rootRef = useRef<HTMLDivElement>(null);
  const api = useRef<{ setDays: (d: number) => void } | null>(null);
  const titleRef = useRef(title);
  titleRef.current = title;

  useEffect(() => {
    const root = rootRef.current!;
    const q = (s: string) => root.querySelector(`.${P}-${s}`) as HTMLElement;
    const pill = q("pill") as HTMLButtonElement, body = q("body"), shade = q("shade"), tint = q("tint"), aurora = q("aurora");
    const text = q("text"), ageEl = q("age"), foot = q("foot"), drip = q("drip"), live = q("sr");
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

    let clock = days0, born = days0 - START_AGE;
    const target = () => Math.max(0, clock - born);
    let age = target();
    let tween: { from: number; to: number; t0: number; dur: number; ease: (t: number) => number } | null = null;
    let s = 0, sv = 0, p = 0, pressed = false, glow = 0, glowUntil = 0;
    let raf = 0, last = 0, label = "", sayTimer = 0, tapTimer = 0;

    const draw = () => {
      const o = pose(age, s, p, glow);
      body.style.transform = o.body;
      shade.style.opacity = String(o.shade);
      tint.style.opacity = String(o.tint);
      aurora.style.opacity = String(o.glow);
      text.style.transform = o.text;
      foot.style.transform = o.foot;
      foot.style.opacity = String(o.footOpacity);
      drip.style.transform = o.drip;
      const l = ageText(age);
      if (l !== label) { label = l; ageEl.textContent = l; }
    };
    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(.034, (now - last) / 1000) : 1 / 60;
      last = now;
      if (mq.matches) {
        tween = null; age = target(); s = sv = glow = 0; p = pressed ? 1 : 0;
        draw(); last = 0;
        return;
      }
      if (tween) {
        const k = clamp((now - tween.t0) / tween.dur);
        age = tween.from + (tween.to - tween.from) * tween.ease(k);
        if (k >= 1) { age = tween.to; tween = null; }
      }
      /* press: quick feedback; jelly: an underdamped spring around rest */
      const pt = pressed ? 1 : 0;
      p += (pt - p) * (1 - Math.exp(-dt * 26));
      if (Math.abs(pt - p) < .004) p = pt;
      sv += (-190 * s - 11 * sv) * dt;
      s += sv * dt;
      if (Math.abs(s) < .0006 && Math.abs(sv) < .006) s = sv = 0;
      if (now < glowUntil) glow += (1 - glow) * (1 - Math.exp(-dt * 30));
      else glow = Math.max(0, glow - dt / .7);
      draw();
      if (tween || s !== 0 || sv !== 0 || p !== pt || glow > 0 || now < glowUntil) kick(); else last = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    /* always continues from the age on screen, so a change mid-flight never snaps */
    const go = (dur: number, ease: (t: number) => number) => {
      tween = { from: age, to: target(), t0: performance.now(), dur, ease };
      kick();
    };
    const remold = () => {
      born = clock;
      pressed = false;
      sv += 1.9;
      glowUntil = performance.now() + 140;
      go(460, easeOut);
      live.textContent = "";
      window.clearTimeout(sayTimer);
      sayTimer = window.setTimeout(() => { live.textContent = `${titleRef.current} remolded`; }, 30);
    };

    const down = (e: PointerEvent) => { if (e.button > 0) return; pressed = true; kick(); };
    const up = () => { if (pressed) { pressed = false; kick(); } };
    const click = (e: MouseEvent) => {
      window.clearTimeout(tapTimer);
      /* keyboard has no press phase: give it the same small counter-move first */
      if (e.detail === 0 && !mq.matches) { pressed = true; kick(); tapTimer = window.setTimeout(remold, 110); }
      else remold();
    };
    pill.addEventListener("pointerdown", down);
    pill.addEventListener("pointerleave", up);
    pill.addEventListener("pointercancel", up);
    pill.addEventListener("click", click);

    api.current = { setDays: d => { if (d === clock) return; clock = d; go(760, easeInOut); } };
    draw();
    return () => {
      cancelAnimationFrame(raf); window.clearTimeout(sayTimer); window.clearTimeout(tapTimer);
      pill.removeEventListener("pointerdown", down);
      pill.removeEventListener("pointerleave", up);
      pill.removeEventListener("pointercancel", up);
      pill.removeEventListener("click", click);
      api.current = null;
    };
  }, [days0]);

  useEffect(() => { api.current?.setDays(days); }, [days]);

  const age0 = Math.max(0, days0 + START_AGE), o = pose(age0);
  return (
    <div ref={rootRef} className={[P, density === "compact" && `${P}-compact`, className].filter(Boolean).join(" ")}>
      <button type="button" className={`${P}-pill`}>
        <span className={`${P}-foot`} style={{ transform: o.foot, opacity: o.footOpacity }} />
        <span className={`${P}-drip`} style={{ transform: o.drip }} />
        <span className={`${P}-body`} style={{ transform: o.body }}>
          <span className={`${P}-shade`} style={{ opacity: o.shade }} />
          <span className={`${P}-tint`} style={{ opacity: o.tint }} />
          <span className={`${P}-aurora`} style={{ opacity: 0 }} />
        </span>
        <span className={`${P}-text`} style={{ transform: o.text }}>
          <span className={`${P}-label`}>{title}</span>
          <span className={`${P}-age`}>{ageText(age0)}</span>
        </span>
      </button>
      <span className={`${P}-sr`} aria-live="polite" />
    </div>
  );
}
