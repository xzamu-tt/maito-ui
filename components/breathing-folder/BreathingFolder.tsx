// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import "./BreathingFolder.css";
import "../../tokens.css";

const P = "maito-breathing-folder";
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export type BreathingFolderProps = {
  /** The folder breathes in (its mouth opens a little) while hovered. */
  breathe?: boolean;
  /** Raise this number to drop one more photo into the folder. */
  add?: number;
  /** Name shown on the folder. */
  label?: string;
  className?: string;
};

type Phase = "rest" | "open" | "gulp";

export function BreathingFolder({ breathe = true, add = 0, label = "Photos", className = "" }: BreathingFolderProps) {
  const [count, setCount] = useState(12);
  const [phase, setPhase] = useState<Phase>("rest");
  const [sheets, setSheets] = useState<number[]>([]);
  const seq = useRef(0);
  const timers = useRef(new Set<number>());
  const restT = useRef(0);

  const later = useCallback((fn: () => void, ms: number) => {
    const t = window.setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
    return t;
  }, []);

  const feed = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount((n) => n + 1);
      return;
    }
    const id = ++seq.current;
    setSheets((s) => [...s, id]);
    /* a new photo mid-gulp reopens the mouth from wherever it is */
    window.clearTimeout(restT.current);
    setPhase("open");
    later(() => {
      setCount((n) => n + 1);
      if (id !== seq.current) return;
      setPhase("gulp");
      restT.current = later(() => setPhase("rest"), 150);
    }, 300);
  }, [later]);

  const seen = useRef(add);
  useEffect(() => {
    if (add === seen.current) return;
    seen.current = add;
    feed();
  }, [add, feed]);

  useEffect(() => {
    const all = timers.current;
    return () => all.forEach((t) => window.clearTimeout(t));
  }, []);

  const digits = String(count).split("");

  return (
    <div className={`${P} ${className}`.trim()} data-breathe={breathe}>
      <button type="button" className={`${P}-folder`} data-phase={phase} aria-label="Add photo to folder" onClick={feed}>
        <span className={`${P}-art`} aria-hidden="true">
          <span className={`${P}-back`} />
          <span className={`${P}-peek`} />
          <span className={`${P}-peek`} />
          {sheets.map((id) => (
            <span key={id} className={`${P}-sheet`} onAnimationEnd={() => setSheets((s) => s.filter((x) => x !== id))} />
          ))}
          <span className={`${P}-front`} />
        </span>
        <span className={`${P}-meta`} aria-hidden="true">
          <span className={`${P}-name`}>{label}</span>
          <span className={`${P}-count`}>
            {digits.map((d, i) => (
              <span key={digits.length - i} className={`${P}-digit`}>
                <span className={`${P}-reel`} style={{ transform: `translateY(-${Number(d) * 10}%)` }}>
                  {DIGITS.map((n) => (
                    <span key={n}>{n}</span>
                  ))}
                </span>
              </span>
            ))}
          </span>
        </span>
      </button>
      <span className={`${P}-live`} aria-live="polite">
        {count} photos
      </span>
    </div>
  );
}

export default BreathingFolder;
