// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import "./TaskTray.css";
import "../../tokens.css";

const P = "maito-task-tray-";
const c = (...n: (string | false | undefined)[]) => n.filter(Boolean).map((x) => P + x).join(" ");

export type TaskTraySize = "regular" | "compact";

export type TaskTrayProps = {
  /** "regular" or "compact" tray with smaller rings. */
  size?: TaskTraySize;
  /** How many task rings the tray holds (0 to 6). */
  count?: number;
  /** Number that puts every task back to its starting progress each time it increases. */
  restart?: number;
  /** Task names, one per ring in order; the icons stay. */
  names?: string[];
  className?: string;
};

type Status = "running" | "paused" | "done";
interface Sim { p: number; d: number; v: number; t: number }

/* starts sit high so the mount run ends in under 3 s and the tray comes to rest */
const TASKS = [
  { name: "Upload", dur: 5200, start: 0.58, icon: "M12 16V6M8 10l4-4 4 4M6 19h12" },
  { name: "Export", dur: 7400, start: 0.82, icon: "M12 5v10M8 11l4 4 4-4M6 19h12" },
  { name: "Sync", dur: 9000, start: 0.7, icon: "M20 5v5h-5M4 19v-5h5M19 10a7.5 7.5 0 0 0-13-3M5 14a7.5 7.5 0 0 0 13 3" },
  { name: "Send", dur: 6200, start: 0.74, icon: "M4 7h16v10H4zM4 8l8 6 8-6" },
  { name: "Render", dur: 8200, start: 0.7, icon: "M5 7h10v10H5zM15 11l5-3v8l-5-3" },
  { name: "Backup", dur: 6800, start: 0.72, icon: "M7 18a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.7 1.2A3.5 3.5 0 0 1 17 18z" },
];
const MAX = TASKS.length;
export const DEFAULT_NAMES = TASKS.map((t) => t.name);
const ANTICIPATE = 120; /* ms the ring pulls in before it springs to done */
const fresh = (): Sim[] => TASKS.map((t) => ({ p: t.start, d: 0, v: 0, t: 0 }));
const allRunning = (): Status[] => TASKS.map(() => "running");

