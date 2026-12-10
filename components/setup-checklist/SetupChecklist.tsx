// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./SetupChecklist.css";
import "../../tokens.css";

const P = "maito-setup-checklist-";
const BARS = 10;
export const DEFAULT_TASKS = ["Create profile", "Invite team", "Connect calendar", "Import data", "Publish page"];

type Vars = CSSProperties & Record<`--${string}`, string | number>;

export type SetupChecklistProps = {
  /** Steps done on first render. */
  done?: number;
  /** Raise by one to check the next step. */
  next?: number;
  /** Raise by one to uncheck the last checked step. */
  undo?: number;
  /** One name per setup step. */
  tasks?: string[];
};

export function SetupChecklist({ done = 2, next = 0, undo = 0, tasks = DEFAULT_TASKS }: SetupChecklistProps) {
  const TASKS = tasks;
  const n = TASKS.length;
  const start = Math.max(0, Math.min(n, done));
  /* order[i] > 0 means done; a larger number means done later */
  const [order, setOrder] = useState<number[]>(() => TASKS.map((_, i) => (i < start ? i + 1 : 0)));
  const seq = useRef(n + 1);
  const [live, setLive] = useState("");

  const firstStart = useRef(start);
  useEffect(() => {
    if (start === firstStart.current) return;
    firstStart.current = start;
    setOrder(TASKS.map((_, i) => (i < start ? i + 1 : 0)));
  }, [start]);

  const say = (i: number, o: number[]) =>
    setLive(`${TASKS[i]}: ${o[i] ? "done" : "pending"}. ${o.filter(Boolean).length} of ${n}.`);

  const toggle = (i: number) => {
    const nx = order.map((v, k) => (k === i ? (v ? 0 : seq.current++) : v));
    setOrder(nx);
    say(i, nx);
  };

  const orderRef = useRef(order);
  orderRef.current = order;
  const firstNext = useRef(next);
  useEffect(() => {
    if (next === firstNext.current) return;
    firstNext.current = next;
    const o = orderRef.current, i = o.findIndex(v => !v);
    if (i < 0) return;
    const nx = o.map((v, k) => (k === i ? seq.current++ : v));
    setOrder(nx);
    say(i, nx);
  }, [next]);
  const firstUndo = useRef(undo);
  useEffect(() => {
    if (undo === firstUndo.current) return;
    firstUndo.current = undo;
    const o = orderRef.current, max = Math.max(...o);
    if (!max) return;
    const i = o.indexOf(max), nx = o.map((v, k) => (k === i ? 0 : v));
    setOrder(nx);
    say(i, nx);
  }, [undo]);

  const count = order.filter(Boolean).length;
  const latestVal = Math.max(...order);
  const latest = latestVal ? order.indexOf(latestVal) : -1;

  return (
    <div className={`${P}root`}>
      <div className={`${P}strip${count === n ? ` ${P}full` : ""}`} role="group" aria-label="Setup steps">
        {TASKS.map((t, i) => (
          <button
            key={t}
            type="button"
            role="checkbox"
            aria-checked={!!order[i]}
            aria-label={t}
            className={`${P}seg${order[i] ? ` ${P}done` : ""}${i === latest ? ` ${P}last` : ""}`}
            onClick={() => toggle(i)}
          >
            {Array.from({ length: BARS }, (_, b) => (
              <i key={b} className={`${P}bar`} style={{ "--sc-i": b } as Vars}>
                <b className={`${P}fill`} />
              </i>
            ))}
          </button>
        ))}
      </div>
      <p className={`${P}sr`} aria-live="polite">{live}</p>
    </div>
  );
}
