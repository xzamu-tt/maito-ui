// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import "./GhostAddRow.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const s = {
  root: "maito-ghost-add-row-root",
  list: "maito-ghost-add-row-list",
  item: "maito-ghost-add-row-item",
  fresh: "maito-ghost-add-row-fresh",
  txt: "maito-ghost-add-row-txt",
  wrap: "maito-ghost-add-row-wrap",
  ghost: "maito-ghost-add-row-ghost",
  shake: "maito-ghost-add-row-shake",
  dash: "maito-ghost-add-row-dash",
  surface: "maito-ghost-add-row-surface",
  trigger: "maito-ghost-add-row-trigger",
  body: "maito-ghost-add-row-body",
  plus: "maito-ghost-add-row-plus",
  input: "maito-ghost-add-row-input",
  ok: "maito-ghost-add-row-ok",
  sr: "maito-ghost-add-row-sr",
};

export type GhostAddRowProps = {
  /** Number of example tasks. Changing it adds or removes example tasks; tasks you add yourself stay. */
  count?: number;
  className?: string;
  /** Task texts used for the rows, in order. */
  tasks?: string[];
};

type Task = { id: number; text: string; fresh: boolean };

export const DEFAULT_TASKS = ["Review pull request", "Design onboarding", "Send invoice", "Update the README", "Plan the sprint", "Test on mobile"];

const initial = (count: number, samples: string[]): Task[] =>
  Array.from({ length: count }, (_, i) => ({ id: i + 1, text: samples[i % samples.length], fresh: false }));

export function GhostAddRow({ count = 2, className = "", tasks: SAMPLES = DEFAULT_TASKS }: GhostAddRowProps) {
  const [tasks, setTasks] = useState<Task[]>(() => initial(Math.max(0, Math.round(count)), SAMPLES));
  const [editing, setEditing] = useState(false);
  const [said, setSaid] = useState("");
  const nextId = useRef(tasks.length + 1);
  const seed = useRef(tasks.length);
  const prevCount = useRef(count);
  const wrap = useRef<HTMLLIElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const ok = useRef<HTMLButtonElement>(null);
  const lastTop = useRef<number | null>(null);
  const slide = useRef<Animation | null>(null);

  const add = (text: string) => {
    const id = nextId.current++;
    setTasks((t) => [...t, { id, text, fresh: true }]);
    setSaid("Task added");
  };

  /* the count control adds or removes example tasks by the difference */
  useEffect(() => {
    const diff = Math.round(count) - Math.round(prevCount.current);
    prevCount.current = count;
    if (diff > 0) for (let i = 0; i < diff; i++) add(SAMPLES[seed.current++ % SAMPLES.length]);
    else if (diff < 0) {
      setTasks((t) => t.slice(0, Math.max(0, t.length + diff)));
      setSaid("Task removed");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  /* the ghost row glides from where it is on screen to its new slot:
     a small counter-move first, then a spring that overshoots and rests */
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const top = el.offsetTop;
    const old = lastTop.current;
    lastTop.current = top;
    if (old === null || old === top || !el.animate) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const from = old + new DOMMatrixReadOnly(getComputedStyle(el).transform).m42 - top;
    slide.current?.cancel();
    slide.current = el.animate(
      [
        { transform: `translateY(${from}px)`, easing: "cubic-bezier(.22,1,.36,1)" },
        { transform: `translateY(${from + Math.sign(from) * 5}px)`, offset: 0.16, easing: "cubic-bezier(.34,1.56,.64,1)" },
        { transform: "translateY(0)" },
      ],
      { duration: 520 },
    );
  }, [tasks.length]);

  /* inert is set on the nodes so it works with any React version */
  useLayoutEffect(() => {
    if (trigger.current) trigger.current.inert = editing;
    if (input.current) input.current.inert = !editing;
    if (ok.current) ok.current.inert = !editing;
  }, [editing]);
  useEffect(() => {
    if (editing) input.current?.focus();
    else if (input.current) input.current.value = "";
  }, [editing]);

  const cancel = () => {
    setEditing(false);
    trigger.current?.focus();
  };

  const commit = () => {
    const el = input.current;
    if (!el) return;
    const text = el.value.replace(/\s+/g, " ").trim();
    if (!text) {
      const g = ghost.current;
      if (g) {
        g.classList.remove(s.shake);
        g.getBoundingClientRect();
        g.classList.add(s.shake);
      }
      setSaid("Name the task");
      return;
    }
    el.value = "";
    add(text);
  };

  const onInputKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Enter") { e.preventDefault(); commit(); }
    else if (e.key === "Escape") { e.preventDefault(); cancel(); }
  };

  return (
    <div className={`${s.root}${className ? " " + className : ""}`}>
      <ul className={s.list} aria-label="Tasks">
        {tasks.map((t) => (
          <li key={t.id} className={`${s.item}${t.fresh ? " " + s.fresh : ""}`}>
            <span className={s.txt}>{t.text}</span>
          </li>
        ))}
        <li className={s.wrap} ref={wrap}>
          <div
            ref={ghost}
            className={s.ghost}
            data-state={editing ? "edit" : "idle"}
            onBlur={(e) => {
              if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
              if (editing && !input.current?.value.trim()) setEditing(false);
            }}
          >
            <div className={s.dash} />
            <div className={s.surface} />
            <button ref={trigger} type="button" className={s.trigger} aria-label="Add task" onClick={() => setEditing(true)} />
            <div className={s.body}>
              <span className={s.plus} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
              <input ref={input} className={s.input} type="text" placeholder="Add task" autoComplete="off" enterKeyHint="done" aria-label="Add task" onKeyDown={onInputKey} />
              <button ref={ok} type="button" className={s.ok} aria-label="Save task" onPointerDown={(e) => e.preventDefault()} onClick={commit}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </button>
            </div>
          </div>
        </li>
      </ul>
      <div className={s.sr} aria-live="polite">{said}</div>
    </div>
  );
}

export default GhostAddRow;