export function TaskTray({ size = "regular", count = 5, restart = 0, names = DEFAULT_NAMES, className }: TaskTrayProps) {
  const namesRef = useRef(names);
  namesRef.current = names;
  const n = Math.max(0, Math.min(MAX, Math.round(count)));
  const [status, setStatus] = useState<Status[]>(allRunning);
  const [said, setSaid] = useState("");
  const statusRef = useRef(status);
  const nRef = useRef(n);
  nRef.current = n;
  const sim = useRef<Sim[]>(fresh());
  const cores = useRef<(HTMLSpanElement | null)[]>([]);
  const arcs = useRef<(SVGCircleElement | null)[]>([]);
  const raf = useRef(0);
  const last = useRef(0);
  const reduce = useRef(false);
  const seenRestart = useRef(restart);

  const commit = (next: Status[]) => { statusRef.current = next; setStatus(next); };

  const paint = () => {
    for (let i = 0; i < nRef.current; i++) {
      const s = sim.current[i], core = cores.current[i], arc = arcs.current[i];
      if (!core || !arc) continue;
      const scale = s.d < 0 ? 1 + s.d * 0.5 : s.d > 1 ? 1 + (s.d - 1) * 0.5 : 1;
      core.style.setProperty("--tt-s", scale.toFixed(4));
      core.style.setProperty("--tt-d", Math.max(0, Math.min(1, s.d)).toFixed(4));
      core.style.setProperty("--tt-k", Math.max(0, s.d).toFixed(4));
      arc.setAttribute("stroke-dashoffset", (1 - s.p).toFixed(4));
    }
  };

  const tick = (now: number) => {
    const dt = Math.min(50, now - last.current);
    last.current = now;
    let active = false;
    let next: Status[] | null = null;
    for (let i = 0; i < nRef.current; i++) {
      const s = sim.current[i];
      let st = (next ?? statusRef.current)[i];
      if (st === "running") {
        s.p = Math.min(1, s.p + dt / TASKS[i].dur);
        if (s.p >= 1) {
          next = (next ?? statusRef.current).slice();
          next[i] = st = "done";
          s.t = 0;
          setSaid((namesRef.current[i] ?? TASKS[i].name) + " done");
        } else active = true;
      }
      /* done: counter-move first, then an underdamped spring to 1 (overshoot = follow-through) */
      let target = 0;
      if (st === "done") { s.t += dt; target = s.t < ANTICIPATE ? -0.18 : 1; if (s.t < ANTICIPATE) active = true; }
      const h = dt / 1000;
      s.v += (220 * (target - s.d) - 15 * s.v) * h;
      s.d += s.v * h;
      if (Math.abs(target - s.d) < 0.001 && Math.abs(s.v) < 0.01) { s.d = target; s.v = 0; } else active = true;
    }
    if (next) commit(next);
    paint();
    raf.current = active ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    if (raf.current || reduce.current) return;
    last.current = performance.now();
    raf.current = requestAnimationFrame(tick);
  };

  useLayoutEffect(paint);

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce.current) {
      sim.current = TASKS.map(() => ({ p: 1, d: 1, v: 0, t: ANTICIPATE }));
      commit(TASKS.map(() => "done"));
    }
    return () => { cancelAnimationFrame(raf.current); raf.current = 0; };
  }, []);

  useEffect(() => {
    if (reduce.current) return;
    /* rings taken out of the tray come back as new tasks */
    let next: Status[] | null = null;
    for (let i = n; i < MAX; i++) {
      sim.current[i] = { p: 0, d: 0, v: 0, t: 0 };
      if (statusRef.current[i] !== "running") { next = (next ?? statusRef.current).slice(); next[i] = "running"; }
    }
    if (next) commit(next);
    wake();
  }, [n]);

  useEffect(() => {
    if (restart === seenRestart.current) return;
    seenRestart.current = restart;
    if (reduce.current) return;
    /* keep each ring's spring state so a done ring eases back instead of snapping */
    sim.current.forEach((s, i) => { s.p = TASKS[i].start; s.t = 0; });
    commit(allRunning());
    setSaid("");
    wake();
  }, [restart]);

  const press = (i: number) => {
    if (reduce.current) return;
    const st = statusRef.current[i];
    const next = statusRef.current.slice();
    if (st === "done") { sim.current[i].p = 0; sim.current[i].t = 0; next[i] = "running"; }
    else next[i] = st === "running" ? "paused" : "running";
    commit(next);
    wake();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(e.key)) return;
    const all = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button"));
    const at = all.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    e.preventDefault();
    const to = e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : Math.max(0, Math.min(all.length - 1, at + (e.key === "ArrowLeft" ? -1 : 1)));
    all[to].focus();
  };

  return (
    <div className={[c("root", size === "compact" && "compact"), className].filter(Boolean).join(" ")}>
      <div className={c("tray")} role="group" aria-label="Tasks" onKeyDown={onKey}>
        {TASKS.slice(0, n).map((t, i) => (
          <button
            key={i}
            type="button"
            className={c("ring", status[i])}
            style={{ animationDelay: i * 40 + "ms" }}
            aria-label={(names[i] ?? t.name) + ", " + status[i]}
            onClick={() => press(i)}
          >
            <span className={c("core")} ref={(el) => { cores.current[i] = el; }}>
              <svg className={c("gauge")} viewBox="0 0 44 44" aria-hidden="true">
                <circle className={c("track")} cx="22" cy="22" r="19.5" />
                <circle
                  className={c("arc")}
                  ref={(el) => { arcs.current[i] = el; }}
                  cx="22" cy="22" r="19.5"
                  pathLength={1}
                  strokeDasharray="1 1"
                  strokeDashoffset={1 - t.start}
                  transform="rotate(-90 22 22)"
                />
              </svg>
              <span className={c("disc")} />
              <svg className={c("glyph", "icon")} viewBox="0 0 24 24" aria-hidden="true"><path d={t.icon} /></svg>
              <svg className={c("glyph", "pause")} viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7v10M15 7v10" /></svg>
              <svg className={c("glyph", "check")} viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 12.5l3.5 3.5 7.5-8" /></svg>
            </span>
          </button>
        ))}
      </div>
      <span className={c("live")} aria-live="polite">{said}</span>
    </div>
  );
}

export default TaskTray;
