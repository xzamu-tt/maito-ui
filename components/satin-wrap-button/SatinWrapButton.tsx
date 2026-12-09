// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useReducer, useRef, useState } from "react";
import "./SatinWrapButton.css";
import "../../tokens.css";

const p = "maito-satin-wrap-button";
const GAP = 3;
const RIBBON = 3;
const PAD = GAP + RIBBON + 2;

export type SatinWrapButtonSize = "compact" | "default" | "large";

export type SatinWrapButtonProps = {
  label?: string;
  busyLabel?: string;
  doneLabel?: string;
  errorLabel?: string;
  size?: SatinWrapButtonSize;
  resetAfter?: number;
  action?: (report: (fraction: number) => void) => Promise<unknown>;
  className?: string;
};

type Phase = "idle" | "busy" | "done" | "error";
type State = { phase: Phase; progress: number | null };
type Action = { type: "start" } | { type: "progress"; value: number } | { type: "done" } | { type: "fail" } | { type: "reset" };

const ORDER: Phase[] = ["idle", "busy", "done", "error"];

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "start":
      return { phase: "busy", progress: null };
    case "progress":
      return s.phase === "busy" ? { ...s, progress: Math.min(1, Math.max(0, a.value)) } : s;
    case "done":
      return { phase: "done", progress: null };
    case "fail":
      return { phase: "error", progress: null };
    case "reset":
      return { phase: "idle", progress: null };
  }
}

const wait = () => new Promise((r) => window.setTimeout(r, 2400));

function stadium(w: number, h: number) {
  const o = GAP + RIBBON / 2;
  const x0 = PAD - o;
  const y0 = PAD - o;
  const x1 = PAD + w + o;
  const y1 = PAD + h + o;
  const r = h / 2 + o;
  return `M${x0 + r} ${y1}A${r} ${r} 0 0 1 ${x0 + r} ${y0}L${x1 - r} ${y0}A${r} ${r} 0 0 1 ${x1 - r} ${y1}Z`;
}

export function SatinWrapButton({
  label = "Publish",
  busyLabel = "Publishing…",
  doneLabel = "Published",
  errorLabel = "Retry",
  size = "default",
  resetAfter = 2500,
  action = wait,
  className,
}: SatinWrapButtonProps) {
  const [s, dispatch] = useReducer(reducer, { phase: "idle", progress: null });
  const [sealed, setSealed] = useState(false);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const run = useRef(0);
  const btn = useRef<HTMLButtonElement>(null);
  const ribbon = useRef<SVGPathElement>(null);
  const m = useRef({ pos: 0, target: 0, tau: 140, raf: 0, last: 0, seal: false });

  useLayoutEffect(() => {
    const el = btn.current;
    if (!el) return;
    const measure = () => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      setBox((b) => (b.w === w && b.h === h ? b : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(
    () => () => {
      run.current += 1;
      cancelAnimationFrame(m.current.raf);
    },
    [],
  );

  // The ribbon head follows its target from wherever it is: wrap, close, or unwind.
  useEffect(() => {
    const k = m.current;
    const paint = () => {
      const el = ribbon.current;
      if (!el) return;
      el.style.strokeDasharray = `${k.pos} ${k.pos >= 1 ? 0 : 1}`;
      el.style.opacity = k.pos > 0.004 ? "1" : "0";
    };
    const land = () => {
      k.pos = k.target;
      k.raf = 0;
      paint();
      if (k.seal && k.pos === 1) setSealed(true);
    };
    k.seal = s.phase === "done";
    if (s.phase === "busy") {
      k.target = s.progress === null ? 0.88 : s.progress;
      k.tau = s.progress === null ? 1500 : 160;
    } else if (s.phase === "done") {
      k.target = 1;
      k.tau = 90;
    } else {
      k.target = 0;
      k.tau = 130;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(k.raf);
      land();
      return;
    }
    if (k.raf) return;
    k.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(50, now - k.last);
      k.last = now;
      k.pos += (k.target - k.pos) * (1 - Math.exp(-dt / k.tau));
      if (Math.abs(k.target - k.pos) < 0.0015) return land();
      paint();
      k.raf = requestAnimationFrame(tick);
    };
    k.raf = requestAnimationFrame(tick);
  }, [s.phase, s.progress, box.w]);

  useEffect(() => {
    if (s.phase !== "done") setSealed(false);
  }, [s.phase]);

  useEffect(() => {
    if (!sealed || !(resetAfter > 0) || !Number.isFinite(resetAfter)) return;
    const t = window.setTimeout(() => dispatch({ type: "reset" }), resetAfter);
    return () => window.clearTimeout(t);
  }, [sealed, resetAfter]);

  const press = () => {
    if (s.phase === "busy" || s.phase === "done") return;
    const token = ++run.current;
    dispatch({ type: "start" });
    action((value) => token === run.current && dispatch({ type: "progress", value })).then(
      () => token === run.current && dispatch({ type: "done" }),
      () => token === run.current && dispatch({ type: "fail" }),
    );
  };

  const svgW = box.w + PAD * 2;
  const svgH = box.h + PAD * 2;
  const gid = `${p}-g${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  // The busy label stays until the ribbon has closed.
  const shown: Phase = s.phase === "done" && !sealed ? "busy" : s.phase;
  const at = ORDER.indexOf(shown);
  const labels: [Phase, string][] = [["idle", label], ["busy", busyLabel], ["done", doneLabel], ["error", errorLabel]];
  const said = shown === "busy" ? busyLabel.replace(/…|\.\.\.$/, "") : shown === "done" ? doneLabel : shown === "error" ? errorLabel : "";

  return (
    <span className={[p, className].filter(Boolean).join(" ")} data-size={size} data-phase={s.phase} data-sealed={sealed || undefined}>
      <button ref={btn} type="button" className={`${p}-button`} aria-busy={s.phase === "busy"} onClick={press}>
        <span className={`${p}-stack`}>
          {labels.map(([phase, text], i) => (
            <span key={phase} className={`${p}-label`} data-phase={phase} data-on={shown === phase || undefined} data-past={i < at || undefined} aria-hidden={shown === phase ? undefined : true}>
              {text}
            </span>
          ))}
        </span>
      </button>
      {box.w > 0 && (
        <svg className={`${p}-ribbon`} width={svgW} height={svgH} viewBox={`0 0 ${svgW} ${svgH}`} aria-hidden="true">
          <defs>
            <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={svgW} y2={svgH}>
              <stop offset="0" className={`${p}-stop-a`} />
              <stop offset=".5" className={`${p}-stop-b`} />
              <stop offset="1" className={`${p}-stop-c`} />
            </linearGradient>
          </defs>
          <path ref={ribbon} className={`${p}-satin`} d={stadium(box.w, box.h)} pathLength={1} stroke={`url(#${gid})`} />
        </svg>
      )}
      <span className={`${p}-sr`} aria-live="polite">{said}</span>
    </span>
  );
}

export default SatinWrapButton;
