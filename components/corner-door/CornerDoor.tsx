// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import "./CornerDoor.css";
import "../../tokens.css";

type Phase = "enter" | "in" | "leave";
type Person = { id: number; name: string; phase: Phase; fresh: boolean };

export const DEFAULT_NAMES = ["Mara", "Otis", "Juno", "Kai", "Lena", "Remy", "Sol", "Vera", "Nico", "Ada", "Hugo", "Iris"];
/* the first three names start inside, newest first */
const startOf = (names: string[]): Person[] =>
  names.slice(0, 3).map((name, id) => ({ id, name, phase: "in" as Phase, fresh: false })).reverse();
const MAX = 5;
const SIZE = 40;
const STEP = 30;
const GAP = 10;
const WIDTH = SIZE + GAP + SIZE + (MAX - 1) * STEP + STEP + 14;

export type CornerDoorProps = {
  /** Increase to let one more person in. */
  join?: number;
  /** Increase to let the newest person out. */
  leave?: number;
  /** Names given to people in join order; the first three start inside. */
  names?: string[];
  className?: string;
};

export function CornerDoor({ join = 0, leave = 0, names = DEFAULT_NAMES, className }: CornerDoorProps) {
  // Newest first: index 0 stands next to the door.
  const [people, setPeople] = useState<Person[]>(() => startOf(names));
  const [said, setSaid] = useState("");
  const [knock, setKnock] = useState(0);
  const nextId = useRef(Math.min(3, names.length));
  const timers = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const frames = useRef<Set<number>>(new Set());
  const door = useRef<HTMLButtonElement>(null);
  // Touch only: the face that was tapped once.
  const [picked, setPicked] = useState<number | null>(null);
  const pointer = useRef("");
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (picked === null) return;
    const out = (e: PointerEvent) => {
      const face = (e.target as Element).closest?.(".maito-corner-door-face");
      if (!face || !track.current?.contains(face)) setPicked(null);
    };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, [picked]);

  useEffect(() => {
    const t = timers.current;
    const f = frames.current;
    return () => {
      t.forEach(clearTimeout);
      f.forEach(cancelAnimationFrame);
    };
  }, []);

  const add = useCallback(() => {
    setPicked(null);
    const id = nextId.current++;
    const name = names[id % names.length] ?? "";
    setPeople((list) => [{ id, name, phase: "enter", fresh: true }, ...list]);
    setKnock((k) => k + 1);
    setSaid(`${name} joined`);
    // Two frames so the start pose paints before the move begins.
    const a = requestAnimationFrame(() => {
      frames.current.delete(a);
      const b = requestAnimationFrame(() => {
        frames.current.delete(b);
        setPeople((list) => list.map((p) => (p.id === id && p.phase === "enter" ? { ...p, phase: "in" } : p)));
      });
      frames.current.add(b);
    });
    frames.current.add(a);
  }, [names]);

  const remove = useCallback((id: number, name: string) => {
    setPicked(null);
    setPeople((list) => list.map((p) => (p.id === id ? { ...p, phase: "leave" } : p)));
    setSaid(`${name} left`);
    const t = setTimeout(() => {
      timers.current.delete(t);
      setPeople((list) => list.filter((p) => p.id !== id));
    }, 280);
    timers.current.add(t);
  }, []);

  const peopleRef = useRef(people);
  peopleRef.current = people;

  const seenJoin = useRef(join);
  useEffect(() => {
    if (join === seenJoin.current) return;
    seenJoin.current = join;
    add();
  }, [join, add]);

  const seenLeave = useRef(leave);
  useEffect(() => {
    if (leave === seenLeave.current) return;
    seenLeave.current = leave;
    const newest = peopleRef.current.find((p) => p.phase !== "leave");
    if (newest) remove(newest.id, newest.name);
  }, [leave, remove]);

  const here = people.filter((p) => p.phase !== "leave").length;
  const shown = Math.min(here, MAX);
  const over = here - shown;
  const used = SIZE + (shown > 0 ? GAP + SIZE + (shown - 1) * STEP : 0) + (over > 0 ? STEP + 14 : 0);
  const counterX = SIZE + GAP + MAX * STEP;

  let slot = 0;
  return (
    <div className={["maito-corner-door", className].filter(Boolean).join(" ")}>
      <div className="maito-corner-door-frame" style={{ width: WIDTH }}>
        <div
          ref={track}
          className="maito-corner-door-track"
          role="group"
          aria-label="People here"
          style={{ transform: `translateX(${-(WIDTH - used) / 2}px)` }}
        >
          <span
            className="maito-corner-door-count"
            aria-hidden={over === 0}
            style={{
              transform: `translateX(${-counterX}px) scale(${over > 0 ? 1 : 0.6})`,
              opacity: over > 0 ? 1 : 0,
            }}
          >
            +
            <span key={over} className="maito-corner-door-digit">
              {Math.max(over, 1)}
            </span>
          </span>

          {people.map((p) => {
            const leaving = p.phase === "leave";
            const i = leaving ? -1 : slot++;
            if (i > MAX) return null;
            const tucked = i === MAX;
            const atDoor = leaving || p.phase === "enter";
            const x = atDoor ? 0 : tucked ? counterX : SIZE + GAP + i * STEP;
            const hidden = atDoor || tucked;
            return (
              <span
                key={p.id}
                className={`maito-corner-door-seat${leaving ? " maito-corner-door-is-leaving" : ""}${
                  p.fresh ? " maito-corner-door-is-new" : ""
                }`}
                style={{
                  transform: `translateX(${-x}px) scale(${atDoor ? 0.3 : tucked ? 0.6 : 1})`,
                  opacity: hidden ? 0 : 1,
                  zIndex: leaving ? 0 : p.id === picked ? MAX + 3 : MAX + 1 - i,
                  transitionDelay: leaving ? "0ms" : `${p.fresh && i === 0 ? 90 : i * 30}ms`,
                }}
              >
                <span className="maito-corner-door-ring" aria-hidden="true" />
                <button
                  type="button"
                  className={`maito-corner-door-face${p.id === picked ? " maito-corner-door-is-picked" : ""}`}
                  aria-label={`Remove ${p.name}`}
                  tabIndex={hidden ? -1 : 0}
                  disabled={leaving}
                  onPointerDown={(e) => {
                    pointer.current = e.pointerType;
                  }}
                  onClick={(e) => {
                    const touch = e.detail !== 0 && pointer.current !== "" && pointer.current !== "mouse";
                    if (touch && picked !== p.id) {
                      setPicked(p.id);
                      setSaid(`${p.name}, tap again to remove`);
                      return;
                    }
                    door.current?.focus();
                    remove(p.id, p.name);
                  }}
                >
                  {p.name[0]}
                </button>
                {p.id === picked && !leaving && (
                  <span className="maito-corner-door-name" aria-hidden="true">
                    Remove {p.name}
                  </span>
                )}
              </span>
            );
          })}

          <button
            ref={door}
            type="button"
            className={`maito-corner-door-door${
              knock === 0 ? "" : knock % 2 ? " maito-corner-door-is-knock-a" : " maito-corner-door-is-knock-b"
            }`}
            aria-label="Add person"
            onClick={add}
          >
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
      <span className="maito-corner-door-live" aria-live="polite">
        {said}
      </span>
    </div>
  );
}
