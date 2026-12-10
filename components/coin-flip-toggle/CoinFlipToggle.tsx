// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./CoinFlipToggle.css";
import "../../tokens.css";

const P = "maito-coin-flip-toggle-";
export type CoinFlipUnit = { label: string; name: string };
export const DEFAULT_UNITS: [CoinFlipUnit, CoinFlipUnit] = [
  { label: "MXN", name: "Mexican pesos" },
  { label: "USD", name: "US dollars" },
];

export type CoinFlipToggleProps = {
  /** Show the second face (USD) instead of the first (MXN). */
  flipped?: boolean;
  /** The two faces: short label and spoken name. */
  units?: [CoinFlipUnit, CoinFlipUnit];
  ariaLabel?: string;
  /** Called when the coin is flipped by the pointer or the keyboard. */
  onFlip?: (unit: 0 | 1) => void;
  className?: string;
};

const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* The flip: wind back a little, turn on a spring that overshoots, come to rest.
   The spring keeps its position and velocity, so a new flip continues from where the coin is. */
function makeAnim(tilt: HTMLElement, coin: HTMLElement, shadow: HTMLElement) {
  const K = 170, C = 18, WIND = 110, WIND_DEG = 12, LIFT = 7;
  let angle = 0, vel = 0, to = 0, windTo = 0, windEnd = 0, raf = 0, last = 0;

  function draw() {
    const rad = (angle * Math.PI) / 180;
    const edge = Math.abs(Math.sin(rad));
    tilt.style.transform = `translate3d(0, ${(-LIFT * edge).toFixed(2)}px, 0) rotateX(10deg) rotateY(-14deg)`;
    coin.style.transform = `rotateY(${angle.toFixed(2)}deg)`;
    shadow.style.transform = `scaleX(${(1 - 0.7 * edge).toFixed(3)})`;
    shadow.style.opacity = (1 - 0.45 * edge).toFixed(3);
  }
  function tick(now: number) {
    const dt = Math.min(now - last, 32) / 1000;
    last = now;
    const goal = now < windEnd ? windTo : to;
    vel += (K * (goal - angle) - C * vel) * dt;
    angle += vel * dt;
    const done = now >= windEnd && Math.abs(to - angle) < 0.05 && Math.abs(vel) < 0.5;
    if (done) { angle = to; vel = 0; }
    draw();
    raf = done ? 0 : requestAnimationFrame(tick);
  }
  return {
    flipTo(n: number) {
      const next = n * 180;
      if (reduced()) { cancelAnimationFrame(raf); raf = 0; angle = to = next; vel = 0; draw(); return; }
      const now = performance.now();
      windTo = angle - Math.sign(next - angle) * WIND_DEG;
      windEnd = now + WIND;
      to = next;
      if (!raf) { last = now; raf = requestAnimationFrame(tick); }
    },
    snap(n: number) { angle = to = n * 180; vel = 0; draw(); },
    stop() { cancelAnimationFrame(raf); raf = 0; },
  };
}

export function CoinFlipToggle({
  flipped = false,
  ariaLabel = "Currency",
  units = DEFAULT_UNITS,
  onFlip,
  className,
}: CoinFlipToggleProps) {
  const [flips, setFlips] = useState(flipped ? 1 : 0);
  const [notice, setNotice] = useState("");
  const side = (flips % 2) as 0 | 1;

  const tiltRef = useRef<HTMLSpanElement>(null);
  const coinRef = useRef<HTMLSpanElement>(null);
  const shadowRef = useRef<HTMLSpanElement>(null);
  const animRef = useRef<ReturnType<typeof makeAnim> | null>(null);
  const prevFlips = useRef(flips);

  useLayoutEffect(() => {
    if (!tiltRef.current || !coinRef.current || !shadowRef.current) return;
    const a = makeAnim(tiltRef.current, coinRef.current, shadowRef.current);
    animRef.current = a;
    a.snap(prevFlips.current);
    return () => a.stop();
  }, []);

  useEffect(() => {
    if (prevFlips.current === flips) return;
    prevFlips.current = flips;
    animRef.current?.flipTo(flips);
    setNotice(units[flips % 2].name);
  }, [flips]); // eslint-disable-line react-hooks/exhaustive-deps

  /* the flipped prop sets the face */
  useEffect(() => {
    setFlips((f) => (f % 2 === (flipped ? 1 : 0) ? f : f + 1));
  }, [flipped]);

  return (
    <div className={className ? `${P}root ${className}` : `${P}root`} data-side={side}>
      <button
        type="button"
        className={`${P}btn`}
        role="switch"
        aria-checked={side === 1}
        aria-label={ariaLabel}
        onClick={() => { setFlips((f) => f + 1); onFlip?.((1 - side) as 0 | 1); }}
      >
        <span className={`${P}shadow`} ref={shadowRef} />
        <span className={`${P}press`}>
          <span className={`${P}tilt`} ref={tiltRef}>
            <span className={`${P}coin`} ref={coinRef}>
              {[8, 7, 6, 5, 4, 3, 2, 1, 0].map((i) => (
                <span key={i} className={`${P}slice`} style={{ transform: `translateZ(calc(var(--cft-t) * ${((i / 8 - 0.5) * 0.9).toFixed(3)}))` }} />
              ))}
              <span className={`${P}face ${P}front`}><span className={`${P}lbl`}>{units[0].label}</span></span>
              <span className={`${P}face ${P}back`}><span className={`${P}lbl`}>{units[1].label}</span></span>
            </span>
          </span>
        </span>
      </button>
      <span className={`${P}sr`} aria-live="polite">{notice}</span>
    </div>
  );
}

export default CoinFlipToggle;
