// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./BellBloom.css";
import "../../tokens.css";

const p = "maito-bell-bloom";
const PITCH = 56;

export type BellBloomKind = "info" | "urgent";

export type BellBloomProps = {
  /** Kind of the next notice. */
  kind?: BellBloomKind;
  /** Change this number to send one notice. */
  send?: number;
  /** Notices in the pile at first, front first. */
  notices?: BellBloomNotice[];
  /** Titles new notices take, per kind, in turn. */
  titles?: Record<BellBloomKind, string[]>;
  className?: string;
};

type Note = { id: number; kind: BellBloomKind; title: string; phase: "in" | "shown" | "out" };

export type BellBloomNotice = { kind: BellBloomKind; title: string };

export const DEFAULT_TITLES: Record<BellBloomKind, string[]> = {
  info: ["Invoice paid", "Ana joined", "Deploy queued", "Review requested", "Backup done", "New follower"],
  urgent: ["Disk at 92%", "Login blocked", "API down", "Card expiring", "Deploy failed"],
};
export const DEFAULT_NOTICES: BellBloomNotice[] = [
  { kind: "urgent", title: "Payment failed" },
  { kind: "info", title: "New comment" },
  { kind: "info", title: "Build passed" },
];
const opening = (list: BellBloomNotice[]): Note[] => list.map((n, i) => ({ ...n, id: list.length - i, phase: "shown" }));

export function BellBloom({ kind = "info", send = 0, notices = DEFAULT_NOTICES, titles = DEFAULT_TITLES, className }: BellBloomProps) {
  const [OPENING] = useState(() => opening(notices));
  const titlesRef = useRef(titles);
  titlesRef.current = titles;
  const [notes, setNotes] = useState<Note[]>(OPENING);
  const [expanded, setExpanded] = useState(false);
  const [focusI, setFocusI] = useState(0);
  const [dip, setDip] = useState(false);
  const [say, setSay] = useState("");
  const cards = useRef(new Map<number, HTMLButtonElement | null>());
  const notesRef = useRef<Note[]>(OPENING);
  const seq = useRef(OPENING.length);
  const timers = useRef<number[]>([]);
  const frames = useRef<number[]>([]);
  const reduce = useRef(false);
  const kindRef = useRef(kind);
  kindRef.current = kind;

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const commit = (next: Note[]) => { notesRef.current = next; setNotes(next); };
  const setPhase = (id: number, phase: Note["phase"]) => commit(notesRef.current.map(x => (x.id === id ? { ...x, phase } : x)));

  const sendOne = (k: BellBloomKind) => {
    const id = ++seq.current, pool = titlesRef.current[k];
    const n: Note = { id, kind: k, title: pool[id % pool.length], phase: "shown" };
    setSay(`New: ${n.title}`);
    setFocusI(0);
    if (reduce.current) { commit([n, ...notesRef.current]); return; }
    /* anticipation: the stack dips, then the new card springs in on release */
    setDip(true);
    later(() => {
      setDip(false);
      commit([{ ...n, phase: "in" }, ...notesRef.current]);
      frames.current.push(requestAnimationFrame(() => {
        frames.current.push(requestAnimationFrame(() => setPhase(id, "shown")));
      }));
    }, 120);
  };

  const dismiss = (id: number) => {
    const list = notesRef.current, i = list.findIndex(x => x.id === id);
    if (i < 0 || list[i].phase === "out") return;
    const hadFocus = cards.current.get(id) === document.activeElement;
    setSay(`Dismissed: ${list[i].title}`);
    const rest = list.filter(x => x.id !== id && x.phase !== "out");
    const nf = Math.max(0, Math.min(i, rest.length - 1));
    setFocusI(nf);
    if (reduce.current) commit(list.filter(x => x.id !== id));
    else {
      setPhase(id, "out");
      later(() => commit(notesRef.current.filter(x => x.id !== id)), 220);
    }
    if (hadFocus && rest[nf]) frames.current.push(requestAnimationFrame(() => cards.current.get(rest[nf].id)?.focus()));
  };

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = timers.current, f = frames.current;
    return () => { t.forEach(x => window.clearTimeout(x)); f.forEach(x => cancelAnimationFrame(x)); };
  }, []);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    sendOne(kindRef.current);
  }, [send]); // eslint-disable-line react-hooks/exhaustive-deps

  const live = notes.filter(x => x.phase !== "out");
  const v = expanded ? 5 : 3, n = Math.min(v, live.length);
  const newest = seq.current > OPENING.length ? seq.current : -1;

  const slot = (i: number) => {
    const j = Math.min(i, v - 1);
    return expanded
      ? { y: ((n - 1) / 2 - j) * PITCH, s: 1 }
      : { y: ((n - 1) / 2 - j) * 10, s: 1 - j * 0.06 };
  };

  const onKey = (id: number) => (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = live.findIndex(x => x.id === id);
    let j: number | null = null;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") j = Math.min(i + 1, n - 1);
    else if (e.key === "ArrowDown" || e.key === "ArrowRight") j = Math.max(i - 1, 0);
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = n - 1;
    else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); dismiss(id); return; }
    else if (e.key === "Escape") { setFocusI(0); setExpanded(false); return; }
    if (j === null) return;
    e.preventDefault();
    setExpanded(true);
    setFocusI(j);
    cards.current.get(live[j].id)?.focus();
  };

  return (
    <section
      className={[p, className].filter(Boolean).join(" ")}
      aria-label="Notifications"
      onFocus={() => setExpanded(true)}
      onBlur={e => { const r = e.currentTarget; if (!r.contains(e.relatedTarget as Node | null) && !r.matches(":hover")) { setFocusI(0); setExpanded(false); } }}
      onPointerEnter={e => { if (e.pointerType === "mouse") setExpanded(true); }}
      onPointerLeave={e => { if (e.pointerType === "mouse" && !e.currentTarget.contains(document.activeElement)) { setFocusI(0); setExpanded(false); } }}
    >
      <ul className={dip ? `${p}-stack ${p}-dip` : `${p}-stack`}>
        {notes.map(note => {
          const out = note.phase === "out";
          const i = out ? 0 : live.indexOf(note), shown = !out && i < v;
          const q = slot(i);
          const style = { "--y": `${q.y}px`, "--s": q.s, "--i": out ? 0 : Math.min(i, v), zIndex: 50 - i } as CSSProperties;
          return (
            <li
              key={note.id}
              className={[`${p}-note`, note.kind === "urgent" && `${p}-urgent`, !shown && `${p}-off`, note.phase === "in" && `${p}-in`, out && `${p}-out`, note.id === newest && `${p}-new`].filter(Boolean).join(" ")}
              style={style}
              aria-hidden={shown ? undefined : true}
            >
              <button
                type="button"
                ref={el => { cards.current.set(note.id, el); if (!el) cards.current.delete(note.id); }}
                className={`${p}-card`}
                tabIndex={shown && i === Math.min(focusI, n - 1) ? 0 : -1}
                aria-label={`Dismiss ${note.title}`}
                onClick={() => dismiss(note.id)}
                onKeyDown={onKey(note.id)}
              >
                <i className={`${p}-dot`} /><span className={`${p}-label`}>{note.title}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className={`${p}-sr`} role="log" aria-live="polite">{say}</div>
    </section>
  );
}
