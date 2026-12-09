// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "./HeatSharePill.css";
import "../../tokens.css";

const s = {
  root: "maito-heat-share-pill",
  button: "maito-heat-share-pill-button",
  label: "maito-heat-share-pill-label",
  link: "maito-heat-share-pill-link",
  copied: "maito-heat-share-pill-copied",
  dots: "maito-heat-share-pill-dots",
  dot: "maito-heat-share-pill-dot",
  badge: "maito-heat-share-pill-badge",
  aurora: "maito-heat-share-pill-aurora",
  icon: "maito-heat-share-pill-icon",
  check: "maito-heat-share-pill-check",
  sr: "maito-heat-share-pill-sr",
};

export type HeatSharePillSize = "regular" | "compact";

export type HeatSharePillProps = {
  link?: string;
  size?: HeatSharePillSize;
  onCopy?: (link: string) => void;
  className?: string;
  style?: CSSProperties;
};

const DOTS = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const STAGGER = 35;
const PULSE = 620;
const HOLD = 1600;

function shortLink(url: string) {
  const bare = url.replace(/^https?:\/\//, "");
  return bare.length <= 20 ? bare : `${bare.slice(0, 13)}…${bare.slice(-4)}`;
}

/** One dot's pulse, t in 0..1: a small dip, a swell that overshoots, a damped settle. */
function pulse(t: number) {
  if (t <= 0 || t >= 1) return 0;
  if (t < 0.16) return -0.3 * Math.sin((Math.PI * t) / 0.16);
  const u = (t - 0.16) / 0.84;
  return 1.9 * Math.exp(-4.2 * u) * Math.sin(2.2 * Math.PI * u) * (1 - u);
}

export function HeatSharePill({
  link = "https://floorplan.app/s/x7k",
  size = "regular",
  onCopy,
  className,
  style,
}: HeatSharePillProps) {
  const [copied, setCopied] = useState(false);
  const dotsRef = useRef<HTMLSpanElement>(null);
  const waves = useRef<number[]>([]);
  const raf = useRef(0);
  const timer = useRef(0);

  // Each copy adds a wave; waves sum, so a new one continues from where the dots are.
  const frame = useCallback((now: number) => {
    const dots = dotsRef.current?.children;
    const last = (DOTS.length - 1) * STAGGER + PULSE;
    waves.current = waves.current.filter((t0) => now - t0 < last);
    if (dots) {
      for (let i = 0; i < dots.length; i++) {
        const delay = (dots.length - 1 - i) * STAGGER;
        let v = 0;
        for (const t0 of waves.current) v += pulse((now - t0 - delay) / PULSE);
        const el = dots[i] as HTMLElement;
        el.style.transform = v ? `scale(${Math.max(0.4, 1 + v * 1.25).toFixed(3)})` : "";
        el.style.setProperty("--hsp-glow", Math.min(1, Math.max(0, v * 1.5)).toFixed(3));
      }
    }
    raf.current = waves.current.length ? requestAnimationFrame(frame) : 0;
  }, []);

  useEffect(() => () => {
    cancelAnimationFrame(raf.current);
    window.clearTimeout(timer.current);
  }, []);

  const copy = () => {
    navigator.clipboard?.writeText(link).catch(() => {});
    onCopy?.(link);
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), HOLD);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    waves.current.push(performance.now());
    if (!raf.current) raf.current = requestAnimationFrame(frame);
  };

  return (
    <div className={[s.root, className].filter(Boolean).join(" ")} data-size={size} data-copied={copied || undefined} style={style}>
      <button type="button" className={s.button} aria-label="Copy link" onClick={copy}>
        <span className={s.label} aria-hidden="true">
          <span className={s.link}>{shortLink(link)}</span>
          <span className={s.copied}>Link copied</span>
        </span>
        <span ref={dotsRef} className={s.dots} aria-hidden="true">
          {DOTS.map((i) => <span key={i} className={s.dot} />)}
        </span>
        <span className={s.badge} aria-hidden="true">
          <span className={s.aurora} />
          <svg className={s.icon} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="12" height="12" rx="3" /><path d="M5 15V6a3 3 0 0 1 3-3h7" />
          </svg>
          <svg className={s.check} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
      </button>
      <span className={s.sr} aria-live="polite">{copied ? "Link copied" : ""}</span>
    </div>
  );
}

export default HeatSharePill;
