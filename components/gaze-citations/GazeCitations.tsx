// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./GazeCitations.css";
import "../../tokens.css";

const s = {
  root: "maito-gaze-citations",
  eye: "maito-gaze-citations-eye",
  hole: "maito-gaze-citations-hole",
  gaze: "maito-gaze-citations-gaze",
  pupil: "maito-gaze-citations-pupil",
  num: "maito-gaze-citations-num",
  sr: "maito-gaze-citations-sr",
};

export interface GazeCitationsProps {
  /** Citation number shown in the pupil. */
  number?: number;
  /** Whether the citation is selected. Pressing the eye toggles it. */
  selected?: boolean;
  size?: "regular" | "compact";
  /** Milliseconds the eye stays closed before it opens. */
  verifyDelay?: number;
  /** Number that, each time it changes, closes the eye and opens it again. */
  verify?: number;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
}

type Lid = "closed" | "squint" | "open";

/* how far the pupil may travel from the centre, in px */
const REACH = {
  regular: { x: 16, y: 3 },
  compact: { x: 11, y: 2 },
};

const SQUINT_MS = 140;

export function GazeCitations({
  number = 1,
  selected = false,
  size = "regular",
  verifyDelay = 500,
  verify = 0,
  ariaLabel = "Source",
  className,
  style,
}: GazeCitationsProps) {
  const [lid, setLid] = useState<Lid>("closed");
  const [on, setOn] = useState(selected);
  const [announce, setAnnounce] = useState("");

  const eyeRef = useRef<HTMLButtonElement>(null);
  const gazeRef = useRef<HTMLSpanElement>(null);
  const reducedRef = useRef(false);
  const blinkRef = useRef(0);

  useEffect(() => setOn(selected), [selected]);

  /* verification: closed, a short squeeze, then the eye springs open */
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    reducedRef.current = reduced;
    if (reduced) {
      setLid("open");
      setAnnounce("Source verified");
      return;
    }
    setLid("closed");
    setAnnounce("");
    const timers = [
      window.setTimeout(() => setLid("squint"), verifyDelay),
      window.setTimeout(() => {
        setLid("open");
        setAnnounce("Source verified");
      }, verifyDelay + SQUINT_MS),
    ];
    return () => timers.forEach(clearTimeout);
  }, [verify, verifyDelay]);

  /* gaze: the pupil follows the pointer on a spring and rests when it settles */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const reach = REACH[size];
    const pos = { x: 0, y: 0 };
    const vel = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    let raf = 0;
    let last = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      vel.x += ((target.x - pos.x) * 170 - vel.x * 18) * dt;
      vel.y += ((target.y - pos.y) * 170 - vel.y * 18) * dt;
      pos.x += vel.x * dt;
      pos.y += vel.y * dt;
      const settled =
        Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) < 0.05 && Math.abs(vel.x) + Math.abs(vel.y) < 0.5;
      if (settled) {
        pos.x = target.x;
        pos.y = target.y;
        vel.x = vel.y = 0;
        raf = 0;
      } else {
        raf = requestAnimationFrame(tick);
      }
      if (gazeRef.current) gazeRef.current.style.transform = `translate(${pos.x.toFixed(2)}px, ${pos.y.toFixed(2)}px)`;
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const onMove = (ev: PointerEvent) => {
      const eye = eyeRef.current;
      if (!eye) return;
      const box = eye.getBoundingClientRect();
      const dx = ev.clientX - (box.left + box.width / 2);
      const dy = ev.clientY - (box.top + box.height / 2);
      const far = Math.hypot(dx, dy);
      /* soft limit: the pupil nears the rim but never hits it */
      const pull = far === 0 ? 0 : far / (far + 90) / far;
      target.x = dx * pull * reach.x;
      target.y = dy * pull * reach.y;
      wake();
    };
    const rest = () => {
      target.x = target.y = 0;
      wake();
    };
    /* a finger does not hover: the eye looks at each tap, then goes back to the centre */
    let back = 0;
    const onDown = (ev: PointerEvent) => {
      if (ev.pointerType !== "touch") return;
      clearTimeout(back);
      onMove(ev);
      back = window.setTimeout(rest, 900);
    };
    const onLeave = (ev?: Event) => {
      if ((ev as PointerEvent | undefined)?.pointerType === "touch") return;
      rest();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(back);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [size]);

  useEffect(() => () => clearTimeout(blinkRef.current), []);

  const press = () => {
    setOn((v) => !v);
    if (reducedRef.current || lid !== "open") return;
    /* blink as the selection changes */
    setLid("squint");
    clearTimeout(blinkRef.current);
    blinkRef.current = window.setTimeout(() => setLid("open"), SQUINT_MS);
  };

  return (
    <div className={[s.root, className].filter(Boolean).join(" ")} data-size={size} style={style}>
      <button
        ref={eyeRef}
        type="button"
        className={s.eye}
        data-lid={lid}
        aria-pressed={on}
        aria-label={`${ariaLabel} ${number}`}
        onClick={press}
      >
        <span className={s.hole}>
          <span ref={gazeRef} className={s.gaze}>
            <span className={s.pupil}>
              <span key={number} className={s.num} aria-hidden="true">
                {number}
              </span>
            </span>
          </span>
        </span>
      </button>
      <span className={s.sr} aria-live="polite">
        {announce}
      </span>
    </div>
  );
}

export default GazeCitations;
