// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import "./DeadlineRunway.css";
import "../../tokens.css";

const P = "maito-deadline-runway-";

export type RunwayTask = {
  title: string;
  /** Hours from now until the task is due. Negative means overdue. */
  hours: number;
};

export type DeadlineRunwayProps = {
  tasks?: RunwayTask[];
  /** Every upcoming task, or only the next three on a short runway. */
  span?: "all" | "next";
  /** Moves the clock forward or back, in hours. */
  shift?: number;
  /** Names and times on the near stripes. */
  labels?: boolean;
  /** Called with the task index when a task is completed. */
  onComplete?: (index: number) => void;
  className?: string;
};

export const DEFAULT_TASKS: RunwayTask[] = [
  { title: "Reply to client", hours: -3 },
  { title: "Send proposal", hours: 2.5 },
  { title: "Pay rent", hours: 9 },
  { title: "Review PR", hours: 26 },
  { title: "Team retro", hours: 50 },
  { title: "Dentist", hours: 96 },
  { title: "Course essay", hours: 190 },
  { title: "Renew domain", hours: 360 },
  { title: "Quarter report", hours: 620 },
];

const MAX_H = 720;
/* all lengths are in cqw: hundredths of the runway width */
const DEPTH = 70;
const STRIPE_H = 10;
const TAKEOFF_MS = 720;

/* far deadlines sit near the horizon, near ones fill the front of the runway */
const zOf = (hours: number) => {
  const u = Math.log(1 + Math.max(0, hours) / 2) / Math.log(1 + MAX_H / 2);
  return 1 + 4 * Math.pow(Math.min(1, u), 1.3);
};
const rel = (h: number) => (h < 1 ? `${Math.max(1, Math.round(h * 60))} min` : h < 24 ? `${Math.round(h)} h` : `${Math.round(h / 24)} d`);
const r2 = (n: number) => Math.round(n * 100) / 100;

