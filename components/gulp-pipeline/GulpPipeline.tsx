// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import "./GulpPipeline.css";
import "../../tokens.css";

// Positions are fractions of the pipe: 0 is the left end, 1 is the middle of the mouth.
const STOPS = [0.2, 0.44, 0.68];
const GAP = 0.12;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

type Phase = "rest" | "open" | "gulp";
type Job = { id: number; s: number; st: number; state: "queue" | "move" | "proc"; from: number; to: number; target: number; t: number; dur: number; wait: number; squash: number };

function makeJob(id: number, s: number): Job {
  return { id, s, st: -1, state: "queue", from: s, to: s, target: -1, t: 0, dur: 1, wait: 0, squash: 0 };
}

// Jobs start parked in the queue, so nothing moves until the first press.
function initial(n: number) {
  return Array.from({ length: n }, (_, k) => makeJob(k + 1, STOPS[0] - GAP * (k + 1)));
}

function place(s: number) {
  return `translateX(${(s * 100).toFixed(2)}%)`;
}

export interface GulpPipelineProps {
  jobs?: number;
  add?: number;
}

export function GulpPipeline({ jobs = 4, add = 0 }: GulpPipelineProps) {
  const S = useRef({ jobs: initial(jobs), done: 0, uid: jobs, occ: [0, 0, 0], speed: 1, raf: 0, last: 0, restAt: 0, phase: "rest" as Phase });
  const [, setVersion] = useState(0);
  const [phase, setPhaseState] = useState<Phase>("rest");
  const nodes = useRef(new Map<number, HTMLSpanElement>());
  const reduced = useRef(false);
  const lastJobs = useRef(jobs);
  const lastAdd = useRef(add);
  const started = useRef(false);

  const setPhase = (p: Phase) => {
    S.current.phase = p;
    setPhaseState(p);
  };

  const kick = () => {
    const st = S.current;
    started.current = true;
    if (st.raf) return;
    st.last = performance.now();
    st.raf = requestAnimationFrame(tick);
  };

  const startMove = (job: Job, to: number, target: number, dur: number) => {
    job.state = "move";
    job.from = job.s;
    job.to = to;
    job.target = target;
    job.t = 0;
    job.dur = dur;
  };

  function tick(now: number) {
    const st = S.current;
    const dt = Math.min(64, now - st.last);
    st.last = now;
    let busy = false;
    let changed = false;

    st.jobs
      .filter((j) => j.state === "queue")
      .forEach((job, q) => {
        if (q === 0 && !st.occ[0] && job.s > STOPS[0] - GAP * 2.4) {
          st.occ[0] = job.id;
          startMove(job, STOPS[0], 0, 480);
          changed = true;
          return;
        }
        const target = STOPS[0] - GAP * (q + 1);
        const next = job.s + (target - job.s) * Math.min(1, dt * 0.006 * st.speed);
        if (Math.abs(next - job.s) > 0.0004) busy = true;
        job.s = next;
      });

    for (const job of st.jobs.slice()) {
      if (job.state === "move") {
        busy = true;
        job.t = Math.min(1, job.t + (dt * st.speed) / job.dur);
        const t = job.t;
        // The last run backs up a little, then is pulled in. Other runs ease in and out.
        const e = job.target === 3 ? t * t * (2.5 * t - 1.5) : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        job.s = job.from + (job.to - job.from) * e;
        if (t < 1) continue;
        changed = true;
        if (job.target === 3) {
          st.jobs = st.jobs.filter((j) => j !== job);
          st.done++;
          st.restAt = now + 440;
          setPhase("gulp");
        } else {
          job.st = job.target;
          job.state = "proc";
          job.wait = 520 + ((job.id * 7 + job.st * 3) % 5) * 140;
          job.squash++;
        }
      } else if (job.state === "proc") {
        job.wait -= dt * st.speed;
        if (job.wait > 0) {
          busy = true;
          continue;
        }
        const next = job.st + 1;
        if (next < 3 && st.occ[next]) continue;
        st.occ[job.st] = 0;
        if (next < 3) {
          st.occ[next] = job.id;
          startMove(job, STOPS[next], next, 520);
        } else {
          startMove(job, 1, 3, 460);
          setPhase("open");
        }
        busy = true;
        changed = true;
      }
    }

    if (st.restAt) {
      if (now >= st.restAt) {
        st.restAt = 0;
        if (st.phase === "gulp") setPhase("rest");
      } else busy = true;
    }

    for (const job of st.jobs) {
      const n = nodes.current.get(job.id);
      if (n) n.style.transform = place(job.s);
    }
    if (changed) setVersion((v) => v + 1);
    st.raf = busy ? requestAnimationFrame(tick) : 0;
  }

  // With reduced motion there is no travel: jobs count as done at once.
  const push = (n: number) => {
    const st = S.current;
    if (reduced.current) st.done += n;
    else {
      const queued = st.jobs.filter((j) => j.state === "queue");
      let s = Math.min(-0.1, ...queued.map((j) => j.s - GAP));
      for (let k = 0; k < n; k++) {
        st.uid++;
        st.jobs.push(makeJob(st.uid, s));
        s -= GAP;
      }
      kick();
    }
    setVersion((v) => v + 1);
  };

  useEffect(() => {
    const st = S.current;
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) {
      st.done += st.jobs.length;
      st.jobs = [];
      setVersion((v) => v + 1);
    }
    return () => {
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
  }, []);

  useEffect(() => {
    if (lastJobs.current === jobs) return;
    lastJobs.current = jobs;
    const st = S.current;
    st.jobs = [];
    st.occ = [0, 0, 0];
    st.done = 0;
    st.uid = 0;
    push(jobs);
  }, [jobs]);

  useEffect(() => {
    if (lastAdd.current === add) return;
    lastAdd.current = add;
    push(1);
  }, [add]);

  const st = S.current;
  const idle = st.jobs.length === 0;

  const press = () => {
    if (S.current.jobs.length === 0) push(jobs);
    else {
      S.current.speed = 3;
      kick();
    }
  };
  const letGo = () => {
    S.current.speed = 1;
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (!e.repeat) press();
  };

  const digits = String(st.done).split("");

  return (
    <div className="maito-gulp-pipeline" role="group" aria-label="Job queue">
      <div className="maito-gulp-pipeline-track" aria-hidden="true">
        {STOPS.map((s) => (
          <span key={s} className="maito-gulp-pipeline-stop" style={{ left: `${s * 100}%` }} />
        ))}
        {st.jobs.map((job) => (
          <span
            key={job.id}
            ref={(n) => {
              if (n) nodes.current.set(job.id, n);
              else nodes.current.delete(job.id);
            }}
            className="maito-gulp-pipeline-rail"
            style={{ transform: place(job.s) }}
          >
            <span key={job.squash} className={job.squash ? "maito-gulp-pipeline-pod maito-gulp-pipeline-squash" : "maito-gulp-pipeline-pod"} data-live={job.state === "queue" ? undefined : ""} />
          </span>
        ))}
      </div>
      <button
        type="button"
        className="maito-gulp-pipeline-mouth"
        data-phase={phase}
        aria-label={idle ? "Run queue again" : started.current ? "Hold to speed up" : "Run queue"}
        onPointerDown={press}
        onPointerUp={letGo}
        onPointerLeave={letGo}
        onPointerCancel={letGo}
        onBlur={letGo}
        onKeyDown={onKeyDown}
        onKeyUp={letGo}
      >
        <span className="maito-gulp-pipeline-body">
          <span className="maito-gulp-pipeline-aurora" />
          <span className="maito-gulp-pipeline-face" aria-hidden="true">
            {digits.map((d, i) => (
              <span key={digits.length - i} className="maito-gulp-pipeline-digit">
                <span className="maito-gulp-pipeline-col" style={{ transform: `translateY(${-Number(d) * 10}%)` }}>
                  {DIGITS.map((n) => (
                    <span key={n}>{n}</span>
                  ))}
                </span>
              </span>
            ))}
          </span>
        </span>
      </button>
      <span className="maito-gulp-pipeline-sr" aria-live="polite">
        {st.done} done
      </span>
    </div>
  );
}
