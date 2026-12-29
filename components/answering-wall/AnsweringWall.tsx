// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import "./AnsweringWall.css";
import "../../tokens.css";

const P = "maito-answering-wall-";

export type AnsweringWallProps = {
  /** Names on the tiles, up to 40. */
  items?: string[];
  /** Starting search text. */
  query?: string;
  /** Called with the selected name, or null when it is released. */
  onPick?: (name: string | null) => void;
  className?: string;
};

export const DEFAULT_ITEMS = [
  "Brand Kit", "Q3 Report", "Tax 2025", "Logo Pack",
  "Contracts", "Invoices", "Pitch Deck", "Roadmap",
  "Payroll", "Fonts", "Icons", "Press Kit",
  "Receipts", "Legal", "Research", "Budget",
  "Leases", "Patents", "Recipes", "Manuals",
  "Warranty", "Sketches", "Pricing", "Licenses",
];

const COLS = 4;
const find = (names: string[], value: string) => {
  const t = value.trim().toLowerCase();
  return names.map((_, i) => i).filter((i) => !t || names[i].toLowerCase().includes(t));
};

export function AnsweringWall({ items = DEFAULT_ITEMS, query = "", onPick, className }: AnsweringWallProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const wallRef = useRef<HTMLDivElement>(null);
  const names = items.slice(0, 40);
  const [q, setQ] = useState(query);
  const [active, setActive] = useState(-1);
  const [picked, setPicked] = useState(-1);
  const [live, setLive] = useState("");
  const term = q.trim();
  const matches = find(names, q);

  /* the picked tile dips, springs out, and the wall answers with a wave from it */
  useEffect(() => {
    const wall = wallRef.current;
    if (picked < 0 || !wall || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pr = Math.floor(picked / COLS), pc = picked % COLS;
    const anims: Animation[] = [];
    wall.querySelectorAll<HTMLElement>(`.${P}tile`).forEach((el, k) => {
      if (k === picked) {
        anims.push(
          el.animate(
            [
              { transform: "scale(1)", easing: "cubic-bezier(.22,1,.36,1)" },
              { transform: "scale(.93)", offset: 0.22, easing: "cubic-bezier(.34,1.56,.64,1)" },
              { transform: "scale(1)" },
            ],
            { duration: 520, composite: "add" },
          ),
        );
        return;
      }
      const dist = Math.abs(Math.floor(k / COLS) - pr) + Math.abs((k % COLS) - pc);
      anims.push(
        el.animate([{ transform: "translateY(0)" }, { transform: "translateY(4px)" }, { transform: "translateY(0)" }], {
          duration: 320,
          delay: 110 + dist * 30,
          easing: "cubic-bezier(.22,1,.36,1)",
          composite: "add",
        }),
      );
    });
    return () => anims.forEach((a) => a.cancel());
  }, [picked]);

  const pick = (i: number) => {
    setActive(i);
    if (picked === i) return;
    setPicked(i);
    setLive(`${names[i]} selected`);
    onPick?.(names[i]);
  };
  const release = () => {
    if (picked < 0) return;
    setPicked(-1);
    onPick?.(null);
  };

  function search(value: string) {
    setQ(value);
    const m = find(names, value);
    const one = value.trim() && m.length === 1;
    if (active >= 0 && !m.includes(active)) setActive(-1);
    if (one) pick(m[0]);
    else release();
    setLive(one ? `${names[m[0]]} selected` : value.trim() ? `${m.length} match` : "");
  }

  useEffect(() => search(query), [query]);
  useEffect(() => {
    setPicked(-1);
    setActive(-1);
  }, [items]);

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      search("");
      setActive(-1);
    } else if (!matches.length) return;
    else if (["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(e.key)) {
      e.preventDefault();
      const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
      const at = matches.indexOf(active);
      const next = at < 0 ? matches[step > 0 ? 0 : matches.length - 1] : matches[(at + step + matches.length) % matches.length];
      setActive(next);
      setLive(names[next]);
    } else if (e.key === "Enter" && (active >= 0 || term)) {
      e.preventDefault();
      if (active >= 0 && picked === active) release();
      else pick(active >= 0 ? active : matches[0]);
      /* on a phone the keyboard hides the wall: close it so the answer shows */
      if (window.matchMedia("(pointer: coarse)").matches) e.currentTarget.blur();
    }
  };

  const listId = `${P}list-${uid}`;

  return (
    <div className={`${P}root${className ? ` ${className}` : ""}`}>
      <input
        className={`${P}input`}
        type="text"
        enterKeyHint="search"
        role="combobox"
        aria-controls={listId}
        aria-expanded={!!term}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${P}${uid}-${active}` : undefined}
        aria-label="Search"
        autoComplete="off"
        spellCheck={false}
        placeholder="Search"
        value={q}
        onChange={(e) => search(e.target.value)}
        onKeyDown={onKey}
      />
      <div ref={wallRef} id={listId} className={`${P}wall`} role="listbox" aria-label="Results">
        {names.map((name, i) => {
          const cls = [
            `${P}tile`,
            term && !matches.includes(i) && `${P}miss`,
            i === active && `${P}active`,
            i === picked && `${P}picked`,
          ].filter(Boolean).join(" ");
          return (
            <div
              key={i}
              id={`${P}${uid}-${i}`}
              className={cls}
              role="option"
              aria-selected={i === picked}
              onClick={() => {
                if (picked === i) release();
                else pick(i);
              }}
            >
              <span className={`${P}face`}>
                <span className={`${P}name`}>{name}</span>
              </span>
            </div>
          );
        })}
      </div>
      <div className={`${P}sr`} aria-live="polite">
        {live}
      </div>
    </div>
  );
}
