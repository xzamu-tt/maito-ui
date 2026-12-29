// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";
import "./TickOutline.css";
import "../../tokens.css";

const P = "maito-tick-outline-";
const c = (...n: (string | false | undefined)[]) => n.filter(Boolean).map((x) => P + x).join(" ");

export type TickOutlineMode = "position" | "progress";

export type TickOutlineProps = {
  /** "position" lights only the current tick; "progress" lights every tick up to it. */
  mode?: TickOutlineMode;
  /** Current section, from 1 to the number of sections. */
  section?: number;
  /** Outline entries; level 1 to 3 sets the indent. */
  sections?: OutlineSection[];
  className?: string;
};

export type OutlineSection = { title: string; level: number };

export const DEFAULT_SECTIONS: OutlineSection[] = [
  { title: "Introduction", level: 1 },
  { title: "Installation", level: 1 },
  { title: "Requirements", level: 2 },
  { title: "Configuration", level: 1 },
  { title: "Environment variables", level: 2 },
  { title: "Defaults", level: 3 },
  { title: "API reference", level: 1 },
  { title: "Common errors", level: 2 },
];

export function TickOutline({ mode = "position", section = 1, sections = DEFAULT_SECTIONS, className }: TickOutlineProps) {
  const SECTIONS = sections;
  const LAST = SECTIONS.length - 1;
  const clamp = (n: number) => Math.max(0, Math.min(LAST, Math.round(n) || 0));
  const [active, setActive] = useState(() => clamp(section - 1));
  const [focus, setFocus] = useState(() => clamp(section - 1));
  const [open, setOpen] = useState(false);
  const [live, setLive] = useState("");
  const [dragging, setDragging] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const touch = useRef(false);
  const drag = useRef<{ y: number; from: number; to: number; row: number } | null>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (i: number) => {
    const a = clamp(i);
    setActive(a);
    setFocus(a);
    setLive(`${SECTIONS[a].title}, ${a + 1} of ${SECTIONS.length}`);
  };

  /* the section prop moves the current tick each time it changes */
  const lastSection = useRef(section);
  useEffect(() => {
    if (lastSection.current === section) return;
    lastSection.current = section;
    select(section - 1);
  }, [section]);

  const keyFocus = () => !!navRef.current?.querySelector(":focus-visible");
  const onEnter = (e: PointerEvent) => { if (e.pointerType !== "touch") setOpen(true); };
  const onLeave = (e: PointerEvent) => { if (e.pointerType !== "touch" && !keyFocus()) setOpen(false); };
  const onFocus = () => { if (keyFocus()) setOpen(true); };
  const onBlur = (e: FocusEvent) => {
    const nav = navRef.current;
    if (nav && !nav.contains(e.relatedTarget as Node | null) && !nav.matches(":hover")) setOpen(false);
  };
  /* a finger has no hover: the names stay until a press outside */
  useEffect(() => {
    if (!open) return;
    const away = (e: globalThis.PointerEvent) => { if (!navRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  /* the thumb is the handle: drag it along the ticks, let go to choose */
  const grab = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, from: active, to: active, row: rowRefs.current[0]?.offsetHeight || 24 };
    setDragging(true);
    setOpen(true);
  };
  const slide = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const to = clamp(d.from + (e.clientY - d.y) / d.row);
    if (to === d.to) return;
    d.to = to;
    setActive(to);
    setFocus(to);
  };
  const drop = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    setDragging(false);
    select(d.to);
  };
  const onKey = (e: KeyboardEvent) => {
    const move = ({ ArrowUp: focus - 1, ArrowDown: focus + 1, Home: 0, End: LAST } as Record<string, number>)[e.key];
    if (move !== undefined) {
      e.preventDefault();
      const n = clamp(move);
      setFocus(n);
      rowRefs.current[n]?.focus();
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div className={[c("root"), className].filter(Boolean).join(" ")}>
      <nav
        ref={navRef}
        className={c("outline")}
        aria-label="Outline"
        data-open={open ? "" : undefined}
        data-drag={dragging ? "" : undefined}
        onPointerDownCapture={(e) => { touch.current = e.pointerType === "touch"; }}
        style={{ "--a": active } as CSSProperties}
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
        onFocus={onFocus}
        onBlur={onBlur}
        onKeyDown={onKey}
      >
        <span className={c("thumb")} aria-hidden="true" />
        <span className={c("grip")} aria-hidden="true" onPointerDown={grab} onPointerMove={slide} onPointerUp={drop} onPointerCancel={drop} />
        <ul className={c("list")} role="list">
          {SECTIONS.map((it, i) => {
            const cur = i === active;
            return (
              <li key={it.title} className={c("item")}>
                <button
                  ref={(el) => { rowRefs.current[i] = el; }}
                  type="button"
                  className={c("row", cur && "cur", mode === "progress" && i < active && "on")}
                  data-l={it.level}
                  style={{ "--i": i } as CSSProperties}
                  tabIndex={i === focus ? 0 : -1}
                  aria-current={cur ? "true" : undefined}
                  onFocus={() => setFocus(i)}
                  onClick={() => { select(i); if (touch.current) setOpen(true); }}
                >
                  <span className={c("lab")}>{it.title}</span>
                  <span className={c("tick")} />
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className={c("sr")} aria-live="polite">{live}</div>
    </div>
  );
}
