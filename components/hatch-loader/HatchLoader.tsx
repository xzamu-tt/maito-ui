// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef } from "react";
import "./HatchLoader.css";
import "../../tokens.css";

export interface HatchLoaderProps {
  /** Run a simulated three-pass task on its own. */
  auto?: boolean;
  /** Progress from 0 to 3 when auto is off: one unit per pass. */
  value?: number;
  /** Break the pass in progress. */
  fail?: boolean;
  /** Increment to restart the simulated task. */
  replay?: number;
  /** Stage names, one per pass. */
  stages?: [string, string, string];
  className?: string;
}

const P = "maito-hatch-loader";
const W = 360, H = 225, CX = W / 2, CY = H / 2, D = Math.hypot(W, H) / 2 + 6;
const PASSES = [
  { angle: 45, gap: 9 },
  { angle: -45, gap: 9 },
  { angle: 0, gap: 6 },
];

type Status = "idle" | "running" | "done" | "error";
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function HatchLoader({ auto = true, value = 1.5, fail = false, replay = 0, stages = ["Uploading", "Processing", "Optimizing"], className }: HatchLoaderProps) {
  const uid = "hl" + useId().replace(/[^A-Za-z0-9_-]/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const store = useRef({ step: 0, frac: 0, status: "idle" as Status });
  const api = useRef<{ set: (p: Partial<typeof store.current>) => void } | null>(null);
  const stagesRef = useRef(stages);
  stagesRef.current = stages;
  const manual = useRef(false);

  useEffect(() => {
    const root = rootRef.current!;
    const $ = <T extends Element>(s: string) => [...root.querySelectorAll(s)] as T[];
    const sweeps = $<SVGRectElement>("[data-sweep]"), edges = $<SVGLineElement>("[data-edge]"), passes = $<SVGRectElement>("[data-pass]");
    const s = store.current;
    const shown = [0, 0, 0];
    let lastFrac = -1, lastMove = 0, last = 0, raf = 0, confirmed = false;
    /* a failed pass retracts: its target falls back to zero */
    const target = (k: number) => (k < s.step ? 1 : k === s.step && s.status !== "error" ? s.frac : 0);

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      const ease = reduced() ? 1 : 1 - Math.exp(-dt / 120);
      let moving = false;
      PASSES.forEach((_, k) => {
        const t = target(k);
        shown[k] += (t - shown[k]) * ease;
        if (Math.abs(t - shown[k]) < .001) shown[k] = t;
        if (shown[k] !== t) moving = true;
        const tf = `translate(${shown[k] * 2 * D} 0)`;
        sweeps[k].setAttribute("transform", tf);
        edges[k].setAttribute("transform", tf);
        edges[k].classList.toggle(`${P}-edge-on`, shown[k] > .002 && shown[k] < .998);
      });
      if (s.frac !== lastFrac) { lastFrac = s.frac; lastMove = now; }
      const stalled = s.status === "running" && now - lastMove > 900;
      passes.forEach((l, k) => l.classList.toggle(`${P}-stall`, stalled && k === s.step));
      if (!moving && s.status === "done" && !confirmed) {
        confirmed = true;
        root.classList.add(`${P}-done`);
        /* dip, spring past, rest; it always plays out, so nothing snaps */
        if (!reduced()) root.animate([
          { transform: "scale(1)", easing: "cubic-bezier(.22,1,.36,1)" },
          { transform: "scale(.96)", offset: .24, easing: "cubic-bezier(.34,1.56,.64,1)" },
          { transform: "scale(1)" },
        ], { duration: 520 });
      }
      /* keep watching for a stall only while the store says it is running */
      if (moving || (s.status === "running" && !stalled)) raf = requestAnimationFrame(frame);
      else last = 0;
    };

    const paint = () => {
      const { step, status } = s;
      if (status !== "done") { confirmed = false; root.classList.remove(`${P}-done`); }
      root.classList.toggle(`${P}-error`, status === "error");
      const name = status === "done" ? "Done" : status === "error" ? "Failed" : status === "idle" ? "Queued" : stagesRef.current[step];
      root.setAttribute("aria-valuenow", String(status === "done" ? 3 : step));
      root.setAttribute("aria-valuetext", status === "done" ? "done" : `pass ${step + 1} of 3, ${name}`);
      if (!raf) raf = requestAnimationFrame(frame);
    };
    api.current = { set: p => { Object.assign(s, p); paint(); } };
    paint();
    return () => { cancelAnimationFrame(raf); api.current = null; };
  }, []);

  /* controlled progress */
  useEffect(() => {
    if (auto) return;
    manual.current = true;
    const v = Math.max(0, Math.min(3, value));
    const step = Math.min(2, Math.floor(v)), frac = v - step;
    api.current?.set({ step, frac: v >= 3 ? 1 : frac, status: v >= 3 ? "done" : fail ? "error" : v > 0 ? "running" : "idle" });
  }, [auto, value, fail]);

  /* simulated task with a slow middle pass */
  useEffect(() => {
    if (!auto) return;
    const st = store.current;
    /* at mount the plate fills once and rests; the full task runs on Replay or when Simulate is turned on */
    if (replay === 0 && !manual.current) { api.current?.set({ step: 2, frac: 1, status: "done" }); return; }
    api.current?.set({ step: 0, frac: 0, status: "idle" });
    const plan = [{ ms: 1700 }, { ms: 2400, stallAt: .55, stallMs: 1800 }, { ms: 1500 }];
    let timer = 0, t0 = 0, stalled = 0;
    const start = window.setTimeout(() => {
      api.current?.set({ step: 0, frac: 0, status: "running" });
      t0 = performance.now();
      timer = window.setInterval(() => {
        if (st.status !== "running") return;
        const p = plan[st.step], now = performance.now();
        let frac = (now - t0 - stalled) / p.ms;
        if (p.stallAt && frac >= p.stallAt && stalled < (p.stallMs ?? 0)) { stalled = Math.min(p.stallMs ?? 0, stalled + 100); frac = p.stallAt; }
        if (frac >= 1) {
          if (st.step === 2) { clearInterval(timer); api.current?.set({ frac: 1, status: "done" }); return; }
          t0 = now; stalled = 0;
          api.current?.set({ step: st.step + 1, frac: 0 });
        } else if (Math.abs(frac - st.frac) > .001) api.current?.set({ frac });
      }, 100);
    }, reduced() ? 0 : 400);
    return () => { clearTimeout(start); clearInterval(timer); };
  }, [auto, replay]);

  useEffect(() => {
    if (!auto) return;
    const st = store.current;
    if (fail && st.status === "running") api.current?.set({ status: "error" });
  }, [auto, fail]);

  return (
    <div ref={rootRef} className={[P, className].filter(Boolean).join(" ")} role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={3} aria-valuenow={0}>
      <svg className={`${P}-plate`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          {PASSES.map((p, k) => (
            <pattern key={k} id={`${uid}p${k}`} width={p.gap} height={p.gap} patternUnits="userSpaceOnUse" patternTransform={`rotate(${p.angle + 90})`}>
              <line x1="0" y1="0" x2="0" y2={p.gap} className={`${P}-hatch`} />
            </pattern>
          ))}
          {PASSES.map((p, k) => (
            <mask key={k} id={`${uid}m${k}`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
              <g transform={`rotate(${p.angle} ${CX} ${CY})`}><rect data-sweep="" x={CX - 3 * D} y={CY - D} width={2 * D} height={2 * D} fill="#fff" /></g>
            </mask>
          ))}
        </defs>
        {PASSES.map((_, k) => (
          <g key={k} mask={`url(#${uid}m${k})`}><rect data-pass="" className={`${P}-pass`} width={W} height={H} fill={`url(#${uid}p${k})`} /></g>
        ))}
        {PASSES.map((p, k) => (
          <g key={k} transform={`rotate(${p.angle} ${CX} ${CY})`}>
            <line data-edge="" className={`${P}-edge`} x1={CX - D} y1={CY - D} x2={CX - D} y2={CY + D} />
          </g>
        ))}
      </svg>
      <div className={`${P}-aurora`} />
    </div>
  );
}
