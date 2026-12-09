// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import "./CurlUploadMane.css";
import "../../tokens.css";

const p = "maito-curl-upload-mane";
const SPRING = "cubic-bezier(.34,1.56,.64,1)";
const UP = 1 / 3.2; /* progress per second while it uploads */
const DOWN = -2.6; /* progress per second while it unrolls */

export type CurlUploadManeProps = {
  /** Name of the file on the button. */
  title?: string;
  /** Change this number to replay the upload. */
  replay?: number;
  className?: string;
};

/* the curl: a short stem that rolls into a tightening spiral */
const CURL_PTS = (() => {
  const pts: [number, number][] = [[0, 16], [0, 8]];
  const n = 46, turns = 1.35;
  for (let i = 1; i <= n; i++) {
    const t = i / n, ph = Math.PI / 2 + t * turns * 2 * Math.PI, rho = 12 * (1 - 0.72 * t);
    pts.push([Number((rho * Math.cos(ph)).toFixed(2)), Number((-4 + rho * Math.sin(ph)).toFixed(2))]);
  }
  return pts;
})();
const CURL = "M" + CURL_PTS.map(q => `${q[0]} ${q[1]}`).join(" L");
/* one short line per step, so the curl draws with opacity only */
const SEGS = CURL_PTS.slice(1).map((q, i) => {
  const a = CURL_PTS[i];
  return { x1: a[0], y1: a[1], x2: q[0], y2: q[1], len: Math.hypot(q[0] - a[0], q[1] - a[1]), at: 0 };
});
const CURL_LEN = SEGS.reduce((s, g) => { g.at = s; return s + g.len; }, 0);

export function CurlUploadMane({
  title = "brief.pdf",
  replay = 0,
  className,
}: CurlUploadManeProps) {
  const [prog, setProg] = useState(0);
  const [goal, setGoal] = useState<"up" | "down">("down");
  const [say, setSay] = useState("");
  const sim = useRef({ p: 0, v: 0, goal: "down" as "up" | "down", again: false });
  const raf = useRef(0);
  const last = useRef(0);
  const reduce = useRef(false);
  const first = useRef(true);
  const swayRef = useRef<SVGGElement>(null);
  const titleRef = useRef(title);
  titleRef.current = title;
  const grad = `cum${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  /* one-shot moves on the curl: the tip back before it rolls, the pop when it lands */
  const sway = (frames: Keyframe[], ms: number, easing: string) => {
    if (!reduce.current) swayRef.current?.animate(frames, { duration: ms, easing });
  };

  const step = (now: number) => {
    const s = sim.current;
    const dt = last.current ? Math.min(0.05, (now - last.current) / 1000) : 0;
    last.current = now;
    /* speed eases toward its target, so a change of mind keeps the current position and speed */
    s.v += ((s.goal === "up" ? UP : DOWN) - s.v) * Math.min(1, dt * 9);
    s.p += s.v * dt;
    let rest = false;
    if (s.goal === "up" && s.p >= 1) {
      s.p = 1; s.v = 0; rest = true;
      setSay(`${titleRef.current} uploaded`);
      sway([{ transform: "none" }, { transform: "rotate(9deg) scale(1.16)", offset: 0.34 }, { transform: "none" }], 500, SPRING);
    } else if (s.goal === "down" && s.p <= 0) {
      s.p = 0; s.v = 0;
      if (s.again) { s.again = false; begin(); } else rest = true;
    }
    setProg(s.p);
    if (rest) { raf.current = 0; last.current = 0; } else raf.current = requestAnimationFrame(step);
  };
  const kick = () => { if (!raf.current) { last.current = 0; raf.current = requestAnimationFrame(step); } };

  const begin = () => {
    const s = sim.current;
    s.goal = "up"; setGoal("up");
    if (reduce.current) { s.p = 1; setProg(1); setSay(`${titleRef.current} uploaded`); return; }
    if (s.p < 0.02) sway([{ transform: "none" }, { transform: "rotate(-18deg) scale(.86)", offset: 0.38 }, { transform: "none" }], 440, SPRING);
    kick();
  };
  const unroll = (again: boolean) => {
    const s = sim.current;
    s.goal = "down"; s.again = again; setGoal("down");
    if (reduce.current) { s.p = 0; setProg(0); if (again) begin(); return; }
    kick();
  };

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(raf.current);
  }, []);

  /* plays once on mount, and again when replay changes */
  useEffect(() => {
    if (first.current) { first.current = false; begin(); return; }
    if (sim.current.p > 0) unroll(true); else begin();
  }, [replay]); // eslint-disable-line react-hooks/exhaustive-deps

  const done = goal === "up" && prog >= 1;
  const state = done ? "done" : goal === "up" ? "up" : "idle";

  const press = () => {
    if (state === "up") { setSay("Upload canceled"); unroll(false); }
    else if (state === "done") { setSay(""); unroll(true); }
    else begin();
  };

  const drawn = prog * CURL_LEN;

  return (
    <div className={[p, className].filter(Boolean).join(" ")}>
      <button
        type="button"
        className={`${p}-btn`}
        data-s={state}
        aria-label={state === "up" ? "Cancel upload" : state === "done" ? "Upload again" : "Start upload"}
        onClick={press}
      >
        <svg className={`${p}-svg`} viewBox="-18 -20 36 40" aria-hidden="true">
          <defs>
            <linearGradient id={grad} gradientUnits="userSpaceOnUse" x1="-12" y1="16" x2="12" y2="-16">
              <stop offset="0" className={`${p}-g0`} />
              <stop offset=".2" className={`${p}-g1`} />
              <stop offset=".6" className={`${p}-g2`} />
              <stop offset="1" className={`${p}-g3`} />
            </linearGradient>
          </defs>
          <g ref={swayRef} className={`${p}-sway`}>
            <g className={`${p}-roll`} style={{ transform: `rotate(${((1 - prog) * -35).toFixed(2)}deg) scale(${(0.86 + 0.14 * prog).toFixed(3)})` }}>
              <path d={CURL} className={`${p}-track`} />
              {SEGS.map((g, i) => (
                <line
                  key={i}
                  className={`${p}-seg`}
                  x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2}
                  style={{ opacity: Number(Math.max(0, Math.min(1, (drawn - g.at) / g.len)).toFixed(3)) }}
                />
              ))}
              <path d={CURL} className={`${p}-aurora`} stroke={`url(#${grad})`} />
            </g>
          </g>
        </svg>
        <span className={`${p}-title`}>{title}</span>
        <span className={`${p}-value`}>{Math.round(prog * 100)}%</span>
      </button>
      <p className={`${p}-sr`} aria-live="polite">{say}</p>
    </div>
  );
}
