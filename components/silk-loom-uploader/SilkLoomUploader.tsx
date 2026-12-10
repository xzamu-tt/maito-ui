// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./SilkLoomUploader.css";
import "../../tokens.css";

const p = "maito-silk-loom-uploader";
const DUR = { slow: 2.2, normal: 1.7, fast: 1.1 };
const PACE = [1, 0.82, 1.15, 0.9, 1.25, 0.76, 1.05, 0.95, 1.2];
export const DEFAULT_NAMES = ["brief.pdf", "cover.jpg", "notes.md", "deck.key", "palette.ase", "budget.xlsx", "logo.svg", "demo.mp4", "fonts.zip"];

export type SilkLoomUploaderSpeed = keyof typeof DUR;
type State = "wait" | "up" | "done" | "error";
type Thread = { id: number; name: string; state: State; p: number; delay: number; pace: number; failAt: number };

export type SilkLoomUploaderProps = {
  /** How many simulated files start on the loom. */
  files?: number;
  /** How many of them snap partway through. */
  failures?: number;
  /** How fast the cloth is woven. */
  speed?: SilkLoomUploaderSpeed;
  /** File names shown on the threads, reused in order. */
  names?: string[];
  /** Change this number to weave again from scratch. */
  replay?: number;
  className?: string;
};

const seed = (n: number, failures: number, names: string[]): Thread[] => {
  const fail = [1, n - 1].slice(0, failures);
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1, name: names[i % names.length], state: "wait", p: 0, delay: 0.1 + i * 0.12, pace: PACE[i % PACE.length],
    failAt: fail[0] === i ? 0.46 : fail[1] === i ? 0.71 : 0,
  }));
};

const pct = (t: Thread) => Math.round(t.p * 100);

export function SilkLoomUploader({
  files = 6,
  failures = 1,
  speed = "normal",
  replay = 0,
  names = DEFAULT_NAMES,
  className,
}: SilkLoomUploaderProps) {
  const n0 = Math.max(3, Math.min(9, Math.round(files)));
  const f0 = Math.max(0, Math.min(2, Math.round(failures)));
  const [threads, setThreads] = useState<Thread[]>(() => seed(n0, f0, names));
  const rootRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const dur = DUR[speed] ?? DUR.normal;

  /* a new loom when the setup changes */
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setThreads(seed(n0, f0, names));
  }, [n0, f0, replay]);

  /* the simulated upload: a frame loop that only runs while something is still weaving */
  const busy = threads.some(t => t.state === "wait" || t.state === "up");
  useEffect(() => {
    if (!busy) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setThreads(prev => prev.map(t => {
        if (t.state !== "wait" && t.state !== "up") return t;
        return t.failAt ? { ...t, p: t.failAt, failAt: 0, state: "error" } : { ...t, p: 1, state: "done" };
      }));
      return;
    }
    let last = performance.now();
    let raf = requestAnimationFrame(function step(now: number) {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      setThreads(prev => prev.map(t => {
        if (t.state === "wait") return t.delay - dt <= 0 ? { ...t, state: "up", delay: 0 } : { ...t, delay: t.delay - dt };
        if (t.state !== "up") return t;
        const np = Math.min(1, t.p + dt / (dur * t.pace));
        if (t.failAt && np >= t.failAt) return { ...t, p: t.failAt, failAt: 0, state: "error" };
        return { ...t, p: np, state: np >= 1 ? "done" : "up" };
      }));
      raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [busy, dur]);

  const done = threads.filter(t => t.state === "done").length;
  const errors = threads.filter(t => t.state === "error").length;
  const complete = done === threads.length;

  const retry = (id: number) =>
    setThreads(prev => prev.map(t => (t.id === id && t.state === "error" ? { ...t, state: "up" } : t)));

  const onKey = (e: KeyboardEvent<HTMLDivElement>, i: number) => {
    const k = e.key, n = threads.length;
    const go = (j: number) => {
      e.preventDefault();
      (rootRef.current?.querySelectorAll(`.${p}-row`)[(j + n) % n] as HTMLElement | undefined)?.focus();
    };
    if (k === "ArrowDown" || k === "ArrowRight") go(i + 1);
    else if (k === "ArrowUp" || k === "ArrowLeft") go(i - 1);
    else if (k === "Home") go(0);
    else if (k === "End") go(n - 1);
    else if (k === "r" || k === "R" || k === "Enter" || k === " ") { e.preventDefault(); retry(threads[i].id); }
  };

  return (
    <div ref={rootRef} className={[p, className].filter(Boolean).join(" ")}>
      <div className={`${p}-cloth`} role="group" aria-label="Files" data-done={complete}>
        {threads.map((t, i) => (
          <div
            key={t.id}
            data-s={t.state}
            className={`${p}-row`}
            style={{ "--p": t.p, "--i": i } as CSSProperties}
            tabIndex={0}
            role="progressbar"
            aria-label={t.name}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct(t)}
            aria-valuetext={t.state === "error" ? `${pct(t)}%, snapped. Press R to retry` : t.state === "done" ? "Done" : `${pct(t)}%`}
            onKeyDown={e => onKey(e, i)}
            onClick={() => retry(t.id)}
          >
            <span className={`${p}-track`} aria-hidden="true">
              <span className={`${p}-fill`}>
                <span className={`${p}-ink`} />
                <span className={`${p}-knot`} />
              </span>
              <span className={`${p}-warp`} />
            </span>
          </div>
        ))}
      </div>
      <p className={`${p}-sr`} aria-live="polite">{`${done} of ${threads.length} done${errors ? `, ${errors} snapped` : ""}`}</p>
    </div>
  );
}
