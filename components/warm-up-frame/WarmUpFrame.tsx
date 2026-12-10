// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "./WarmUpFrame.css";
import "../../tokens.css";

const s = {
  root: "maito-warm-up-frame",
  img: "maito-warm-up-frame-img",
  sheet: "maito-warm-up-frame-sheet",
  side: "maito-warm-up-frame-side",
  fill: "maito-warm-up-frame-fill",
  pct: "maito-warm-up-frame-pct",
  retry: "maito-warm-up-frame-retry",
  sr: "maito-warm-up-frame-sr",
};

/** Soft stand-in picture so the frame has something to reveal out of the box. */
const PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 30' preserveAspectRatio='none'%3E%3CradialGradient id='g' cx='.3' cy='.25' r='1'%3E%3Cstop stop-color='%23ffffff'/%3E%3Cstop offset='.55' stop-color='%23f7f7f7'/%3E%3Cstop offset='1' stop-color='%23dcdcdc'/%3E%3C/radialGradient%3E%3Crect width='40' height='30' fill='url(%23g)'/%3E%3C/svg%3E";

export type WarmUpRatio = "16-9" | "4-3" | "1-1" | "3-4";

export type WarmUpFrameProps = {
  /** Image to reveal. */
  src?: string;
  alt?: string;
  ratio?: WarmUpRatio;
  /** Download progress, 0 to 100. The photo is revealed when it reaches 100 and the image has loaded. */
  progress?: number;
  /** Called when the retry button is pressed after an error. */
  onRetry?: () => void;
  className?: string;
  style?: CSSProperties;
};

type Load = "loading" | "loaded" | "error";

const SIDES = ["top", "right", "bottom", "left"] as const;

export function WarmUpFrame({
  src = PLACEHOLDER,
  alt = "Photo",
  ratio = "4-3",
  progress = 64,
  onRetry = undefined,
  className = "",
  style = undefined,
}: WarmUpFrameProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [load, setLoad] = useState<Load>("loading");
  const [attempt, setAttempt] = useState(0);

  const pct = Math.round(Math.min(100, Math.max(0, Number.isFinite(progress) ? progress : 0)));
  const [shown, setShown] = useState(pct);
  const shownRef = useRef(pct);

  // An image that finished before hydration never fires onLoad.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete) setLoad(img.naturalWidth > 0 ? "loaded" : "error");
    else setLoad("loading");
  }, [src, attempt]);

  // The number rolls toward the target and the loop stops once it lands.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shownRef.current = pct;
      setShown(pct);
      return;
    }
    let raf = 0;
    const tick = () => {
      const gap = pct - shownRef.current;
      if (Math.abs(gap) < 0.5) {
        shownRef.current = pct;
        setShown(pct);
        return;
      }
      shownRef.current += gap * 0.18;
      setShown(Math.round(shownRef.current));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [pct]);

  const status = load === "error" ? "error" : load === "loaded" && pct >= 100 ? "loaded" : "loading";
  const loading = status === "loading";

  const retry = () => {
    setLoad("loading");
    setAttempt((a) => a + 1);
    onRetry?.();
  };

  return (
    <div
      className={[s.root, className].filter(Boolean).join(" ")}
      style={style}
      data-ratio={ratio}
      data-status={status}
      aria-busy={loading}
    >
      <img
        key={attempt}
        ref={imgRef}
        className={s.img}
        src={src}
        alt={status === "loaded" ? alt : ""}
        aria-hidden={status !== "loaded"}
        draggable={false}
        onLoad={() => setLoad("loaded")}
        onError={() => setLoad("error")}
      />
      <i className={s.sheet} aria-hidden="true" />

      {SIDES.map((side, i) => (
        <i key={side} className={s.side} data-side={side} style={{ "--wf-i": i } as CSSProperties} aria-hidden="true">
          <i
            className={s.fill}
            style={{ "--wf-fill": Math.min(1, Math.max(0, (pct - i * 25) / 25)) } as CSSProperties}
          />
        </i>
      ))}

      {loading && (
        <span
          className={s.sr}
          role="progressbar"
          aria-label={`Loading ${alt}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
        />
      )}
      <span className={s.pct} aria-hidden="true">
        {shown}%
      </span>

      {status === "error" && (
        <button type="button" className={s.retry} aria-label="Retry" onClick={retry}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 12a8 8 0 1 1-2.4-5.7" />
            <path d="M20 4v4.5h-4.5" />
          </svg>
        </button>
      )}

      <span className={s.sr} aria-live="polite">
        {status === "error" ? `Couldn't load ${alt}` : status === "loaded" ? `${alt} loaded` : ""}
      </span>
    </div>
  );
}

export default WarmUpFrame;
