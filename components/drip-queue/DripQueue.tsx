// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import "./DripQueue.css";
import "../../tokens.css";

export interface DripQueueProps {
  /** Pending items the drop starts with. */
  count?: number;
  /** Increment to let one more item fall in. */
  drip?: number;
}

const MAX = 999;
const STRETCH = -0.045;
const STIFFNESS = 260;
const DAMPING = 13;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const clamp = (n: number) => Math.max(0, Math.min(MAX, Math.round(Number.isFinite(n) ? n : 0)));

export function DripQueue({ count = 7, drip = 0 }: DripQueueProps) {
  const [value, setValue] = useState(() => clamp(count));
  const [falling, setFalling] = useState<number[]>([]);
  const [lit, setLit] = useState(false);

  const bodyRef = useRef<HTMLSpanElement>(null);
  const spring = useRef({ x: 0, v: 0, target: 0, raf: 0, last: 0 });
  const inFlight = useRef(0);
  const nextId = useRef(0);
  const litTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firstLen = useRef(String(clamp(count)).length);
  const prevCount = useRef(count);
  const prevDrip = useRef(drip);

  // One spring drives stretch (negative) and squash (positive); it always continues from where it is.
  const run = useCallback(() => {
    const s = spring.current;
    if (s.raf) return;
    s.last = 0;
    const step = (t: number) => {
      const dt = s.last ? Math.min(0.032, (t - s.last) / 1000) : 0.016;
      s.last = t;
      s.v += (-STIFFNESS * (s.x - s.target) - DAMPING * s.v) * dt;
      s.x += s.v * dt;
      const done = Math.abs(s.v) < 0.002 && Math.abs(s.x - s.target) < 0.0005;
      if (done) {
        s.x = s.target;
        s.v = 0;
      }
      const el = bodyRef.current;
      if (el) el.style.transform = `scale(${(1 + s.x * 0.85).toFixed(4)}, ${(1 - s.x).toFixed(4)})`;
      s.raf = done ? 0 : requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  }, []);

  const land = useCallback(
    (id: number) => {
      setFalling((f) => f.filter((x) => x !== id));
      setValue((v) => clamp(v + 1));
      inFlight.current = Math.max(0, inFlight.current - 1);
      const s = spring.current;
      s.target = inFlight.current > 0 ? STRETCH : 0;
      s.v += 2.6;
      run();
      setLit(true);
      if (litTimer.current) clearTimeout(litTimer.current);
      litTimer.current = setTimeout(() => setLit(false), 420);
    },
    [run],
  );

  const add = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue((v) => clamp(v + 1));
      return;
    }
    const id = nextId.current++;
    inFlight.current += 1;
    setFalling((f) => [...f, id]);
    spring.current.target = STRETCH;
    run();
  }, [run]);

  useEffect(() => {
    if (prevCount.current === count) return;
    prevCount.current = count;
    setValue(clamp(count));
  }, [count]);

  useEffect(() => {
    if (prevDrip.current === drip) return;
    prevDrip.current = drip;
    add();
  }, [drip, add]);

  useEffect(() => {
    const s = spring.current;
    return () => {
      if (s.raf) cancelAnimationFrame(s.raf);
      s.raf = 0;
      if (litTimer.current) clearTimeout(litTimer.current);
    };
  }, []);

  const chars = String(value).split("");

  return (
    <div className="maito-drip-queue" data-lit={lit ? "true" : "false"}>
      <button type="button" className="maito-drip-queue-drop" aria-label="Add to queue" onClick={add}>
        <span className="maito-drip-queue-lift">
          {falling.map((id) => (
            <span key={id} className="maito-drip-queue-bead" aria-hidden="true" onAnimationEnd={() => land(id)} />
          ))}
          <span ref={bodyRef} className="maito-drip-queue-body">
            <span className="maito-drip-queue-shape">
              <span className="maito-drip-queue-aurora" />
            </span>
            <span className="maito-drip-queue-num" aria-hidden="true">
              {chars.map((c, i) => {
                const place = chars.length - 1 - i;
                return (
                  <span
                    key={place}
                    className={place >= firstLen.current ? "maito-drip-queue-col maito-drip-queue-col-in" : "maito-drip-queue-col"}
                  >
                    <span className="maito-drip-queue-strip" style={{ transform: `translateY(${-Number(c) * 10}%)` }}>
                      {DIGITS.map((d) => (
                        <span key={d} className="maito-drip-queue-digit">
                          {d}
                        </span>
                      ))}
                    </span>
                  </span>
                );
              })}
            </span>
          </span>
        </span>
      </button>
      <span className="maito-drip-queue-sr" aria-live="polite">
        {value} pending
      </span>
    </div>
  );
}

export default DripQueue;