export function DeadlineRunway({
  tasks = DEFAULT_TASKS,
  span = "all",
  shift = 0,
  labels = true,
  onComplete,
  className,
}: DeadlineRunwayProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const [done, setDone] = useState<number[]>([]);
  const [gone, setGone] = useState<number[]>([]);
  const [wake, setWake] = useState(0); // counts completions: each one sends a ripple up the runway
  const [rolls, setRolls] = useState(false); // times roll only after the clock has moved
  const [picked, setPicked] = useState(-1); // task chosen by touch or focus; -1 means the nearest one
  const rootRef = useRef<HTMLElement>(null);
  const [live, setLive] = useState("");
  const timers = useRef<number[]>([]);

  const compact = span === "next";
  const horizon = compact ? -22 : -10;
  const left = (i: number) => tasks[i].hours - shift;
  const alive = tasks.map((_, i) => i).filter((i) => !done.includes(i) && !gone.includes(i));
  const upcoming = alive.filter((i) => left(i) > 0).sort((a, b) => tasks[a].hours - tasks[b].hours);
  const shown = compact ? upcoming.slice(0, 3) : upcoming;
  const overdue = alive.length - upcoming.length;

  useEffect(() => {
    setDone([]);
    setGone([]);
  }, [tasks]);

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach((id) => clearTimeout(id));
  }, []);

  const firstShift = useRef(shift);
  useEffect(() => {
    if (shift !== firstShift.current) setRolls(true);
  }, [shift]);

  const prevOverdue = useRef(overdue);
  useEffect(() => {
    if (overdue > prevOverdue.current) setLive(`${overdue} overdue`);
    prevOverdue.current = overdue;
  }, [overdue]);

  const focusAt = (i: number) => listRef.current?.querySelector<HTMLButtonElement>(`[data-i="${i}"]`)?.focus();

  const complete = (i: number, refocus = true) => {
    if (done.includes(i) || gone.includes(i)) return;
    const at = shown.indexOf(i);
    const next = shown[at + 1] ?? shown[at - 1];
    setDone((d) => [...d, i]);
    setWake((w) => w + 1);
    setLive(`${tasks[i].title} done`);
    onComplete?.(i);
    setPicked(-1);
    if (refocus && next !== undefined) focusAt(next);
    timers.current.push(window.setTimeout(() => setGone((g) => [...g, i]), TAKEOFF_MS));
  };

  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const at = shown.indexOf(picked);
    if (at < 0 || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
    e.preventDefault();
    focusAt(shown[Math.max(0, Math.min(shown.length - 1, at + (e.key === "ArrowUp" ? 1 : -1)))]);
  };

  const target: number | undefined = shown.includes(picked) ? picked : shown[0];
  const at = target === undefined ? -1 : shown.indexOf(target);
  useEffect(() => {
    if (picked < 0) return;
    const away = (e: Event) => {
      if (!rootRef.current?.contains(e.target as Node)) setPicked(-1);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [picked]);

  /* The runway is one touch surface: a tap picks the stripe closest to the finger. */
  const onTap = (e: MouseEvent<HTMLUListElement>) => {
    if (e.detail === 0) return;
    let best = -1;
    let gap = Infinity;
    e.currentTarget.querySelectorAll<HTMLButtonElement>("[data-i]:not(:disabled)").forEach((el) => {
      const r = el.getBoundingClientRect();
      const d = Math.abs(e.clientY - (r.top + r.height / 2));
      if (d < gap) {
        gap = d;
        best = Number(el.dataset.i);
      }
    });
    setPicked(best);
  };

  const order = tasks.map((_, i) => i).filter((i) => !gone.includes(i)).sort((a, b) => tasks[a].hours - tasks[b].hours);

  return (
    <section ref={rootRef} className={`${P}root${compact ? ` ${P}compact` : ""}${className ? ` ${className}` : ""}`} aria-label="Deadlines">
      <p className={`${P}read`} aria-hidden="true">
        {picked >= 0 && target === picked && `${tasks[picked].title} · ${rel(Math.max(0, left(picked)))}`}
      </p>
      <ul ref={listRef} className={`${P}list`} onKeyDown={onKey} onClick={onTap}>
        {order.map((i) => {
          const isDone = done.includes(i);
          const rank = shown.indexOf(i);
          const on = rank >= 0;
          const h = left(i);
          const z = zOf(h);
          /* an overdue stripe has passed under the camera: it waits just off the front */
          const y = !isDone && h <= 0 ? horizon + DEPTH + 4 : horizon + DEPTH / z - STRIPE_H;
          const time = rel(Math.max(0, h));
          return (
            <li
              key={i}
              className={`${P}item${isDone ? ` ${P}done` : on ? "" : ` ${P}off`}${i === target ? ` ${P}pick` : ""}`}
              style={{ "--dlr-z": r2(z), transform: `translate3d(0, ${r2(y)}cqw, 0) scale(${r2(1 / z)})`, zIndex: isDone ? 99 : 60 - Math.round(z * 10) } as CSSProperties}
              aria-hidden={on ? undefined : true}
            >
              <button
                type="button"
                data-i={i}
                className={`${P}hit`}
                tabIndex={i === target ? 0 : -1}
                disabled={!on}
                aria-label={`${tasks[i].title}, ${time}`}
                onFocus={() => setPicked(i)}
                /* Enter and Space complete; pointer taps bubble to the list and only pick */
                onClick={(e) => e.detail === 0 && complete(i)}
              >
                <span
                  key={isDone ? "done" : wake}
                  className={`${P}plate${!isDone && wake > 0 && on ? ` ${P}wake` : ""}`}
                  style={!isDone && wake > 0 && on ? { animationDelay: `${300 + rank * 35}ms` } : undefined}
                >
                  <span className={`${P}text${labels && z <= 2.6 ? "" : ` ${P}mute`}`}>
                    <span className={`${P}title`}>{tasks[i].title}</span>
                    <span key={time} className={`${P}time${h < 24 ? ` ${P}soon` : ""}${rolls ? ` ${P}roll` : ""}`}>
                      {time}
                    </span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className={`${P}dock`}>
        <button type="button" className={`${P}key`} aria-label="Nearer task" disabled={at <= 0} onClick={() => setPicked(shown[at - 1])}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
        <button
          type="button"
          className={`${P}key ${P}go`}
          aria-label={target === undefined ? "Done" : `Done: ${tasks[target].title}`}
          disabled={target === undefined}
          onClick={() => target !== undefined && complete(target, false)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          Done
        </button>
        <button type="button" className={`${P}key`} aria-label="Farther task" disabled={at < 0 || at >= shown.length - 1} onClick={() => setPicked(shown[at + 1])}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6" /></svg>
        </button>
      </div>
      <p className={`${P}sr`} aria-live="polite">
        {live}
      </p>
    </section>
  );
}
